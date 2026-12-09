// Read-only deployment smoke checks. Node.js 22+; no credentials required.
// Run: node scripts/check-admin-deployment.mjs
// No writes, login attempts, TLS bypass, or response-body logging.
import { checkoutApi } from '../assets/js/store-runtime.js';

const store = 'https://shoparomify.store';
const admin = 'https://admin.shoparomify.store';
const foreignOrigin = 'https://example.invalid';
let failed = 0;
let pending = 0;

async function probe(label, url, options, evaluate) {
  try {
    const response = await fetch(url, {
      ...options, redirect: 'manual', cache: 'no-store',
      signal: AbortSignal.timeout(12000)
    });
    let result;
    try { result = await evaluate(response); }
    finally { await response.body?.cancel().catch(() => {}); }
    const [state, detail] = result;
    if (state === 'FAIL') failed++;
    if (state === 'REVIEW') pending++;
    console.log(state + ' ' + label + ': HTTP ' + response.status + ' — ' + detail);
  } catch (error) {
    failed++;
    console.log('FAIL ' + label + ': ' + (error.cause?.code || error.name) + ' (check DNS, TLS and connectivity)');
  }
}
const html = r => r.headers.get('content-type')?.includes('text/html');
const page = r => r.ok && html(r)
  ? ['PASS', 'HTTPS HTML reachable']
  : ['FAIL', 'Expected HTTPS HTML; HTTP 526 indicates origin certificate validation failure'];
const origin = (r, expected) => r.headers.get('access-control-allow-origin') === expected;

await probe('Storefront', store + '/', {}, page);
await probe('Admin hostname', admin + '/', {}, r => {
  if (r.status === 401 || r.status === 403 || (r.status >= 300 && r.status < 400)) {
    return ['REVIEW', 'Access gate or redirect; verify destination and owner access manually'];
  }
  return r.ok && html(r)
    ? ['REVIEW', 'HTML reachable; verify that this is the intended admin application and test authenticated access']
    : ['FAIL', 'Admin hostname is not serving the expected page'];
});

if (!checkoutApi || !checkoutApi.startsWith('https://')) {
  console.log('FAIL Checkout API is not configured with HTTPS');
  process.exitCode = 1;
} else {
  const base = new URL(checkoutApi).origin;
  await probe('Storefront catalog /products', base + '/products', { headers: { Origin: store } }, async r => {
    if (!r.ok || !origin(r, store)) return ['FAIL', 'Catalog or storefront CORS check failed'];
    const data = await r.json();
    return data.currency === 'ILS' && data.prices && typeof data.prices === 'object'
      ? ['PASS', 'Catalog contract and exact storefront origin verified']
      : ['FAIL', 'Unexpected catalog response'];
  });
  await probe('Admin API preflight', base + '/admin/accounts', {
    method: 'OPTIONS', headers: {
      Origin: admin, 'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization'
    }
  }, r => r.ok && origin(r, admin) &&
    /(?:^|,\s*)authorization(?:\s*,|$)/i.test(r.headers.get('access-control-allow-headers') || '')
    ? ['PASS', 'Admin origin and Authorization header allowed']
    : ['FAIL', 'Verify exact admin origin in deployed Worker configuration']);
  await probe('Unauthenticated admin API', base + '/admin/accounts', {}, r =>
    r.status === 401 || r.status === 403
      ? ['PASS', 'Protected endpoint rejects anonymous access']
      : ['FAIL', 'Expected HTTP 401 or 403']);
  await probe('Untrusted origin', base + '/products', { headers: { Origin: foreignOrigin } }, r =>
    r.status === 403 && !r.headers.get('access-control-allow-origin')
      ? ['PASS', 'Untrusted origin denied']
      : ['FAIL', 'Unexpected cross-origin access policy']);
  console.log('Checks complete: ' + failed + ' failed, ' + pending + ' require manual review.');
  if (failed || pending) process.exitCode = 1;
}
