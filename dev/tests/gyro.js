const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [dn, ang] of [['iPhone 13', 0], ['iPhone 13 landscape', 90], ['iPhone 13 landscape', -90]]) {
    const c = await b.newContext(devices[dn]); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[angle ${ang}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await c.addInitScript(a => { Object.defineProperty(window, 'orientation', { get: () => a }); try { Object.defineProperty(screen.orientation, 'angle', { get: () => (a + 360) % 360 }); } catch {} DeviceOrientationEvent.requestPermission = () => Promise.resolve('granted'); }, ang);
    await p.goto('http://localhost:8881/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(300);
    if (await ev(() => !$('rotateWrap').hidden)) await p.click('#rotatePlay');
    await p.waitForTimeout(2500); await ev(() => { ftueSkip(false); say(''); }); await p.tap('#namecard'); await p.waitForTimeout(300);
    const fire = (beta, gamma) => p.evaluate(([b2, g2]) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b2, gamma: g2 })), [beta, gamma]);
    const rot = () => ev(() => { const f = $("pcFlip"); return [parseFloat(f.style.getPropertyValue('--ry')) || 0, parseFloat(f.style.getPropertyValue('--rx')) || 0]; }); // the tilt lives on the flip container now
    // opened while held upright, then laid flat facing the sky and held still
    const upright = ang === 0 ? [70, 0] : [0, ang === 90 ? -70 : 70];
    for (let i = 0; i < 5; i++) { await fire(...upright); await p.waitForTimeout(30); }
    for (let i = 0; i < 120; i++) { await fire(0, 0); await p.waitForTimeout(25); } // ~3 s flat
    const flat = await rot();
    ok('flat and still → card settles straight', Math.abs(flat[0]) < 1.5 && Math.abs(flat[1]) < 1.5, JSON.stringify(flat));
    // tilt the screen's right side down (as the viewer sees it) → the card leans on its vertical axis, not the other one
    const right = ang === 0 ? [0, 20] : ang === 90 ? [20, 0] : [-20, 0];
    await fire(...right); await p.waitForTimeout(60); const r = await rot();
    ok('screen tilted right → card turns on the left/right axis', Math.abs(r[0]) > 4 && Math.abs(r[1]) < 1.5, JSON.stringify(r));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
