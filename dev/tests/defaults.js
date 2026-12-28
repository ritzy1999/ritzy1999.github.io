const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8849; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    const loaded = []; p.on('request', r => { if (/three\.module|vendor\/jsm/.test(r.url())) loaded.push(r.url()); });
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('bump') ? '1' : '[]' })); // never the real database
    // a real visitor (not an automated browser) who once chose 3D
    await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); try { localStorage.setItem('rks-ftue-v1', 'done'); localStorage.setItem('rks-3d-v1', '1'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a); const T = n => `${tag}: ${n}`;
    ok(T('visitors land on the classic page first'), await ev(() => !$('classic').hidden));
    await ev(() => start()); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(2500);
    ok(T('the game is 2D only (3D parked)'), await ev(() => !v3.on && !v3Active()));
    ok(T('no 3D button'), await ev(() => $('v3Btn').hidden && $('v3Btn').getBoundingClientRect().width === 0));
    ok(T('the 3D engine is never downloaded'), loaded.length === 0, loaded.join(','));
    ok(T('default music track is Neon Night'), await ev(() => TRACKS[trackI].name === 'Neon Night'));
    ok(T('secrets line hidden before any secret is found'), await ev(() => $('secrets').hidden));
    await ev(() => foundSecret('awesome', 'Awesome', 'test')); await p.waitForTimeout(300);
    ok(T('secrets line appears after the first secret'), await ev(() => !$('secrets').hidden && /1\/6/.test($('secrets').textContent)));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
