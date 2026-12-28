const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8881/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  // 8: music pauses in classic, resumes in game
  await p.click('#backToGame'); await p.waitForTimeout(600);
  await p.click('#classicBtn'); await p.waitForTimeout(400);
  ok('8 classic view suspends audio', await ev(() => !audio.ctx || audio.ctx.state !== 'running'), await ev(() => audio.ctx?.state));
  await p.click('#backToGame'); await p.waitForTimeout(400);
  ok('8 back to the game resumes audio', await ev(() => !audio.ctx || audio.ctx.state === 'running'), await ev(() => audio.ctx?.state));
  // 2: reader spam
  await ev(() => { ftue.sparks.forEach(k => k.got = true); ftue.step = 3; state.carry = PASS; state.visited.add('welcome'); const r = landmarks.find(l => l.id === 'reader'); state.px = 905; state.py = 320; });
  await p.waitForTimeout(150);
  for (let i = 0; i < 6; i++) { await p.keyboard.press('e'); await p.waitForTimeout(60); }
  await p.waitForTimeout(700);
  ok('2 spamming the reader keeps the door open', await ev(() => doorOpen(0) && ftue.step === 4), await ev(() => JSON.stringify({ open: doorOpen(0), step: ftue.step })));
  for (let i = 0; i < 3; i++) { await p.keyboard.press('e'); await p.waitForTimeout(60); }
  ok('2 ...and pressing it later too', await ev(() => doorOpen(0)));
  // 1: E after clicking a button with the mouse
  await ev(() => { enterRoom(RI('about'), 'left'); say(''); }); await p.waitForTimeout(300);
  await p.click('#muteBtn'); await p.click('#muteBtn'); await p.click('#objMin'); await p.click('#objMin');
  await ev(() => { state.px = 480; state.py = 330; }); await p.waitForTimeout(200);
  await p.keyboard.press('e'); await p.waitForTimeout(300);
  ok('1 E works after mouse-clicking buttons', await ev(() => !$("panelWrap").hidden && $("panelTitle").textContent === DATA.name));
  await p.keyboard.press('Escape');
  // 3: flush against collider, no pop when sliding
  await ev(() => { state.px = 480; state.py = 340; }); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(600);
  const y1 = await ev(() => state.py); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(250); const y2 = await ev(() => state.py);
  await p.keyboard.up('ArrowRight'); await p.keyboard.up('ArrowUp');
  ok('3 player rests flush, no pop when sliding along the desk', Math.abs(y1 - y2) < 0.3, `y ${y1.toFixed(2)} → ${y2.toFixed(2)}`);
  // 4: cat reach + no label
  await ev(() => { state.px = 150; state.py = 600; }); await p.waitForTimeout(200);
  ok('4 cat reachable from further away', await ev(() => state.near?.id === 'cat'), await ev(() => Math.round(distToRect(landmarks.find(l => l.id === 'cat'), state.px, state.py))));
  ok('4 no name pop-up over cat/dog', await ev(() => ALL_LM.filter(l => l.noLabel).map(l => l.id).join() === 'cat,dog'));
  // 5: dog follows the human after a swap, barks at a ghost, legs move
  await ev(() => { enterRoom(RI('skills'), 'left'); say(''); state.px = 200; state.py = 520; goon.x = 760; goon.y = 520; goon.wait = 99; }); await p.waitForTimeout(1500);
  ok('5 dog follows you normally', await ev(() => Math.hypot(dog.x - state.px, dog.y - state.py) < 60));
  await ev(() => { state.swapped = true; dog.x = 700; dog.y = 520; }); await p.waitForTimeout(1200);
  ok('5 after a swap the dog follows the human body', await ev(() => Math.hypot(dog.x - goon.x, dog.y - goon.y) < 60), await ev(() => Math.round(Math.hypot(dog.x - goon.x, dog.y - goon.y))));
  await ev(() => { state.swapped = false; });
  const legs = await ev(() => { dog.sit = 0; dog.x = 300; dog.y = 450; state.px = 700; state.py = 450; return 0; }); await p.waitForTimeout(400);
  ok('5 dog walk cycle runs while moving', await ev(() => dog.moving && dog.walk > 0));
  await ev(() => { run.ghost = Array.from({ length: 400 }, (_, i) => [dog.x + 60, dog.y, 0, RI('skills')]); run.t0 = performance.now(); state.px = 120; state.py = 560; }); await p.waitForTimeout(900);
  ok('5 dog barks at the ghost', await ev(() => dog.barkT > 0), await ev(() => JSON.stringify(ghostPos())));
  // 3b: dog doesn't jitter at a collider: target behind the shrine
  await ev(() => { run.ghost = null; dog.x = 480; dog.y = 360; state.px = 480; state.py = 200; }); 
  const xs = []; for (let i = 0; i < 12; i++) { xs.push(await ev(() => [Math.round(dog.x * 10) / 10, Math.round(dog.y * 10) / 10])); await p.waitForTimeout(60); }
  const flips = xs.slice(2).filter((v, i) => Math.abs(v[1] - xs[i + 1][1]) > 0.5 && Math.sign(v[1] - xs[i + 1][1]) !== Math.sign(xs[i + 1][1] - xs[i][1])).length;
  ok('3 dog stops cleanly at the shrine (no back-and-forth)', flips <= 1, JSON.stringify(xs.slice(-4)));
  // 9: card tilt with the mouse outside the card
  await ev(() => { enterRoom(RI('about'), 'left'); say(''); }); await p.waitForTimeout(200);
  await p.click('#namecard'); await p.waitForTimeout(400);
  await p.mouse.move(1250, 60); await p.waitForTimeout(100);
  ok('9 card tilts with the mouse outside it', await ev(() => Math.abs(parseFloat($("pcFlip").style.getPropertyValue('--ry'))) >= 1), await ev(() => $("pcFlip").style.getPropertyValue('--ry')));
  await p.keyboard.press('Escape');
  // 6: awesome tiles centred, not overlapping HUD
  await p.keyboard.type('awesome'); await p.waitForTimeout(1600);
  const ov = await ev(() => { const a = $("aweOverlay").getBoundingClientRect(); const hit = ['namecard', 'topright', 'guide', 'prompt', 'toast', 'achToast'].filter(id => { const e = $(id); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width && a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; }); return hit; });
  ok('6 awesome overlay clear of UI', ov.length === 0, JSON.stringify(ov));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
