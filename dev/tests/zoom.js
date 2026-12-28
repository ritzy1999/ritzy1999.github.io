const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8846; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }], ['portrait', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400);
    const ev = (f, a) => p.evaluate(f, a);
    await ev(() => start()); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(1500);
    ok(tag + ' zoom buttons shown in game', await ev(() => !$('zoomCtl').hidden && $('zoomCtl').getBoundingClientRect().width > 0));
    const s0 = await ev(() => state.scale);
    await p.click('#zoomIn'); await p.click('#zoomIn'); await p.waitForTimeout(900);
    const s1 = await ev(() => ({ sc: state.scale, pct: $('zoomPct').textContent }));
    ok(tag + ' zoom in enlarges the 2D view', s1.sc > s0 * 1.4, JSON.stringify([s0, s1]));
    const camOk = await ev(() => { const cx = state.cam.x + state.vw / 2, cy = state.cam.y + state.vh / 2; return state.px >= state.cam.x && state.px <= state.cam.x + state.vw && state.py >= state.cam.y && state.py <= state.cam.y + state.vh; });
    ok(tag + ' player stays on screen when zoomed', camOk);
    await p.screenshot({ path: `zoom-${tag}-in.png` });
    // tap still lands on the right spot when zoomed: tap a point 60px right of the player
    const tgt = await ev(() => { const r = canvas.getBoundingClientRect(); return { x: r.left + (state.px + 60 - state.cam.x) * state.scale, y: r.top + (state.py - state.cam.y) * state.scale }; });
    if (tag === 'desktop') { await p.mouse.click(tgt.x, tgt.y); } else { await p.touchscreen.tap(tgt.x, tgt.y); }
    await p.waitForTimeout(100); const tg = await ev(() => state.target && { x: state.target.x - state.px, y: state.target.y - state.py });
    ok(tag + ' tap maps correctly when zoomed', !!tg && Math.abs(tg.x - 60) < 30 && Math.abs(tg.y) < 30, JSON.stringify(tg));
    await p.click('#zoomPct'); await p.waitForTimeout(900);
    ok(tag + ' reset returns to 100%', await ev(() => Math.abs(zoom.cur - 1) < 0.01 && $('zoomPct').textContent === '100%'));
    await ev(() => { for (let i = 0; i < 3; i++) $('zoomOut').click(); }); await p.waitForTimeout(900);
    const fit = await ev(() => ({ sc: state.scale, fit: state.fitScale }));
    ok(tag + ' zoom out never goes below the whole room', fit.sc >= fit.fit - 1e-6, JSON.stringify(fit));
    if (tag === 'desktop') {
      await ev(() => setZoom(1, true));
      const r = await ev(() => { const b = canvas.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
      await p.mouse.move(r.x, r.y); await p.mouse.wheel(0, -400); await p.waitForTimeout(800);
      ok('desktop mouse wheel zooms in', await ev(() => zoom.target > 1.3));
      await p.keyboard.press('0'); await p.waitForTimeout(800); ok('desktop 0 key resets', await ev(() => zoom.target === 1));
      await p.keyboard.press('='); await p.waitForTimeout(800); ok('desktop + key zooms in', await ev(() => zoom.target > 1.2));
      await p.keyboard.press('-'); await p.waitForTimeout(800); ok('desktop - key zooms out', await ev(() => Math.abs(zoom.target - 1) < 0.01));
      // room entry pulls out from a push-in
      await ev(() => enterRoom(RI('about'), 'left')); await p.waitForTimeout(60); const pu = await ev(() => cine.z);
      await p.waitForTimeout(1600); ok('desktop room entry does a settle-back reveal', pu > 1.05 && (await ev(() => !cine.on && cine.z === 1)), String(pu));
      // 3D zoom
      await p.click('#v3Btn'); await p.waitForTimeout(2500); await ev(() => setZoom(1.8, true)); await p.waitForTimeout(1500);
      ok('desktop 3D camera zooms', await ev(() => Math.abs(v3.cam.zoom - 1.8) < 0.05));
      const onScr = await ev(() => { const q = v3Project(state.px, state.py, 0.8), r = $('game3d').getBoundingClientRect(); return q.x > 0 && q.x < r.width && q.y > 0 && q.y < r.height; });
      ok('desktop 3D keeps the player on screen when zoomed', onScr);
      await p.screenshot({ path: 'zoom-3d-in.png' });
      const pk = await ev(() => { const q = v3Project(state.px + 50, state.py, 0), r = $('game3d').getBoundingClientRect(); return v3Pick(q.x + r.left, q.y + r.top); });
      ok('desktop 3D picking correct when zoomed', pk && Math.abs(pk.x - (await ev(() => state.px + 50))) < 3, JSON.stringify(pk));
      await p.click('#v3Btn'); await p.waitForTimeout(400);
    }
    if (tag === 'phone') {
      // two-finger pinch via CDP
      const cdp = await c.newCDPSession(p); const r = await ev(() => { const b = canvas.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
      await ev(() => setZoom(1, true));
      const tp = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: r.x - d, y: r.y, id: 1 }, { x: r.x + d, y: r.y, id: 2 }] });
      await tp('touchStart', 40); for (let d = 40; d <= 100; d += 10) { await tp('touchMove', d); await p.waitForTimeout(30); } await tp('touchEnd'); await p.waitForTimeout(600);
      ok('phone pinch zooms in', await ev(() => zoom.target > 1.8), String(await ev(() => zoom.target)));
      ok('phone pinch does not leave the joystick stuck', await ev(() => !stick.active && stick.id === null));
    }
    await ev(() => showClassic()); await p.waitForTimeout(200); ok(tag + ' zoom buttons hidden on the classic page', await ev(() => $('zoomCtl').hidden));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
