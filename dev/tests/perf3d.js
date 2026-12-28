const { chromium } = require('playwright');
const PORT = process.argv[2] || 8886; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; window.__perfTest = true; try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
  // the software renderer here runs 3D at a few fps: a stand-in for a weak laptop
  await p.click('#v3Btn'); let lvl1 = false;
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); const s = await ev(() => ({ lvl: v3Perf.level, on: v3.on })); if (s.lvl >= 1) lvl1 = true; if (s.lvl === 2) break; }
  ok('slow 3D first drops to lighter detail', lvl1);
  ok('then switches to 2D', await ev(() => !v3.on && v3Perf.level === 2));
  ok('and tells the visitor', await ev(() => /Switched to 2D/.test($('toast').textContent)));
  ok('the choice is remembered', await ev(() => LS.get(V3_KEY) === '0'));
  // the toggle still works afterwards
  await p.click('#v3Btn'); await p.waitForTimeout(1500); ok('visitor can turn 3D back on', await ev(() => v3.on)); await p.click('#v3Btn');
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
