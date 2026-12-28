const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'PASS ' : 'FAIL ') + n); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8819/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await p.click('#backToGame'); await p.waitForTimeout(400); await ev(() => { ftueSkip(false); say(''); });
  ok('hidden before the secret is found', await ev(() => $("devBtn").hidden));
  for (const k of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) await p.keyboard.press(k);
  await p.waitForTimeout(200);
  ok('Konami in the lobby: dev on + button shown', await ev(() => eggs.dev && !$("devBtn").hidden && $("devBtn").getAttribute('aria-pressed') === 'true'));
  for (const r of [3, 4]) {
    await p.evaluate(r => enterRoom(r, 'left'), r); await p.waitForTimeout(200);
    await p.click('#devBtn'); await p.waitForTimeout(150); const off = await ev(() => !eggs.dev);
    await p.click('#devBtn'); await p.waitForTimeout(150); const on = await ev(() => eggs.dev);
    ok(`toggles in room ${r + 1}`, off && on);
  }
  await p.keyboard.press('e'); ok('E still works after clicking it (focus back on the game)', await ev(() => document.activeElement === canvas));
  await p.reload(); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(300);
  ok('remembered after reload', await ev(() => !$("devBtn").hidden && !eggs.dev));
  await c.close();
  for (const dn of ['iPhone 13 landscape', 'iPhone SE landscape', 'iPhone 13']) {
    const c2 = await b.newContext(devices[dn]); const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
    await q.goto('http://localhost:8819/'); await q.evaluate(() => localStorage.setItem('rks-secrets-v1', '["dev"]')); await q.reload(); await q.waitForTimeout(400);
    await q.click('#backToGame'); await q.waitForTimeout(300); if (await q.evaluate(() => !$('rotateWrap').hidden)) await q.click('#rotatePlay');
    const r = await q.evaluate(() => { const n = $("namecard").getBoundingClientRect(), t = [...$("topright").firstElementChild.children].filter(e => !e.hidden).map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
      const left = Math.min(...t.map(x => x.left)), right = Math.max(...t.map(x => x.right));
      return { shown: !$("devBtn").hidden, gap: Math.round(left - n.right), offscreen: right > innerWidth + 1, rows: new Set(t.map(x => Math.round(x.top))).size }; });
    console.log(dn.padEnd(20), JSON.stringify(r), r.gap < 0 || r.offscreen ? 'OVERLAP' : 'ok');
    await q.screenshot({ path: `devbtn-${dn.replace(/\W+/g, '_')}.png` }); await c2.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
