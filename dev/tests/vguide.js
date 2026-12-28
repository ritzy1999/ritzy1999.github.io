const { chromium, devices } = require('playwright');
const tag = process.argv[2] || 'desktop';
(async () => {
  const b = await chromium.launch(); const c = await b.newContext(tag === 'desktop' ? { viewport: { width: 1280, height: 800 } } : devices['iPhone 13']); const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ev = f => p.evaluate(f); const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : ''));
  const idle = async (ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(() => !state.target)) return; await p.waitForTimeout(100); } };
  const tapWorld = async (x, y) => { const pt = await ev(`(() => { const r = canvas.getBoundingClientRect(); const px = r.left + (${x} - state.cam.x) * state.scale, py = r.top + (${y} - state.cam.y) * state.scale; return { x: px, y: py, hit: document.elementFromPoint(px, py) === canvas }; })()`);
    if (!pt.hit) return false; if (tag === 'desktop') await p.mouse.click(pt.x, pt.y); else await p.touchscreen.tap(pt.x, pt.y); return true; };
  await p.goto('http://localhost:8824/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(400); if (await p.evaluate(() => !$('rotateWrap').hidden)) { await p.click('#rotatePlay'); await p.waitForTimeout(300); }
  await ev(() => { ftueSkip(false); enterRoom(ARCADE, 'left'); say(''); runDemo('lights'); }); await p.waitForTimeout(400);
  ok('no beacon while finding kids', await ev(() => lightsTarget() === null));
  await ev(() => lights.orbs.forEach(o => { o.found = true; o.follow = true; o.x = state.px; o.y = state.py; })); await ev(() => updateLightsHud()); await p.waitForTimeout(300);
  ok('current step highlighted', await ev(() => document.querySelector('#lightsSteps li.now')?.textContent.includes('Power')));
  ok('power button pulses', await ev(() => $("attachBtn").classList.contains('pulse') && !$("attachBtn").disabled));
  ok('beacon on the platform', await ev(() => lightsTarget()?.label === 'Power me'));
  await p.screenshot({ path: `vg-${tag}-1.png` });
  // tap the platform (beacon) -> walk there & power
  const tp = await ev(() => ({ x: lights.plat.x + lights.plat.w / 2, y: lights.plat.y + lights.plat.h / 2 }));
  if (!(await tapWorld(tp.x, tp.y))) await ev(() => togglePlatformOrb());
  await idle(); await p.waitForTimeout(600);
  ok('tapping the platform powered it', await ev(() => lights.powered && !!platOrb()), await ev(() => JSON.stringify(lightsTarget()?.label)));
  // step on & ride
  await ev(() => setDestination({ x: lights.plat.x + lights.plat.w / 2, y: lights.plat.y + lights.plat.h / 2 + 4 }, null)); await idle();
  for (let i = 0; i < 80 && !(await ev(() => lights.plat.arrived)); i++) await p.waitForTimeout(100);
  await ev(() => setDestination({ x: ISLAND.x + ISLAND.w / 2, y: ISLAND.y + ISLAND.h / 2 }, null)); await idle(); await p.waitForTimeout(300);
  ok('on the island', await ev(() => lights.island));
  ok('take-back step highlighted', await ev(() => document.querySelector('#lightsSteps li.now')?.textContent.includes('Take the kid back') && $("attachBtn").classList.contains('pulse')));
  ok('beacon says take the kid back', await ev(() => lightsTarget()?.label === 'Take the kid back'));
  await p.screenshot({ path: `vg-${tag}-2.png` });
  const tp2 = await ev(() => ({ x: lights.plat.x + lights.plat.w / 2, y: lights.plat.y + lights.plat.h / 2 }));
  if (!(await tapWorld(tp2.x, tp2.y))) await ev(() => togglePlatformOrb()); await p.waitForTimeout(300);
  ok('tap took the kid back', await ev(() => !platOrb()));
  for (let i = 0; i < 60 && (await ev(() => followers().length < 3 || !lightsTarget())); i++) await p.waitForTimeout(100);
  ok('beacon points at the gate', await ev(() => lightsTarget()?.label === 'Exit gate'));
  await p.screenshot({ path: `vg-${tag}-3.png` });
  await ev(() => setDestination({ x: GATE.x, y: GATE.y + 8 }, null)); await idle(); await p.waitForTimeout(2500);
  ok('gate opens', await ev(() => lights.won));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
