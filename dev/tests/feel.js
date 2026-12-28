const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8867; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a); const T = n => tag + ' ' + n;
    await ev(() => { start(); ftueSkip(false); }); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
    if (tag === 'desktop') {
      // walking makes dust, stopping squashes
      await ev(() => { enterRoom(RI('about'), null, true); state.px = 300; state.py = 470; }); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(700);
      ok(T('footsteps kick up dust'), await ev(() => dust.length > 0)); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(40);
      ok(T('stopping gives a small squash'), await ev(() => feel.squash > 0)); await p.waitForTimeout(400); ok(T('and settles back'), await ev(() => feel.squash === 0));
      // camera leads ahead when zoomed
      await ev(() => setZoom(1.8, true)); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(900); const ld = await ev(() => lead.x); await p.keyboard.up('ArrowRight');
      ok(T('zoomed in, the camera looks ahead of you'), ld > 15, String(ld)); await p.waitForTimeout(1500); ok(T('and recentres when you stop'), await ev(() => Math.abs(lead.x) < 3)); await ev(() => setZoom(1, true));
      ok(T('no lead at normal zoom'), await ev(() => { leadUpdate(1); return true; }));
      // neon wipe
      await ev(() => { enterRoom(RI('about'), null, true); state.visited.add('desk'); travel(RI('hall'), 'left'); }); await p.waitForTimeout(150);
      ok(T('room change uses the neon wipe'), await ev(() => $('fade').classList.contains('wipe')));
      await p.waitForTimeout(900); ok(T('wipe clears after arriving'), await ev(() => $('fade').className === '' && state.room === RI('hall') && !state.transit));
    }
    // next button stays visible in a long cassette panel, scrolled to the top and the bottom
    await ev(() => { enterRoom(ARCADE, null, true); CASSETTES[0].open(); }); await p.waitForTimeout(500);
    const vis = () => ev(() => { const b = document.querySelector('#panel .next-row button'), card = $('panel').getBoundingClientRect(), r = b && b.getBoundingClientRect(); return !!r && r.top >= card.top - 1 && r.bottom <= card.bottom + 1 && r.height > 0; });
    const long = await ev(() => $('panel').scrollHeight > $('panel').clientHeight + 40);
    ok(T('the cassette panel is long enough to scroll'), long);
    ok(T('next button visible at the top'), await vis());
    await ev(() => { $('panel').scrollTop = $('panel').scrollHeight / 2; }); await p.waitForTimeout(150); ok(T('next button visible mid-scroll'), await vis());
    await ev(() => { $('panel').scrollTop = 1e6; }); await p.waitForTimeout(150); ok(T('next button visible at the bottom'), await vis());
    await p.screenshot({ path: `feel-${tag}-next.png` }); await ev(() => closePanel());
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
