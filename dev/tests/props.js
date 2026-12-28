const { chromium } = require('playwright');
const PORT = process.argv[2] || 8864; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); achQueue.length = 0; $('achToast').hidden = true; });
  const shots = [['lobby', 0], ['about', 1], ['hall', 2], ['skills', 3], ['arcade', 4]];
  for (const [n, r] of shots) { await ev(r => { enterRoom(r, null, true); cineStop(); say(''); state.px = r === 2 ? 330 : 470; state.py = r === 2 ? 380 : 330; }, r); await p.waitForTimeout(700); await p.screenshot({ path: `props-${n}.png` }); }
  // reach ring: stand next to the desk
  await ev(() => { enterRoom(RI('about'), null, true); state.px = 480; state.py = 322; }); await p.waitForTimeout(400);
  ok('standing next to the desk puts it in reach', await ev(() => state.near && state.near.id === 'desk'));
  // hover: mouse over the whiteboard → pointer cursor + hover target
  const wb = await ev(() => { const l = landmarks.find(x => x.id === 'whiteboard'), r = canvas.getBoundingClientRect(); return { x: r.left + (l.x + l.w / 2 - state.cam.x) * state.scale, y: r.top + (l.y + l.h / 2 - state.cam.y) * state.scale }; });
  await p.mouse.move(wb.x, wb.y); await p.waitForTimeout(200);
  ok('hovering an object shows a pointer and highlights it', await ev(() => hoverLm && hoverLm.id === 'whiteboard' && canvas.style.cursor === 'pointer'));
  await p.screenshot({ path: 'props-hover.png' });
  await p.mouse.move(wb.x, wb.y + 260); await p.waitForTimeout(200);
  ok('hovering bare floor shows the normal cursor', await ev(() => !hoverLm && canvas.style.cursor === 'default'));
  // 3D hover
  await p.click('#v3Btn'); await p.waitForTimeout(2500); await ev(() => { state.px = 300; state.py = 470; }); await p.waitForTimeout(400);
  const d3 = await ev(() => { const l = landmarks.find(x => x.id === 'desk'), q = v3Project(l.x + l.w / 2, l.y + l.h / 2, 0.8), r = $('game3d').getBoundingClientRect(); return { x: q.x + r.left, y: q.y + r.top }; });
  await p.mouse.move(d3.x, d3.y); await p.waitForTimeout(400);
  ok('3D: hovering the desk shows a pointer', await ev(() => hoverLm && hoverLm.id === 'desk' && canvas.style.cursor === 'pointer'));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
