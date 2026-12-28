const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : ''));
  const ev = f => p.evaluate(f);
  const idle = async () => { for (let i = 0; i < 80; i++) { if (await ev(() => !state.target && !state.transit)) return; await p.waitForTimeout(100); } };
  await p.goto('http://localhost:8824/'); await p.waitForTimeout(600); await p.click('#backToGame'); await p.waitForTimeout(500);
  // skip ahead: see the lobby sign, desk and shrine
  await ev(() => { ['welcome', 'desk', 'shrine'].forEach(id => state.visited.add(id)); renderObjectives(); });
  // backroom in lobby
  await ev(() => setDestination({ x: 50, y: 190 }, null)); await idle();
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(900); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(300);
  ok('back room (lobby)', await ev(() => eggs.found.has('backroom')));
  await p.keyboard.press('Escape');
  // konami
  for (const k of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) await p.keyboard.press(k);
  await p.waitForTimeout(300); ok('konami dev build', await ev(() => eggs.dev)); await ev(() => toggleDev());
  // </> sign in About
  await ev(() => travel(RI('about'), 'left')); await p.waitForTimeout(900);
  const pt = await ev(() => { const r = canvas.getBoundingClientRect(); return { x: r.left + (185 - state.cam.x) * state.scale, y: r.top + (52 - state.cam.y) * state.scale }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(200); ok('</> sign in About toggles dev', await ev(() => eggs.dev)); await ev(() => toggleDev());
  // awesome
  await p.keyboard.type('awesome'); await p.waitForTimeout(1800); ok('typing awesome', await ev(() => eggs.found.has('awesome')));
  // goon in skills
  await ev(() => travel(RI('skills'), 'left')); await p.waitForTimeout(900);
  await ev(() => { state.px = goon.x - 20; state.py = goon.y; goon.wait = 99; }); await p.waitForTimeout(200);
  await p.keyboard.press('e'); await p.waitForTimeout(300); ok('goon body swap (skills)', await ev(() => state.swapped && eggs.found.has('swap')));
  await p.keyboard.press('e'); await p.waitForTimeout(200);
  // switch via cassette
  await ev(() => travel(RI('arcade'), 'left')); await p.waitForTimeout(900);
  const pz = await ev(() => DATA.projects.findIndex(x => /Pizza/.test(x.title)));
  await ev(`pickCassette('cas-p${pz}')`); await idle(); await p.waitForTimeout(1300);
  await p.click('[data-demo="switch"]'); await p.waitForTimeout(800); ok('Switch build from cassette', await ev(() => sw.on && eggs.found.has('switch')));
  await p.click('#swExit').catch(() => {}); await ev(() => stopSwitch());
  // farm from cassette
  await ev(() => pickCassette('cas-p1')); await idle(); await p.waitForTimeout(1300);
  const hasFarm = await p.$('[data-demo="farm"]'); if (hasFarm) { await hasFarm.click(); await p.waitForTimeout(400); ok('farm demo', await ev(() => farm.on)); await ev(() => stopFarm()); } else ok('farm demo button', false);
  // spike monitor + netsync from Sorry! World
  await ev(() => pickCassette('cas-p0')); await idle(); await p.waitForTimeout(1300);
  await p.click('[data-demo="netsync"]'); await p.waitForTimeout(500); ok('network demo opens', await ev(() => !!document.querySelector('#netCv')));
  await p.click('[data-proj-back]'); await p.waitForTimeout(300); ok('back to Sorry! World cassette', await ev(() => $("panelTitle").textContent === 'Sorry! World'));
  await p.keyboard.press('Escape');
  // leaving the arcade stops world demos; ghost records rooms
  await ev(() => runDemo('switch')); await ev(() => travel(RI('skills'), 'right')); await p.waitForTimeout(900);
  ok('leaving the room stops the Switch build', await ev(() => !sw.on));
  ok('ghost path records room', await ev(() => run.path.some(pt => pt[3] === RI('arcade')) && run.path.some(pt => pt[3] === 0)));
  ok('secrets count', await ev(() => eggs.found.size), String(await ev(() => eggs.found.size)));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
