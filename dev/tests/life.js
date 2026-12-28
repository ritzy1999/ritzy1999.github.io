const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8850/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await p.click('#backToGame'); await p.waitForTimeout(400);
  await p.evaluate(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; });
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : ''));
  const ev = f => p.evaluate(f);
  ok('objectives start minimised at 1280px', await ev(() => $("objectives").classList.contains("obj-collapsed") && getComputedStyle($("objBody")).display === 'none'));
  await p.click('#objMin'); ok('maximise', await ev(() => !$("objectives").classList.contains("obj-collapsed")));
  await p.click('#objMin'); ok('minimise again + remembered', await ev(() => localStorage.getItem('rks-obj-min-v1') === '1'));
  await p.screenshot({ path: 'life-lobby.png' });
  // fish tank prop
  await ev(() => { state.px = 830; state.py = 580; }); await p.waitForTimeout(200);
  ok('fish tank prompt', await ev(() => state.near?.id === 'fishtank'));
  await p.keyboard.press('e'); await p.waitForTimeout(200); ok('fish tank toast', await ev(() => !$("toast").hidden && $("toast").textContent.includes('fish')));
  // commentary node by walking onto it
  await ev(() => setDestination({ x: 600, y: 380 }, null)); for (let i = 0; i < 60 && await ev(() => !!state.target); i++) await p.waitForTimeout(100); await p.waitForTimeout(200);
  ok('commentary plays on walk', await ev(() => !$("guide").hidden && $("guide").classList.contains('dev') && $("guideWho").textContent.includes('Developer commentary')), await ev(() => $("guideWho").textContent));
  ok('commentary counter', await ev(() => $("commentLine").textContent.includes('1/9')));
  // about room props
  await ev(() => enterRoom(RI('about'), 'left')); await p.waitForTimeout(400);
  await ev(() => { state.px = 150; state.py = 584; }); await p.waitForTimeout(300);
  ok('cat wakes near you', await ev(() => cat.awake > 0));
  await ev(() => { state.near = landmarks.find(l => l.id === 'cat'); openLandmark(state.near); }); await p.waitForTimeout(200);
  ok('petting the cat', await ev(() => cat.pet > 0 && state.particles.some(q => q.heart)));
  const fpt = await ev(() => { const r = figRect(FIGS[2]), cr = canvas.getBoundingClientRect(); return { x: cr.left + (r.x + r.w / 2 - state.cam.x) * state.scale, y: cr.top + (r.y + 14 - state.cam.y) * state.scale }; });
  await p.mouse.click(fpt.x, fpt.y); await p.waitForTimeout(200);
  ok('tap a figurine', await ev(() => $("toast").textContent.includes('Pizza Tycoon figurine')), await ev(() => $("toast").textContent.slice(0, 80)));
  await ev(() => { state.near = landmarks.find(l => l.id === 'whiteboard'); openLandmark(state.near); }); ok('whiteboard', await ev(() => $("toast").textContent.includes('Whiteboard')));
  await ev(() => openLandmark(landmarks.find(l => l.id === 'trophies'))); await p.waitForTimeout(200);
  ok('trophy shelf panel', await ev(() => $("panelTitle").textContent.startsWith('Achievements') && document.querySelectorAll('#panel .ach').length === ACH.length), await ev(() => $("panelTitle").textContent));
  await ev(() => closePanel()); await ev(() => { state.px = 480; state.py = 440; say(''); }); await p.waitForTimeout(200);
  await p.screenshot({ path: 'life-about.png' });
  // skills: vacuum moves
  await ev(() => enterRoom(RI('skills'), 'left')); const v0 = await ev(() => vac.x + vac.y); await p.waitForTimeout(800); ok('vacuum moving', await ev(() => vac.x + vac.y) !== v0);
  await ev(() => say('')); await p.screenshot({ path: 'life-skills.png' });
  // arcade jukebox
  await ev(() => enterRoom(RI('arcade'), 'left')); await p.waitForTimeout(300);
  await ev(() => openLandmark(landmarks.find(l => l.id === 'jukebox'))); ok('jukebox switches track', await ev(() => trackI === 2 && S16 === 60 / 90 / 4 && $("toast").textContent.includes('Farm Morning')));
  await ev(() => openLandmark(landmarks.find(l => l.id === 'jukebox'))); await ev(() => openLandmark(landmarks.find(l => l.id === 'jukebox'))); await ev(() => openLandmark(landmarks.find(l => l.id === 'jukebox')));
  ok('jukebox cycles back', await ev(() => trackI === 1));
  await ev(() => say('')); await p.screenshot({ path: 'life-arcade.png' });
  ok('props are not tour stops', await ev(() => OBJECTIVES.filter(objDone).length === 0));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
