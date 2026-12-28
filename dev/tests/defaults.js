const { chromium } = require('playwright');
const PORT = process.argv[2] || 8849; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const page = async (pre) => { const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('bump') ? '1' : '[]' })); // never the real database
    await p.addInitScript(pre); return { c, p, ev: (f, a) => p.evaluate(f, a) }; };
  // a real visitor (not an automated browser)
  let { c, p, ev } = await page(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400);
  ok('real visitors land on the classic page first', await ev(() => !$('classic').hidden));
  await ev(() => start()); await p.waitForTimeout(3000);
  ok('desktop starts in 3D by default', await ev(() => v3.on && v3Active()));
  ok('the 3D button offers 2D', await ev(() => $('v3Btn').textContent === '2D'));
  ok('default music track is Neon Night', await ev(() => TRACKS[trackI].name === 'Neon Night'));
  ok('secrets line hidden before any secret is found', await ev(() => $('secrets').hidden));
  await ev(() => { photo.shot = snapRoom(600, 403, 2); }); const st0 = await ev(() => { const c = document.createElement('canvas'); return true; });
  await ev(() => foundSecret('awesome', 'Awesome', 'test')); await p.waitForTimeout(300);
  ok('secrets line appears after the first secret', await ev(() => !$('secrets').hidden && /1\/6/.test($('secrets').textContent)));
  await p.click('#v3Btn'); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(400); await ev(() => start()); await p.waitForTimeout(1500);
  ok('choosing 2D is remembered', await ev(() => !v3.on));
  await c.close();
  // a real phone visitor starts in 2D
  { const c2 = await b.newContext({ ...require('playwright').devices['iPhone 13 landscape'] }); const p2 = await c2.newPage(); p2.on('pageerror', e => errs.push('phone: ' + e.message));
    await p2.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('bump') ? '1' : '[]' }));
    await p2.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p2.goto(`http://localhost:${PORT}/`); await p2.waitForTimeout(400); await p2.evaluate(() => start()); await p2.waitForTimeout(1500);
    ok('phones start in 2D', await p2.evaluate(() => !v3.on));
    await p2.evaluate(() => $('v3Btn').click()); await p2.waitForTimeout(2500); await p2.evaluate(() => { enterRoom(RI('about'), null, true); state.px = 300; state.py = 470; }); await p2.waitForTimeout(1500);
    ok('phones can still switch to 3D', await p2.evaluate(() => v3Active()));
    const cov = await p2.evaluate(() => { const q = v3Project(state.px, state.py, 1.2), r = $('game3d').getBoundingClientRect(); return q.x > 0 && q.x < r.width && q.y > 0 && q.y < r.height; });
    ok('3D on a phone follows the player up close', cov); await p2.screenshot({ path: 'cmp-phone-3d-close.png' }); await c2.close(); }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
