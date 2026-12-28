const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const dn of ['Pixel 7 landscape', 'iPhone 13']) {
    const c = await b.newContext(devices[dn]); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${dn}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8828/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(300);
    if (await ev(() => !$('rotateWrap').hidden)) await p.click('#rotatePlay');
    await p.waitForTimeout(2500); await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; enterRoom(RI('skills'), 'left'); state.px = 480; state.py = 450; }); await p.waitForTimeout(300);
    ok('no fixed joystick before touching', await ev(() => $("stick").hidden));
    const cdp = await c.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const vp = p.viewportSize(), sx = Math.round(vp.width * 0.3), sy = Math.round(vp.height * 0.5);
    const x0 = await ev(() => state.px);
    await T('touchStart', [{ x: sx, y: sy }]); await T('touchMove', [{ x: sx + 10, y: sy }]); await T('touchMove', [{ x: sx + 50, y: sy }]); await p.waitForTimeout(80);
    const at = await ev(() => { const r = $("stick").getBoundingClientRect(); return { shown: !$("stick").hidden, cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2) }; });
    ok('drag anywhere spawns the stick under the finger', at.shown && Math.abs(at.cx - sx) < 3 && Math.abs(at.cy - sy) < 3, JSON.stringify(at) + ` vs ${sx},${sy}`);
    await p.waitForTimeout(600);
    const x1 = await ev(() => state.px);
    ok('dragging right walks right', x1 - x0 > 40, `${Math.round(x1 - x0)}px`);
    await T('touchEnd', []); await p.waitForTimeout(150);
    const x2 = await ev(() => state.px); await p.waitForTimeout(200); const x3 = await ev(() => state.px);
    ok('lifting the finger hides it and stops', await ev(() => $("stick").hidden && !state.stick) && Math.abs(x3 - x2) < 1);
    // a quick tap still walks to the spot
    const tgt = await ev(() => { const r = canvas.getBoundingClientRect(); return { x: r.left + (300 - state.cam.x) * state.scale, y: r.top + (520 - state.cam.y) * state.scale }; });
    await p.touchscreen.tap(tgt.x, tgt.y); await p.waitForTimeout(150);
    ok('a quick tap still walks there', await ev(() => !!state.target), await ev(() => JSON.stringify(state.target)));
    await p.waitForTimeout(1500);
    // a tap on a prop still interacts (the dog)
    await ev(() => { dog.x = state.px + 20; dog.y = state.py; dog.sit = 5; }); await p.waitForTimeout(100);
    const dp = await ev(() => { const r = canvas.getBoundingClientRect(); return { x: r.left + (dog.x - state.cam.x) * state.scale, y: r.top + (dog.y - 10 - state.cam.y) * state.scale }; });
    await p.touchscreen.tap(dp.x, dp.y); await p.waitForTimeout(200);
    ok('tapping the dog still pets it', await ev(() => $("toast").textContent.includes('Pixel')));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
