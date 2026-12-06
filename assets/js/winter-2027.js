// Seasonal enhancement, isolated from store and checkout logic.
export function winterState(now = Date.now()) {
  const starts = Date.parse('2026-12-01T00:00:00+02:00');
  const newYear = Date.parse('2027-01-01T00:00:00+02:00');
  const ends = Date.parse('2027-01-08T00:00:00+02:00');
  const minutes = Math.max(0, Math.ceil((newYear - now) / 60000));
  return { active: now >= starts && now < ends, newYear: now >= newYear, days: Math.floor(minutes / 1440), hours: Math.floor(minutes % 1440 / 60), minutes: minutes % 60 };
}

export function mountWinter(doc = document) {
  const hero = doc.querySelector('#view-home .hero');
  if (!hero || doc.getElementById('aromify-winter-banner')) return;
  const initial = winterState();
  if (!initial.active) return;
  const win = doc.defaultView;
  const copies = {
    ar: { kicker:'موسم الشتاء · 2027', title:'دفء الشتاء يبدأ برائحة جميلة', description:'اكتشف أجواء الأعياد مع تشكيلة أروميفاي العطرية.', cta:'اكتشف العروض', days:'يوم', hours:'ساعة', minutes:'دقيقة', countdown:'الوقت المتبقي لرأس السنة', happy:'كل عام وأنتم بخير!', pause:'إيقاف الثلج', play:'تشغيل الثلج', href:'/offers-ar.html' },
    he: { kicker:'עונת החורף · 2027', title:'החורף מתחיל בניחוח נפלא', description:'גלו את אווירת החגים עם קולקציית הניחוחות של Aromify.', cta:'לכל המבצעים', days:'ימים', hours:'שעות', minutes:'דקות', countdown:'הספירה לאחור לשנה החדשה', happy:'שנה אזרחית טובה!', pause:'עצירת השלג', play:'הפעלת השלג', href:'/offers.html' },
    en: { kicker:'WINTER EDIT · 2027', title:'Make winter smell wonderful', description:'Bring the warmth of the festive season home with Aromify.', cta:'Explore offers', days:'days', hours:'hours', minutes:'minutes', countdown:'Countdown to the New Year', happy:'Happy New Year!', pause:'Pause snow', play:'Play snow', href:'/offers-en.html' }
  };
  const t = copies[doc.documentElement.lang] || copies.en;
  const css = `
html.aromify-winter #site-header {border-bottom-color:#b8a278}
html.aromify-winter .hero {background:radial-gradient(ellipse at 85% 15%,#fff 0,transparent 55%),linear-gradient(120deg,#e8efed,#f6f3eb 57%,#dce8df)}
html.aromify-winter .hero-visual {background:radial-gradient(ellipse at 50% 40%,#fff 0,#e6eeea 58%,#c8dbd2 100%);border-color:#b9cfc5}
#aromify-winter-banner {position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 12% 100%,#41675c 0,transparent 60%),linear-gradient(125deg,#142f2a,#234c40);color:#fff;padding:20px clamp(16px,4vw,52px);border-block:1px solid #bda573}
#aromify-winter-banner * {box-sizing:border-box}
.aw-inner {max-width:1176px;margin:auto;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:clamp(12px,2.5vw,32px)}
.aw-tree {display:block;width:100px;height:112px;filter:drop-shadow(0 6px 12px #071b1670)}
.aw-kicker {font:600 11px/1.5 Inter,Arial,sans-serif;letter-spacing:.13em;color:#f2d9a3;margin:0 0 6px}
.aw-title {font-size:clamp(20px,2.5vw,30px);line-height:1.4;font-weight:600;margin:0;color:#fff}
.aw-description {font-size:14px;line-height:1.7;margin:6px 0 12px;color:#e0e9e2}
.aw-action {display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 15px;border-radius:7px;background:#efd9ab;color:#18372c!important;font-size:13px;font-weight:700;text-decoration:none}
.aw-action:hover {background:#fff0ce}
.aw-clock {text-align:center;padding:8px 12px;border:1px solid #dfceaa66;background:#ffffff0c;border-radius:12px;min-width:200px}
.aw-clock-label {display:block;font-size:12px;line-height:1.5;color:#f0dfba;margin-bottom:7px}
.aw-units {display:flex;justify-content:center;gap:12px;direction:ltr}
.aw-unit {min-width:44px;text-align:center}
.aw-unit strong {display:block;font:600 25px/1.2 Inter,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#fff}
.aw-unit small {display:block;font-size:11px;color:#e0e9e2;white-space:nowrap}
.aw-toggle {display:inline-block;margin-top:8px;background:transparent;border:0;color:#f0dfba;font:inherit;font-size:12px;line-height:1.5;text-decoration:underline;cursor:pointer;padding:5px}
#aromify-winter-banner :focus-visible {outline:2px solid #fff;outline-offset:3px}
.aw-snow {position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.aw-flake {position:absolute;top:-12px;left:var(--x);width:var(--s);height:var(--s);background:#fff;border-radius:50%;opacity:0;box-shadow:0 0 5px #fff8;animation:aw-fall var(--duration) var(--delay) linear infinite}
@keyframes aw-fall {0%{transform:translate3d(0,-12px,0);opacity:0}12%{opacity:.85}85%{opacity:.6}100%{transform:translate3d(34px,var(--travel,700px),0);opacity:0}}
html.aw-paused .aw-snow {display:none}
@media(max-width:859px){.aw-inner{grid-template-columns:68px minmax(0,1fr);gap:12px}.aw-tree{width:68px;height:88px}.aw-clock{grid-column:1/-1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 16px;padding:9px}.aw-clock-label{margin:0}.aw-units{gap:9px}.aw-unit strong{font-size:20px}.aw-toggle{margin:0}.aw-description{font-size:12px}.aw-title{font-size:20px}.aw-kicker{letter-spacing:.06em}.aw-snow{--travel:950px}}
@media(prefers-reduced-motion:reduce){.aw-snow,.aw-toggle{display:none!important}}
`;
  const style = doc.createElement('style');
  style.id = 'aromify-winter-style';
  style.textContent = css;
  const banner = doc.createElement('section');
  banner.id = 'aromify-winter-banner';
  banner.setAttribute('aria-label', t.kicker);
  banner.innerHTML = `<div class="aw-inner">
<svg class="aw-tree" viewBox="0 0 100 116" aria-hidden="true" focusable="false">
<ellipse cx="50" cy="105" rx="40" ry="6" fill="#102b24" opacity=".5"/>
<rect x="44" y="84" width="12" height="16" rx="2" fill="#ae8557"/>
<path d="M50 12 25 49h12L15 75h15L8 95h84L70 75h15L63 49h12Z" fill="#4a8267" stroke="#a0c3a6" stroke-width="1.4" stroke-linejoin="round"/>
<path d="m50 12 25 37H63l22 26H70l22 20H50Z" fill="#2f5949" opacity=".75"/>
<path d="M27 49q22 13 44 0M20 75q30 13 60 0M34 34q16 8 32 0" fill="none" stroke="#f2d59a" stroke-width="2" stroke-linecap="round"/>
<g fill="#f5e0ac"><circle cx="39" cy="54" r="3"/><circle cx="62" cy="67" r="3"/><circle cx="30" cy="83" r="3"/><circle cx="70" cy="86" r="3"/><circle cx="49" cy="77" r="2.5"/></g>
<g fill="#f3f8f2"><circle cx="48" cy="42" r="2.5"/><circle cx="23" cy="70" r="2"/><circle cx="56" cy="91" r="2"/></g>
<path d="m50 2 3 8 9 1-7 5 2 8-7-5-7 5 2-8-7-5 9-1Z" fill="#f6d894"/>
<rect x="6" y="92" width="22" height="15" rx="2" fill="#bf9d69"/><path d="M17 92v15M6 98h22" stroke="#fff1cb" stroke-width="2"/>
<rect x="72" y="96" width="20" height="12" rx="2" fill="#a35b52"/><path d="M82 96v12M72 101h20" stroke="#f5dca9" stroke-width="2"/>
</svg>
<div><p class="aw-kicker">${t.kicker}</p><h2 class="aw-title">${t.title}</h2><p class="aw-description">${t.description}</p><a class="aw-action" href="${t.href}">${t.cta}<span aria-hidden="true">✦</span></a></div>
<div class="aw-clock"><span class="aw-clock-label">${t.countdown}</span><div class="aw-units">${['days','hours','minutes'].map(key=>`<span class="aw-unit"><strong data-aw-unit="${key}">00</strong><small>${t[key]}</small></span>`).join('')}</div><button class="aw-toggle" type="button">${t.pause}</button></div>
</div>`;
  const snow = doc.createElement('div');
  snow.className = 'aw-snow';
  snow.setAttribute('aria-hidden','true');
  for (let i=0; i<20; i++) {
    const flake = doc.createElement('span');
    flake.className='aw-flake';
    flake.style.cssText = `--x:${(i*37.7)%100}%;--s:${3+i%5}px;--duration:${7+i%6}s;--delay:-${i*.83}s`;
    snow.append(flake);
  }
  const root = doc.documentElement;
  const toggle = banner.querySelector('.aw-toggle');
  const label = banner.querySelector('.aw-clock-label');
  const units = banner.querySelector('.aw-units');
  const values = [...banner.querySelectorAll('[data-aw-unit]')];
  let paused = false;
  try { paused = win.sessionStorage.getItem('aromify-winter-paused') === '1'; } catch {}
  function setPaused(value) {
    paused=value;
    root.classList.toggle('aw-paused', paused);
    toggle.textContent=paused?t.play:t.pause;
  }
  toggle.addEventListener('click', () => {
    setPaused(!paused);
    try { win.sessionStorage.setItem('aromify-winter-paused',paused?'1':'0'); } catch {}
  });
  let timer;
  function refresh() {
    const state=winterState();
    if(!state.active){
      win.clearInterval(timer);
      doc.removeEventListener('visibilitychange', refresh);
      banner.remove();snow.remove();style.remove();
      root.classList.remove('aromify-winter','aw-paused');
      return;
    }
    label.textContent=state.newYear?t.happy:t.countdown;
    units.hidden=state.newYear;
    // The display rule on the container must not override the hidden attribute.
    units.style.display=state.newYear?'none':'';
    for(const el of values)el.textContent=String(state[el.dataset.awUnit]).padStart(2,'0');
  }
  doc.head.append(style);
  hero.before(banner);
  hero.append(snow);
  root.classList.add('aromify-winter');
  setPaused(paused);
  refresh();
  timer=win.setInterval(refresh, 15000);
  doc.addEventListener('visibilitychange',refresh);
}

// Also boot when loaded directly from a homepage, independently of the main app.
if (typeof document !== 'undefined') {
  const boot = () => mountWinter(document);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
