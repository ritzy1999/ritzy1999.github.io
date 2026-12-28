const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const dn of ['iPhone 13 landscape', 'iPhone SE landscape', 'Pixel 7 landscape', 'Galaxy S9+ landscape']) {
    const c = await b.newContext(devices[dn]); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8883/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(400);
    if (await p.evaluate(() => !$('rotateWrap').hidden)) await p.click('#rotatePlay');
    await p.evaluate(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; openPlayerCard(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const c = $("panel"), b = c.getBoundingClientRect(), last = document.querySelector('.pc-actions').getBoundingClientRect();
      return { zoom: c.style.zoom || '1', vw: innerWidth, vh: innerHeight, card: [Math.round(b.top), Math.round(b.bottom)], scrolls: c.scrollHeight > c.clientHeight + 1, actionsBottom: Math.round(last.bottom) }; });
    console.log(dn.padEnd(22), JSON.stringify(r), r.scrolls || r.actionsBottom > r.vh ? 'DOES NOT FIT' : 'fits');
    await p.screenshot({ path: `pcfit-${dn.replace(/\W+/g, '_')}.png` }); await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
