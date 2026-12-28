const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  // a phone in landscape with Chrome's bars showing (like the screenshot): ~ 770 x 300 CSS px
  const c = await b.newContext({ ...devices['Pixel 7 landscape'], viewport: { width: 770, height: 300 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8827/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(2600);
  await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; enterRoom(ARCADE, 'left'); state.px = 480; state.py = 440; }); await p.waitForTimeout(400);
  const sc = await ev(() => ({ scale: +state.scale.toFixed(3), roomOnScreen: Math.round(960 * state.scale) + 'x' + Math.round(Math.min(640, state.vh) * state.scale) }));
  ok('landscape fit zooms past the tall back wall', sc.scale > 300 / 640, JSON.stringify(sc) + ' (before: ' + (300 / 640).toFixed(3) + ')');
  await p.screenshot({ path: 'fs-before.png' });
  ok('full screen button shown in landscape', await ev(() => !$("fsBtn").hidden && getComputedStyle($("fsBtn")).display !== 'none'));
  await p.click('#fsBtn'); await p.waitForTimeout(500);
  ok('full screen entered', await ev(() => !!document.fullscreenElement), await ev(() => String(!!document.fullscreenElement)));
  await p.click('#fsBtn'); await p.waitForTimeout(400); ok('and exited', await ev(() => !document.fullscreenElement));
  const m = await (await fetch('http://localhost:8827/manifest.webmanifest')).json().catch(() => null);
  ok('app manifest: full screen, landscape', m && m.display === 'fullscreen' && m.orientation === 'landscape');
  await c.close();
  const q = await (await b.newContext(devices['iPhone 13'])).newPage();
  await q.goto('http://localhost:8827/'); await q.waitForTimeout(500); await q.click('#backToGame'); await q.waitForTimeout(500);
  console.log('portrait prompt buttons:', await q.evaluate(() => [...document.querySelectorAll('#rotateWrap button:not([hidden])')].map(b => b.textContent).join(' | ')));
  await q.screenshot({ path: 'fs-rotate.png' });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
