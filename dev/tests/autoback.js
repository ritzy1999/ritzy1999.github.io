const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', devices['Pixel 7 landscape']]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8834/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
    // autopilot from the classic page
    await p.click('#autoTourBtn'); await p.waitForTimeout(600);
    ok('autopilot starts from the classic page', await ev(() => auto.on && !$("autoCap").hidden && state.started), await ev(() => $("autoText").textContent.slice(0, 50)));
    const rooms = new Set(); const t0 = Date.now();
    while (Date.now() - t0 < 90000 && await ev(() => auto.on)) { rooms.add(await ev(() => ROOMS[state.room].id)); await p.waitForTimeout(400); }
    const secs = Math.round((Date.now() - t0) / 1000);
    ok('it visits every room by itself', ['lobby', 'about', 'hall', 'skills', 'arcade'].every(r => rooms.has(r)), [...rooms].join(' → '));
    ok('about a minute long', secs >= 40 && secs <= 85, `${secs}s`);
    ok('it ends at the mailbox with contact details', await ev(() => !$("panelWrap").hidden && $("panelTitle").textContent === 'Say hello'), await ev(() => $("panelTitle").textContent));
    await p.screenshot({ path: `auto-${tag}-end.png` });
    await ev(() => closePanel());
    // the in-game button + taking over with a key
    await ev(() => { $("objectives").classList.remove("obj-collapsed"); $("objectives").dataset.collapsed = "false"; }); await p.waitForTimeout(100);
    await p.click('#autoObjBtn'); await p.waitForTimeout(1500);
    ok('in-game button starts it', await ev(() => auto.on));
    await p.screenshot({ path: `auto-${tag}-run.png` });
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200);
    ok('a movement key hands control back', await ev(() => !auto.on && $("autoCap").hidden));
    // back room
    await ev(() => { $("objectives").dataset.collapsed = "true"; say(''); openBackroom(); }); await p.waitForTimeout(1200);
    ok('back room: bug wall, terminal, prototypes', await ev(() => document.querySelectorAll('.bug-note').length === BUGS.length && $("devTerm").textContent.includes('lines, one file') && $("panelBody").textContent.includes("Mom's Errand")));
    await p.click('.bug-note >> nth=0'); await p.waitForTimeout(450);
    ok('tapping a bug note flips it to the fix', await ev(() => document.querySelector('.bug-note').classList.contains('flip') && $("bugCount").textContent.startsWith('1/')));
    ok('no sideways scroll', await ev(() => $("panel").scrollWidth <= $("panel").clientWidth + 1));
    await p.screenshot({ path: `back-${tag}.png` });
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
