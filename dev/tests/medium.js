const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', devices['iPhone 13 landscape']]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8826/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(300);
    ok('boot intro shows', await ev(() => !$('boot').hidden)); await p.waitForTimeout(2600); ok('boot intro ends on its own', await ev(() => $('boot').hidden));
    await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; });
    // skill tree
    await ev(() => { enterRoom(RI('skills'), 'left'); ALL_LM.find(l => l.id === 'shrine').open(); }); await p.waitForTimeout(300);
    ok('skill tree has 5 branches, 20 skills', await ev(() => document.querySelectorAll('.branch').length === 5 && document.querySelectorAll('.tnode').length === 20));
    await p.click('[data-skill="3-1"]'); await p.waitForTimeout(150);
    ok('tapping a skill lights it and shows where I used it', await ev(() => document.querySelector('[data-skill="3-1"]').classList.contains('lit') && $("treeDetail").textContent.includes('9.8 s') && $("treeCount").textContent.startsWith('1/20')));
    ok('panel has no sideways scroll', await ev(() => $("panel").scrollWidth <= $("panel").clientWidth + 1));
    await p.screenshot({ path: `med-${tag}-tree.png` }); await ev(() => closePanel());
    // card race
    await ev(() => { enterRoom(ARCADE, 'left'); say(''); }); await ev(() => pickCassette('cas-p0'));
    for (let i = 0; i < 60 && await ev(() => $("panelWrap").hidden); i++) await p.waitForTimeout(100);
    ok('machine shows the cassette art', await ev(() => !!casArt(CASSETTES[0])));
    await p.click('[data-demo="cardrace"]'); await p.waitForTimeout(300);
    let rounds = 0; while (rounds < 40 && !(await ev(() => $("crDraw").textContent === 'Play again'))) { await p.click('#crDraw'); await p.waitForTimeout(720); rounds++; }
    ok('card race plays to a finish', await ev(() => $("crDraw").textContent === 'Play again'), `${rounds} draws · ${await ev(() => $("crLog").textContent.slice(-50))}`);
    await p.screenshot({ path: `med-${tag}-cardrace.png` });
    await p.click('[data-proj-back]'); await p.waitForTimeout(200); ok('back to the cassette', await ev(() => $("panelTitle").textContent === 'Sorry! World'));
    await ev(() => closePanel());
    // pizza rush: serve all three correctly
    const pz = await ev(() => DATA.projects.findIndex(x => /Pizza/.test(x.title))); await ev(`pickCassette('cas-p${pz}')`);
    for (let i = 0; i < 60 && await ev(() => $("panelWrap").hidden); i++) await p.waitForTimeout(100);
    await p.click('[data-demo="pizzarush"]'); await p.waitForTimeout(300);
    await p.click('#pzGo');
    for (let o = 0; o < 3; o++) { await p.waitForTimeout(150); const need = await ev(() => [...document.querySelectorAll('#pzOrder b')].map(b => b.textContent)); for (const n of need) await p.click(`[data-top="${n}"]`); await p.click('#pzGo'); await p.waitForTimeout(800); }
    ok('rush order: 3/3 served', await ev(() => $("pzOrder").textContent.includes('3/3 served')), await ev(() => $("pzOrder").textContent));
    await p.screenshot({ path: `med-${tag}-pizza.png` });
    await ev(() => closePanel()); ok('closing stops the order timer', await ev(() => mini.name === null));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
