const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8838/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
  await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; enterRoom(RI('about'), 'left'); state.px = 260; state.py = 575; }); await p.waitForTimeout(300);
  ok('lamp is the nearby thing, prompt says Switch off', await ev(() => state.near?.id === 'lamp' && $("prompt").textContent.includes('Switch off · Floor lamp')), await ev(() => $("prompt").textContent));
  await p.keyboard.press('e'); await p.waitForTimeout(200);
  ok('E switches it off; prompt flips to Switch on', await ev(() => !lamp.on && $("prompt").textContent.includes('Switch on')));
  await p.screenshot({ path: 'lamp-off.png' });
  await p.keyboard.press('e'); await p.waitForTimeout(200); ok('and back on', await ev(() => lamp.on));
  const pt = await ev(() => { const r = canvas.getBoundingClientRect(); return { x: r.left + (230 - state.cam.x) * state.scale, y: r.top + (520 - state.cam.y) * state.scale }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300); ok('tapping the lamp switches it too', await ev(() => !lamp.on));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
