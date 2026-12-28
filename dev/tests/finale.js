const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8843; const ok = (n, v) => console.log((v ? 'PASS ' : 'FAIL ') + n);
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400);
    const ev = (f, a) => p.evaluate(f, a);
    await ev(() => start()); await p.waitForTimeout(600);
    ok(tag + ' results button hidden before finishing', await ev(() => $('finaleBtn').hidden));
    await ev(() => { run.t0 = performance.now() - 95000; celebrate(); }); await p.waitForTimeout(1500);
    ok(tag + ' finale opens with leaderboard form', await ev(() => !$('panelWrap').hidden && !!$('panel').querySelector('[data-lbform]')));
    await ev(() => closePanel()); await p.waitForTimeout(300);
    ok(tag + ' results button visible after closing', await ev(() => !$('finaleBtn').hidden));
    await ev(() => $('finaleBtn').click()); await p.waitForTimeout(600);
    ok(tag + ' reopened from objectives: postcard, leaderboard, like, private note', await ev(() => { const P = $('panel'); return !$('panelWrap').hidden && !!P.querySelector('[data-lbform]') && !!P.querySelector('[data-like]') && !!P.querySelector('[data-vnform]') && /Your visit/.test(P.textContent); }));
    await ev(() => closePanel()); await ev(() => { LS.set('rks-run-posted', String(Math.round(JSON.parse(LS.get('rks-finale-v1')).t))); });
    await ev(() => openMailbox()); await p.waitForTimeout(400);
    ok(tag + ' mailbox has the results link', await ev(() => !!$('panel').querySelector('[data-finale]')));
    await ev(() => $('panel').querySelector('[data-finale]').click()); await p.waitForTimeout(600);
    ok(tag + ' already-posted time shows the board without the form', await ev(() => !$('panel').querySelector('[data-lbform]') && !!$('panel').querySelector('[data-leaders]')));
    await ev(() => closePanel()); await p.reload(); await p.waitForTimeout(400); await ev(() => start()); await p.waitForTimeout(500);
    ok(tag + ' still reachable after reload', await ev(() => !$('finaleBtn').hidden));
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
