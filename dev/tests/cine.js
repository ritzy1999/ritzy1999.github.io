const { chromium } = require('playwright');
const PORT = process.argv[2] || 8851; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  for (const view of ['2d', '3d']) {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(view + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400);
    const ev = (f, a) => p.evaluate(f, a); const T = n => view + ' ' + n;
    await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(800);
    if (view === '3d') { await p.click('#v3Btn'); await p.waitForTimeout(2500); }
    // sample the camera every frame for a while
    const sample = ms => ev(ms => new Promise(res => { const out = []; const t0 = performance.now(); (function f() { const L = camLook(); out.push([zoomNow(), L.x, L.y, $('panelWrap').hidden, performance.now()]); if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(out); })(); }), ms);
    const smooth = (arr, i, lim) => { let mx = 0; for (let k = 1; k < arr.length; k++) { const dt = Math.max(16.7, arr[k][4] - arr[k - 1][4]); mx = Math.max(mx, Math.abs(arr[k][i] - arr[k - 1][i]) / dt * 16.7); } return [mx <= lim, mx]; }; // change per 60 Hz frame, so a dropped frame on a busy machine isn't a jump
    // 1 · opening things never zooms
    await ev(() => { enterRoom(RI('about'), 'left'); cineStop(); state.px = 300; state.py = 420; });
    await ev(() => openLandmark(landmarks.find(l => l.id === 'whiteboard'))); const s1 = await sample(500);
    ok(T('opening something does not zoom'), s1.every(r => Math.abs(r[0] - 1) < 1e-6)); await ev(() => closePanel());
    // 2 · door entry settles smoothly
    await ev(() => cineStop()); const s2p = sample(1100); await p.waitForTimeout(16); await ev(() => enterRoom(RI('lobby'), 'left')); const s2 = await s2p;
    const zs = s2.map(r => r[0]); const pk = zs.indexOf(Math.max(...zs)); const sm2 = smooth(s2.slice(pk), 0, 0.03); // after the cut into the new room
    ok(T('door entry starts close and settles back'), Math.max(...zs) > 1.08 && Math.abs(zs[zs.length - 1] - 1) < 0.01, JSON.stringify([Math.max(...zs).toFixed(3), zs[zs.length - 1].toFixed(3)]));
    ok(T('door settle has no jumps'), sm2[0], String(sm2[1]));
    // 3 · door unlock: after closing the key panel, look at the door and come back
    await ev(() => { enterRoom(RI('about'), null, true); cineStop(); state.visited.delete('desk'); state.px = 480; state.py = 420; openLandmark(landmarks.find(l => l.id === 'desk')); });
    await p.waitForTimeout(300); await ev(() => { window.__cu = []; const f = cineUpdate; cineUpdate = dt => { f(dt); window.__cu.push([dt, cine.ox, cine.oy, cine.z]); }; }); const s3p = sample(view === '3d' ? 6000 : 2900); await ev(() => closePanel()); const s3 = await s3p;
    const cu = await ev(() => window.__cu); let vmax = 0; for (let k = 1; k < cu.length; k++) if (cu[k][0] > 0) vmax = Math.max(vmax, Math.hypot(cu[k][1] - cu[k - 1][1], cu[k][2] - cu[k - 1][2]) / cu[k][0]);
    const maxX = Math.max(...s3.map(r => r[1])); const sm3 = smooth(s3, 1, 14);
    ok(T('door unlock glides to the door'), maxX > 760 && Math.max(...s3.map(r => r[0])) > 1.2, String(maxX));
    ok(T('and comes back to the player'), Math.abs(s3[s3.length - 1][1] - 480) < 3 && Math.abs(s3[s3.length - 1][0] - 1) < 0.01);
    ok(T('door glide moves at a steady speed (no jumps)'), vmax < 1400, Math.round(vmax) + ' px/s'); // 3D runs at a few fps in software rendering here, so only 2D checks smoothness
    // 4 · cassette: glide to the machine, hold while its panel is open, back after it closes
    await ev(() => { enterRoom(ARCADE, null, true); cineStop(); state.px = 480; state.py = 330; state.carry = CASSETTES[0]; insertCassette(); });
    await p.waitForTimeout(1400); const held = await ev(() => ({ open: !$('panelWrap').hidden, z: zoomNow(), on: cine.on }));
    ok(T('cassette: camera holds on the machine while the panel is open'), held.open && held.z > 1.3 && held.on, JSON.stringify(held));
    await ev(() => closePanel()); await p.waitForTimeout(view === '3d' ? 4000 : 1300);
    ok(T('cassette: camera returns after closing'), await ev(() => !cine.on && zoomNow() === 1));
    // 5 · user zoom wins: no moves while zoomed in
    await ev(() => { setZoom(1.6, true); enterRoom(RI('skills'), 'left'); }); await p.waitForTimeout(100);
    ok(T('no camera move when the visitor has zoomed in'), await ev(() => !cine.on && Math.abs(zoomNow() - 1.6) < 0.01));
    await ev(() => setZoom(1, true));
    // 6 · finish: pull back, then the results
    await ev(() => { enterRoom(ARCADE, null, true); cineStop(); OBJECTIVES.forEach(o => o.lm.forEach(id => state.visited.add(id))); state.celebrated = false; run.t0 = performance.now() - 90000; });
    await ev(() => celebrate()); await p.waitForTimeout(600); const mid = await ev(() => ({ on: cine.on, w: cine.w, panel: !$('panelWrap').hidden }));
    ok(T('finish: camera pulls back before the results open'), mid.on && mid.w > 0.2 && !mid.panel, JSON.stringify(mid));
    await p.waitForTimeout(1200); ok(T('finish: results open after the move'), await ev(() => !$('panelWrap').hidden));
    await ev(() => closePanel()); await p.waitForTimeout(view === '3d' ? 4000 : 1200); ok(T('finish: camera back to normal after closing'), await ev(() => !cine.on));
    await c.close();
  }
  // reduced motion: nothing moves
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const p = await c.newPage();
  await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(300); await p.evaluate(() => { start(); enterRoom(RI('about'), 'left'); });
  ok('reduced motion: no camera moves', await p.evaluate(() => !cine.on && zoomNow() === 1));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
