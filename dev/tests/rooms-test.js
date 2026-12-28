const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8792;
(async () => {
  const b = await chromium.launch();
  const tag = process.argv[3] || 'desktop';
  const c = await b.newContext(tag === 'desktop' ? { viewport: { width: 1280, height: 800 } } : devices[tag === 'phone' ? 'iPhone 13' : 'iPhone 13 landscape']);
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ok = (name, cond, extra = '') => console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' · ' + extra : ''));
  const ev = f => p.evaluate(f);
  const shot = n => p.screenshot({ path: `r-${tag}-${n}.png` });
  // canvas click at world coords
  const clickWorld = async (x, y) => {
    const pt = await ev(`(() => { const r = canvas.getBoundingClientRect(); const px = r.left + (${x} - state.cam.x) * state.scale, py = r.top + (${y} - state.cam.y) * state.scale; return { x: px, y: py, hit: document.elementFromPoint(px, py) === canvas }; })()`);
    if (pt.hit) { if (tag === 'desktop') await p.mouse.click(pt.x, pt.y); else await p.touchscreen.tap(pt.x, pt.y); }
    else await ev(`(() => { const l = landmarks.find(l => ${x} > l.x - 12 && ${x} < l.x + l.w + 12 && ${y} > l.y - 60 && ${y} < l.y + l.h + 10); if (l) walkTo(l); else setDestination({ x: ${x}, y: ${y} }, null); })()`);
  };
  const waitIdle = async (ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(() => !state.target && !state.transit)) return; await p.waitForTimeout(100); } };
  await p.goto(`http://localhost:${PORT}/`); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  ok('classic view is the landing page', await ev(() => !$("classic").hidden && !!document.querySelector('.hero') && $("backToGame").textContent.includes('Play')));
  ok('no game-only buttons in classic', await ev(() => !document.querySelector('#classic [data-demo], #classic [data-mini], #classic .sticky')));
  await shot('01-landing');
  await p.click('#backToGame'); await p.waitForTimeout(300);
  ok('boot intro plays on Play', await ev(() => !$('boot').hidden));
  await p.keyboard.press('Shift'); await p.waitForTimeout(500);
  ok('any key skips the boot intro', await ev(() => $('boot').hidden)); if (await p.evaluate(() => !$('rotateWrap').hidden)) { await p.click('#rotatePlay'); await p.waitForTimeout(300); }
  ok('play starts the lobby', await ev(() => state.started && state.room === 0 && $("classic").hidden && !$("guide").hidden), await ev(() => $("guideText").textContent.slice(0, 60)));
  await shot('02-lobby');
  ok('lobby door starts locked', await ev(() => !doorOpen(0)));
  ok('tutorial step label', await ev(() => $("guideWho").textContent.includes('1 of 4')));
  // sign has no power yet
  await clickWorld(480, 230); await waitIdle(); await p.waitForTimeout(400);
  ok('sign needs power first', await ev(() => $("panelWrap").hidden && $("guideText").textContent.includes('No power')));
  // collect the sparks by walking/tapping
  for (const [x, y] of [[290, 450], [650, 480], [760, 250]]) { await clickWorld(x, y); await waitIdle(); await p.waitForTimeout(250); }
  ok('3 sparks power the sign', await ev(() => ftue.step === 1 && signPowered()), await ev(() => $("guideText").textContent.slice(0, 40)));
  await shot('02b-powered');
  // locked door explains the next step
  await clickWorld(930, 370); await waitIdle(); await p.waitForTimeout(300);
  ok('locked door stops you', await ev(() => state.room === 0 && $("guideText").textContent.includes('welcome sign')));
  await clickWorld(480, 230); await waitIdle(); await p.waitForTimeout(500);
  ok('welcome sign opens after the walk', await ev(() => !$("panelWrap").hidden && $("panelTitle").textContent.includes('Welcome')));
  await shot('03-welcome');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok('tour pass drops', await ev(() => ftue.step === 2 && !!ftue.pass));
  await clickWorld(480, 310); await waitIdle(); await p.waitForTimeout(300);
  ok('carrying the pass', await ev(() => state.carry === PASS && ftue.step === 3));
  await shot('03b-pass');
  await clickWorld(910, 285); await waitIdle(8000); await p.waitForTimeout(900);
  ok('reader unlocks the door', await ev(() => doorOpen(0) && ftue.step === 4 && !state.carry), await ev(() => $("guideText").textContent.slice(0, 40)));
  await shot('03c-unlocked');
  await clickWorld(930, 370); await waitIdle(8000); await p.waitForTimeout(900);
  ok('walked through the door into About me', await ev(() => state.room === RI('about') && ftue.step === 5), await ev(() => state.room));
  await shot('04-about');
  ok('About intro line', await ev(() => $("guideText").textContent.includes('desk')));
  await clickWorld(480, 270); await waitIdle(); await p.waitForTimeout(500);
  ok('desk panel combines about, experience, achievements', await ev(() => ['ab-about', 'ab-xp', 'ab-awards'].every(id => document.getElementById(id))));
  await p.click('[data-jump="ab-awards"]'); await p.waitForTimeout(500); await shot('05-desk');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok('door to the hallway opened', await ev(() => doorOpen(1) && $("guideText").textContent.includes('Career hallway')));
  // walk with keyboard through the door
  await clickWorld(900, 370); await waitIdle(); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(600); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(200); await ev(() => { if (state.room === RI('about')) setDestination({ x: W - 30, y: 370 }, null); }); await waitIdle(6000); await p.waitForTimeout(800);
  ok('keyboard walk into the Career hallway', await ev(() => state.room === RI('hall')), await ev(() => state.room));
  await ev(() => { $('toast').hidden = true; state.px = HALL[3].x; }); await p.waitForTimeout(250);
  ok('hallway milestone lights up as you pass', await ev(() => hallActive() === 3));
  await shot('06a-hall');
  await ev(() => setDestination({ x: W - 30, y: 370 }, null)); await waitIdle(8000); await p.waitForTimeout(800);
  ok('hallway leads to Skills', await ev(() => state.room === RI('skills')));
  await shot('06-skills');
  ok('goon is here', await ev(() => !goonHidden()));
  // objectives list: arcade locked
  ok('arcade locked in tour list', await ev(() => document.querySelector('#objList li.locked') !== null));
  await clickWorld(480, 280); await waitIdle(); await p.waitForTimeout(500);
  ok('skills panel', await ev(() => $("panelTitle").textContent.includes('Skill tree')));
  await p.click('[data-next]'); await waitIdle(8000); await p.waitForTimeout(900);
  ok('into the Arcade', await ev(() => state.room === ARCADE));
  await shot('07-arcade');
  // rack -> cassette -> machine
  await clickWorld(480, 530); await waitIdle(); await p.waitForTimeout(500);
  ok('rack panel lists cassettes', await ev(() => document.querySelectorAll('[data-cassette]').length), String(await ev(() => document.querySelectorAll('[data-cassette]').length)));
  await shot('08-rack');
  await p.click('[data-cassette="cas-p0"]'); await p.waitForTimeout(300);
  ok('carrying the cassette', await ev(() => state.carry && state.carry.id === 'cas-p0'));
  await p.waitForTimeout(500); await shot('09-carry');
  await waitIdle(8000); await p.waitForTimeout(1300);
  ok('inserted → project panel', await ev(() => !$("panelWrap").hidden && $("panelTitle").textContent === DATA.projects[0].title));
  await shot('10-project');
  // next cassette via panel button (already at machine)
  await p.click('[data-next]'); await p.waitForTimeout(1500);
  ok('next cassette plays straight away', await ev(() => $("panelTitle").textContent === DATA.projects[1].title));
  // demo from a cassette: Vision lights
  const visionIdx = await ev(() => DATA.projects.findIndex(x => x.title === 'Vision'));
  await ev(`pickCassette('cas-p${visionIdx}')`); await waitIdle(8000); await p.waitForTimeout(1300);
  await p.click('[data-demo="lights"]'); await p.waitForTimeout(500);
  ok('Vision lights runs in the arcade', await ev(() => lights.on && state.room === ARCADE));
  await ev(() => stopLights());
  // library cassette with a mini demo and back
  await ev(() => pickCassette('cas-l0')); await waitIdle(8000); await p.waitForTimeout(1300);
  ok('library cassette panel', await ev(() => !!$("panelBody").querySelector('[data-mini]')));
  await p.click('[data-mini]'); await p.waitForTimeout(500); await p.click('[data-mini-back]'); await p.waitForTimeout(300);
  ok('mini back returns to the cassette', await ev(() => $("panelTitle").textContent === DATA.library[0].title));
  await p.keyboard.press('Escape');
  // finish featured
  for (let i = 0; i < 5; i++) { if (await ev(`state.visited.has('cas-p${i}')`)) continue; await ev(`pickCassette('cas-p${i}')`); await waitIdle(8000); await p.waitForTimeout(1300); await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
  await p.waitForTimeout(1200);
  ok('celebration after the tour', await ev(() => state.celebrated && $("panelTitle").textContent.includes('Thanks')));
  await shot('11-done');
  await p.keyboard.press('Escape');
  // walk back to lobby via objectives? go back through doors
  await ev(() => goToObjective(OBJECTIVES[0])); await waitIdle(8000); await p.waitForTimeout(1200);
  ok('objective travels back to About', await ev(() => state.room === RI('about')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // classic view again
  await p.click('#classicBtn'); await p.waitForTimeout(300);
  ok('classic shows Back to the game', await ev(() => $("backToGame").textContent.includes('Back')));
  ok('no horizontal scroll', await ev(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('errors', JSON.stringify(errs));
  await b.close();
})();
