const { chromium } = require('playwright');
const PORT = process.argv[2] || 8901; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
  ok('no developer commentary markers anywhere', await ev(() => NODES.length === 0 && $('commentLine').hidden));
  for (const [r, key] of [['about', 'Enter'], ['skills', 'e']]) {
    await ev(r => { enterRoom(RI(r), null, true); cineStop(); closePanel(); const l = landmarks.find(x => x.kind === 'crack'); state.px = l.x + l.w / 2; state.py = l.y + l.h + 24; }, r); await p.waitForTimeout(400);
    ok(`${r}: standing by the cracked panel offers to open it`, await ev(() => state.near && state.near.kind === 'crack' && /Open/.test($('prompt').textContent)), await ev(() => $('prompt').textContent));
    await ev(() => canvas.focus()); await p.keyboard.press(key); await p.waitForTimeout(500);
    ok(`${r}: pressing ${key} opens the back room`, await ev(() => !$('panelWrap').hidden && /Behind the scenes/.test($('panelTitle').textContent)));
    await ev(() => closePanel());
  }
  await p.screenshot({ path: 'panel2d.png', clip: { x: 0, y: 60, width: 420, height: 260 } });
  // tap from across the room walks there and opens it
  await ev(() => { enterRoom(RI('lobby'), null, true); state.px = 600; state.py = 450; }); await p.waitForTimeout(300);
  const at = await ev(() => { const l = landmarks.find(x => x.kind === 'crack'), r = canvas.getBoundingClientRect(); return { x: r.left + (l.x + l.w / 2 - state.cam.x) * state.scale, y: r.top + (l.y + l.h / 2 - state.cam.y) * state.scale }; });
  await p.mouse.click(at.x, at.y); for (let i = 0; i < 40 && await ev(() => $('panelWrap').hidden); i++) await p.waitForTimeout(150);
  ok('clicking the panel walks there and opens the back room', await ev(() => /Behind the scenes/.test($('panelTitle').textContent)));
  await ev(() => closePanel());
  // 3D: the crack is there too
  await p.click('#v3Btn'); await p.waitForTimeout(2500); ok('3D shows the cracked panel', await ev(() => !!v3.dyn['panel-lobby'] && !!v3.dyn['panel-lobby'].userData.crack));
  await ev(() => { const l = landmarks.find(x => x.kind === 'crack'); state.px = l.x + l.w / 2; state.py = l.y + l.h + 24; }); await p.waitForTimeout(1500); await p.screenshot({ path: 'panel3d.png', clip: { x: 0, y: 40, width: 640, height: 400 } });
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
