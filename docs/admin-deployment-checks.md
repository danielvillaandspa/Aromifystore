# Admin deployment checks

This branch adds diagnostics only. It does not deploy the admin UI, provision a database, change DNS, or change production settings.

## Preserve the existing work

On the original development machine, run `git status --short`, `git branch --show-current` and `git diff --stat`. Preserve local changes on a separate recovery branch and inspect every staged path before committing. The repository is public. Never stage environment files, credentials, Wrangler state, database exports, customer data or private supplier data. Do not force-push or reset local work.

## Restore the storefront

- Inspect the current GitHub Pages publishing source and custom domain at https://github.com/danielvillaandspa/Aromifystore/settings/pages.
- Confirm the actual origin and DNS records in Cloudflare before modifying anything. If Pages is the origin, follow GitHub's official custom-domain and HTTPS troubleshooting guidance.
- Resolve origin TLS certificate errors before deploying administration functionality. Keep certificate verification enabled (Full strict); do not disable TLS or certificate checks to mask HTTP 526.
- Do not replace the root CNAME with the admin subdomain. Deploy the admin application separately.

## Connect the administration host

- Use the existing authorized Cloudflare account and identify the intended Worker and D1 database before any deployment or migrations.
- Deploy the recovered admin implementation to a separate protected environment before binding the administration hostname. Confirm authentication, authorization, MFA, secure sessions, and secret handling.
- If the recovered frontend uses the existing separate checkout API, add only its actual trusted HTTPS origin to the deployed Worker's allowed origins, preserving the storefront origin. CORS is not an authentication mechanism.
- Do not enable Meta write permissions or transmit customer data until integration permissions and privacy controls are verified.

## Run read-only checks

From the repository root with Node.js 22 or newer:

```sh
node scripts/check-admin-deployment.mjs
```

The script checks storefront HTTPS, admin hostname reachability, checkout catalog response, exact CORS origins and rejection of unauthenticated admin requests. It does not use credentials, issue business-data writes, disable TLS verification or print response bodies. An admin redirect or successful HTML response requires manual review; it does not establish authentication security. A failing or review result sets a nonzero exit status. Run the recovered application's own tests separately before production deployment.

Official references:
- https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-526/
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages
