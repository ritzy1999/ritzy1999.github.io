const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 }, acceptDownloads: true }], ['phone', { ...devices['Pixel 7 landscape'], acceptDownloads: true }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8852/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
    await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; enterRoom(ARCADE, 'left'); });
    // finish the tour
    await ev(() => { OBJECTIVES.forEach(o => o.lm.forEach(id => state.visited.add(id))); renderObjectives(); ALL_LM.find(l => l.id === 'mail').open(); });
    await p.waitForTimeout(300); await ev(() => closePanel()); for (let i = 0; i < 30 && await ev(() => $("panelWrap").hidden); i++) await p.waitForTimeout(150); await p.waitForTimeout(300);
    ok('tour complete: the postcard appears on its own', await ev(() => $("panelTitle").textContent === 'Thanks for exploring!' && $("postcardImg")?.naturalWidth === 1200), await ev(() => $("panelTitle").textContent));
    ok('...with share buttons', await ev(() => !!$("pcDownload") && !!$("pcLinkedIn") && !!$("pcTheme")));
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('#pcDownload')]);
    ok('...and its download works', dl && dl.suggestedFilename() === 'ritik-studio-postcard.png');
    await p.screenshot({ path: `done-${tag}.png` });
    await ev(() => closePanel()); await p.waitForTimeout(300);
    // find all secrets
    await ev(() => { ["dev", "swap", "awesome", "backroom", "switch", "ghost"].forEach(id => eggs.found.add(id)); checkAllSecrets(); });
    for (let i = 0; i < 30 && await ev(() => $("panelTitle").textContent !== 'Secret hunter' || $("panelWrap").hidden); i++) await p.waitForTimeout(150);
    ok('secret hunter: the postcard appears on its own', await ev(() => $("panelTitle").textContent === 'Secret hunter' && $("postcardImg")?.naturalWidth === 1200));
    ok('...titled SECRET HUNTER', await ev(() => photo.kicker.startsWith('SECRET HUNTER')));
    await p.screenshot({ path: `secret-${tag}.png` });
    const src = await ev(() => $("postcardImg").src); require('fs').writeFileSync(`secret-postcard-${tag}.png`, Buffer.from(src.split(',')[1], 'base64'));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
