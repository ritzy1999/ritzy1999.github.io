const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8840;
const ok = (n, v) => console.log((v ? 'PASS ' : 'FAIL ') + n);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage();
    p.on('pageerror', e => errs.push(tag + ': ' + e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver|GPU stall/.test(m.text())) errs.push(tag + ' console: ' + m.text()); });
    await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(500);
    const ev = (f, a) => p.evaluate(f, a);
    await ev(() => { start(); });
    if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay');
    await p.waitForTimeout(800);
    await ev(() => { ftueSkip?.(); });
    await p.click('#v3Btn'); await p.waitForTimeout(2500);
    const st = await ev(() => ({ on: v3.on, ready: v3.ready, active: v3Active(), built: v3.built, op: canvas.style.opacity }));
    ok(tag + ' 3D view active', st.active && st.op === '0');
    for (let r = 0; r < 5; r++) {
      await ev(r => { enterRoom(r, 'left'); }, r); await p.waitForTimeout(1600);
      await p.screenshot({ path: `v3-${tag}-${r}.png` });
    }
    // picking: tap the shrine in skills room → walks there
    await ev(() => enterRoom(RI('about'), 'left')); await p.waitForTimeout(900);
    const pos = await ev(() => { const l = landmarks.find(x => x.id === 'desk'); const q = v3Project(l.x + l.w / 2, l.y + l.h / 2, 0.8); const r = $('game3d').getBoundingClientRect(); return { x: q.x + r.left, y: q.y + r.top }; });
    await p.mouse.click(pos.x, pos.y); for (let i = 0; i < 60 && await ev(() => $('panelWrap').hidden); i++) await p.waitForTimeout(150); // the walk is slow in software rendering
    ok(tag + ' tapping the 3D desk walks there and opens it', await ev(() => !$('panelWrap').hidden && state.visited.has('desk')));
    await ev(() => closePanel?.()); await p.waitForTimeout(300);
    // floor pick sanity
    const fl = await ev(() => { const q = v3Project(480, 450, 0); const r = $('game3d').getBoundingClientRect(); const w = v3Pick(q.x + r.left, q.y + r.top); return w; });
    ok(tag + ' floor picking maps to world coords', fl && Math.abs(fl.x - 480) < 2 && Math.abs(fl.y - 450) < 2);
    // reload keeps 3D on
    await p.reload(); await p.waitForTimeout(400); await ev(() => start()); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(2500);
    ok(tag + ' 3D choice remembered after reload', await ev(() => v3Active()));
    await p.click('#v3Btn'); await p.waitForTimeout(500);
    ok(tag + ' toggling back to 2D', await ev(() => !v3.on && canvas.style.opacity === ''));
    await p.click('#v3Btn'); await p.waitForTimeout(1500); await ev(() => { enterRoom(RI('skills'), 'left'); toggleDev(); }); await p.waitForTimeout(400);
    ok(tag + ' dev build falls back to 2D', await ev(() => !v3Active() && canvas.style.opacity === ''));
    await ev(() => toggleDev()); await p.waitForTimeout(400); ok(tag + ' and returns to 3D after', await ev(() => v3Active()));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
