const { chromium, devices } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 }, acceptDownloads: true }], ['phone', { ...devices['Pixel 7 landscape'], acceptDownloads: true }]]) {
    const c = await b.newContext(opt); await c.route(/linkedin\.com/, r => r.fulfill({ status: 200, contentType: 'text/html', body: 'ok' })); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8847/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
    await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; enterRoom(RI('about'), 'left'); cineStop(); state.px = 160; state.py = 590; }); await p.waitForTimeout(500);
    const camBefore = await ev(() => JSON.stringify([state.cam.x, state.cam.y, state.scale]));
    if (tag === 'desktop') await p.keyboard.press('p'); else await p.tap('#photoBtn');
    await p.waitForTimeout(600);
    ok('photo panel opens with a postcard', await ev(() => $("panelTitle").textContent === 'Your postcard' && $("postcardImg").src.startsWith('data:image/png') && $("postcardImg").naturalWidth === 1200));
    const camAfter = await ev(() => JSON.stringify([state.cam.x, state.cam.y, state.scale])); if (camAfter !== camBefore) console.log('DBG', camBefore, camAfter);
    ok('the game view is untouched afterwards', camAfter === camBefore && await ev(() => canvas.id === 'game'));
    ok('"Say cheese" achievement', await ev(() => achState.has('photo')));
    const src1 = await ev(() => $("postcardImg").src.length); await p.click('#pcTheme'); await p.waitForTimeout(300);
    ok('frame colour switch redraws it', await ev(() => $("pcTheme").textContent.includes('Sunset')) && (await ev(() => $("postcardImg").src.length)) !== src1);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('#pcDownload')]);
    ok('download gives a PNG', dl && dl.suggestedFilename() === 'ritik-studio-postcard.png', dl ? dl.suggestedFilename() : 'none');
    if (dl) await dl.saveAs(`postcard-${tag}.png`);
    const [pop] = await Promise.all([c.waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('#pcLinkedIn')]);
    ok('LinkedIn share opens with the site link', pop && /linkedin\.com\/sharing\/share-offsite\/\?url=https%3A%2F%2Fritzy1999\.github\.io/.test(pop.url()), pop ? pop.url().slice(0, 90) : 'none');
    if (pop) await pop.close();
    await p.screenshot({ path: `photo-${tag}-panel.png` });
    ok('no sideways scroll in the panel', await ev(() => $("panel").scrollWidth <= $("panel").clientWidth + 1));
    await c.close();
  }
  // phone portrait top bar still fits with the camera button
  const q = await (await b.newContext(devices['iPhone 13'])).newPage();
  await q.goto('http://localhost:8847/'); await q.evaluate(() => localStorage.setItem('rks-secrets-v1', '["dev"]')); await q.reload(); await q.waitForTimeout(400);
  await q.click('#backToGame'); await q.waitForTimeout(300); if (await q.evaluate(() => !$('rotateWrap').hidden)) await q.click('#rotatePlay');
  const r = await q.evaluate(() => { const n = $("namecard").getBoundingClientRect(), t = [...$("topright").firstElementChild.children].filter(e => !e.hidden).map(e => e.getBoundingClientRect()).filter(r => r.width > 0); return { gap: Math.round(Math.min(...t.map(x => x.left)) - n.right), right: Math.round(Math.max(...t.map(x => x.right))), vw: innerWidth }; });
  console.log((r.gap >= 0 && r.right <= r.vw ? 'PASS ' : 'FAIL ') + '[portrait] top bar fits with camera + dev buttons · ' + JSON.stringify(r));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
