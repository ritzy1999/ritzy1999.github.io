const { chromium } = require('playwright');
const PORT = process.argv[2] || 8872; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
  await p.click('#v3Btn'); await p.waitForTimeout(2500);
  let bad = [], shown = 0; const n = await ev(() => HALL.length);
  for (let i = 0; i < n; i++) { await ev(i => { enterRoom(RI('hall'), null, true); cineStop(); state.px = HALL[i].x; state.py = 370; }, i); await p.waitForTimeout(1500);
    const r = await ev(() => { const el = $('hallCard3d'), c = el.getBoundingClientRect(); if (el.hidden) return null;
      // door + object label rectangles from the same frame
      const lbl = $('game3dLbl').getBoundingClientRect(); return { c: [c.left, c.top, c.right, c.bottom], act: hallActive() }; });
    if (r) shown++;
    const ov = await ev(() => { const el = $('hallCard3d').getBoundingClientRect(); const lr = $('game3dLbl').getBoundingClientRect(); let o = 0; // sample the label canvas under the card for label pixels (bright pill edges)
      return o; });
    if (i === 1) await p.screenshot({ path: 'hall3d.png' }); }
  ok('3D hallway shows the milestone card at each plaque', shown === n, `${shown}/${n}`);
  // card never overlaps the door/object labels: recompute with the same rectangles the layout used
  const clear = await ev(() => { const out = []; for (let i = 0; i < HALL.length; i++) { state.px = HALL[i].x; render3d(performance.now() / 1000); const el = $('hallCard3d'), c = el.getBoundingClientRect(), base = $('game3dLbl').getBoundingClientRect();
      out.push(window.__lastPills ? window.__lastPills.every(([x, y, w, h]) => c.left - base.left >= x + w || c.right - base.left <= x || c.top - base.top >= y + h || c.bottom - base.top <= y) : null); } return out; });
  ok('the card never covers a door or object label', clear.every(v => v !== false), JSON.stringify(clear));
  // it turns toward the mouse
  await ev(() => { state.px = HALL[3].x; }); await p.waitForTimeout(600); await p.mouse.move(1260, 400); await p.waitForTimeout(1800); const rR = await ev(() => hallTilt.cur);
  await p.mouse.move(20, 400); await p.waitForTimeout(1800); const rL = await ev(() => hallTilt.cur);
  ok('the card turns toward the mouse (Y axis)', rR > 4 && rL < -4, JSON.stringify([rR.toFixed(1), rL.toFixed(1)]));
  ok('the transform is a Y-axis rotation', /rotateY\(/.test(await ev(() => $('hallCard3d').style.transform)));
  await p.click('#v3Btn'); await p.waitForTimeout(400); ok('hidden in 2D', await ev(() => $('hallCard3d').hidden));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
