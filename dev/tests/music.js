const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', devices['Pixel 7 landscape']]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8885/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
    await ev(() => { ftueSkip(false); say(''); }); await p.mouse.click(400, 300); await p.waitForTimeout(300);
    ok('music running in the game', await ev(() => audio.ctx?.state === 'running'));
    await p.click('#classicBtn'); await p.waitForTimeout(300);
    // interact with the classic page the way a visitor does: taps, clicks, scrolling, keys
    await p.mouse.click(200, 400); await p.mouse.wheel(0, 600); await p.waitForTimeout(200); await p.mouse.click(300, 300); await p.keyboard.press('ArrowDown');
    await p.click('.classic-nav a >> nth=2'); await p.waitForTimeout(500);
    ok('stays silent while using the classic page', await ev(() => audio.ctx?.state !== 'running'), await ev(() => audio.ctx?.state));
    await p.click('#backToGame'); await p.waitForTimeout(400);
    ok('back in the game the music resumes', await ev(() => audio.ctx?.state === 'running'));
    // via the player card's classic button too
    await p.click('#namecard'); await p.waitForTimeout(300); if (await p.isVisible('#pcClassic')) await p.click('#pcClassic'); else { await p.evaluate(() => closePanel()); await p.click('#classicBtn'); } // short screens hide the card's button; the top bar has Classic await p.waitForTimeout(300); await p.mouse.click(200, 300); await p.waitForTimeout(300);
    ok('silent after the player card route too', await ev(() => audio.ctx?.state !== 'running'));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
