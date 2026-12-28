const { chromium } = require('playwright');
const PORT = process.argv[2] || 8895; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GL Driver|GPU stall/.test(m.text()))) errs.push('console: ' + m.text()); });
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); achQueue.length = 0; $('achToast').hidden = true; });
  await p.click('#v3Btn'); for (let i = 0; i < 40 && !(await ev(() => !!v3.fx)); i++) await p.waitForTimeout(250);
  ok('effects load (bloom, grade, grain)', await ev(() => !!v3.fx && v3.fx.comp.passes.length === 4));
  ok('the backdrop is the starfield', await ev(() => v3.scene.background === space.tex && space.stars.length > 50), String(await ev(() => space.stars.length)));
  ok('the effects toggle shows in 3D', await ev(() => !$('fxBtn').hidden && /on/.test($('fxBtn').textContent)));
  for (const r of ['lobby', 'arcade']) { await ev(r => { enterRoom(RI(r), null, true); cineStop(); say(''); state.px = 300; state.py = 470; }, r); await p.waitForTimeout(1500); await p.screenshot({ path: `fx-${r}-on.png` }); }
  // stars react to the mouse
  await p.mouse.move(1100, 120); await p.waitForTimeout(800); const near = await ev(() => space.stars.filter(s => Math.hypot(s.ox, s.oy) > 2).length);
  ok('stars near the mouse drift away from it', near > 0, String(near));
  // CRT on the machine
  await ev(() => { enterRoom(ARCADE, null, true); state.carry = CASSETTES[0]; insertCassette(); }); await p.waitForTimeout(1600); await ev(() => closePanel()); await p.waitForTimeout(1600);
  ok('the arcade screen uses the CRT shader', await ev(() => !!v3.dyn.machine.userData.scr.material.uniforms));
  await p.screenshot({ path: 'fx-crt.png' });
  await ev(() => $('fxBtn').click()); await p.waitForTimeout(1200); await p.screenshot({ path: 'fx-arcade-off.png' }); ok('effects can be turned off', await ev(() => !fxWanted()));
  await ev(() => $('fxBtn').click()); await ev(() => setHC(true, false)); await p.waitForTimeout(300); ok('high contrast turns effects off', await ev(() => !fxWanted())); await ev(() => setHC(false, false));
  const shot = await ev(() => { const s3 = snapRoom(600, 403, 2); const d = s3.getContext('2d').getImageData(0, 0, 40, 40).data; let lit = 0; for (let i = 0; i < d.length; i += 4) lit += d[i] + d[i + 1] + d[i + 2]; return lit / (d.length / 4); });
  ok('3D postcards show the space backdrop, not black', shot > 8, String(shot.toFixed(1)));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
