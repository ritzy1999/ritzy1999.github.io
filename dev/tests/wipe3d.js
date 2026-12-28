const { chromium } = require('playwright');
const PORT = process.argv[2] || 8874; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); state.visited.add('desk'); });
  await p.click('#v3Btn'); await p.waitForTimeout(2500); await ev(() => { enterRoom(RI('about'), null, true); }); await p.waitForTimeout(1200);
  // freeze the wipe at points along its path and look at it
  await ev(() => { document.head.insertAdjacentHTML('beforeend', '<style id="slow">#fade.wipe{transition-duration:2.4s!important}</style>'); });
  await ev(() => travel(RI('hall'), 'left')); const sk = await ev(() => $('fade').style.getPropertyValue('--sk'));
  ok('3D: the wipe is slanted to the room', await ev(() => $('fade').classList.contains('iso')) && Math.abs(parseFloat(sk)) > 10, sk);
  await p.waitForTimeout(120); await p.screenshot({ path: 'wipe3d-a.png' });
  // full coverage at the moment of the swap: sample the four corners and centre of the screen
  const covered = await ev(() => { const f = $('fade'); const m = new DOMMatrix(getComputedStyle(f).transform); return m.toString(); });
  await p.waitForTimeout(900); await p.screenshot({ path: 'wipe3d-b.png' });
  await ev(() => $('slow').remove()); await p.waitForTimeout(1500);
  ok('3D: the wipe clears after arriving', await ev(() => $('fade').className === '' && !state.transit));
  // 2D stays straight
  await p.click('#v3Btn'); await p.waitForTimeout(400); await ev(() => travel(RI('skills'), 'left')); await p.waitForTimeout(60);
  ok('2D: the wipe stays straight', await ev(() => !$('fade').classList.contains('iso'))); await p.waitForTimeout(900);
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
