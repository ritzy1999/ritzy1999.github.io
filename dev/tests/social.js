const { chromium, devices } = require('playwright');
// A simulated Supabase: the same REST shapes and the same rules as setup.sql (unapproved notes hidden, private notes unreadable)
function mockDb(ctx, store) {
  return ctx.route(/pwxyrfukbmuznjmbasqy\.supabase\.co/, async route => {
    const req = route.request(), u = new URL(req.url()), path = u.pathname.replace('/rest/v1/', ''), m = req.method();
    store.calls.push(`${m} ${path}`);
    const json = (status, body) => route.fulfill({ status, contentType: 'application/json', body: body === undefined ? '' : JSON.stringify(body) });
    if (path === 'counters' && m === 'GET') return json(200, Object.entries(store.counters).map(([key, value]) => ({ key, value })));
    if (path === 'rpc/bump') { const c = JSON.parse(req.postData()).counter; store.counters[c]++; return json(200, store.counters[c]); }
    if (path === 'guestbook' && m === 'GET') return json(200, store.notes.filter(n => n.approved).map(({ name, message, color }) => ({ name, message, color })));
    if (path === 'guestbook' && m === 'POST') { store.notes.push({ ...JSON.parse(req.postData()), approved: false }); return json(201); }
    if (path === 'runs' && m === 'GET') return json(200, [...store.runs].sort((a, b) => a.time_ms - b.time_ms).slice(0, 5));
    if (path === 'runs' && m === 'POST') { const r = JSON.parse(req.postData()); if (r.time_ms < 25000) return json(400, { message: 'check violation' }); store.runs.push(r); return json(201); }
    if (path === 'visitor_notes' && m === 'POST') { store.private.push(JSON.parse(req.postData())); return json(201); }
    return json(404, { message: 'not found' });
  });
}
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', devices['Pixel 7 landscape']]]) {
    const store = { counters: { visits: 2313, likes: 127 }, notes: [{ name: 'Asha', message: 'Loved the cassette arcade!', color: 1, approved: true }], runs: [{ initials: 'RKS', time_ms: 58000 }], private: [], calls: [] };
    const c = await b.newContext(opt); await c.addInitScript(() => { window.__allowDb = true; }); await mockDb(c, store);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text()));
    const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + `[${tag}] ` + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
    await p.goto('http://localhost:8866/'); await p.waitForTimeout(800);
    ok('classic page shows likes and visitors', await ev(() => document.querySelector('#classic [data-like]').textContent.includes('127 likes') && document.querySelector('#classic [data-visits]').textContent.includes('2,313')));
    ok('classic guestbook shows approved notes only', await ev(() => document.querySelector('#cl-guestbook [data-notes]').textContent.includes('Loved the cassette arcade')));
    await p.click('#backToGame'); await p.waitForTimeout(2800);
    ok('first visit is counted once', store.counters.visits === 2314 && await ev(() => localStorage.getItem('rks-visitor-no') === '2314'), String(store.counters.visits));
    await ev(() => { ftueSkip(false); say(''); achQueue.length = 0; $('achToast').hidden = true; });
    // like (twice: only one counts)
    await ev(() => { $("objectives").classList.remove("obj-collapsed"); $("objectives").dataset.collapsed = "false"; }); await p.waitForTimeout(100);
    await p.click('#objectives [data-like]'); await p.waitForTimeout(300); await p.click('#objectives [data-like]'); await p.waitForTimeout(300);
    ok('like counts once per visitor', store.counters.likes === 128 && await ev(() => document.querySelector('#objectives [data-like]').classList.contains('liked')), String(store.counters.likes));
    // guestbook board in the lobby
    await ev(() => { $("objectives").dataset.collapsed = "true"; openLandmark(landmarks.find(l => l.id === 'guestbook')); }); await p.waitForTimeout(500);
    ok('guestbook opens with notes + leaderboard', await ev(() => $("panelTitle").textContent === 'The studio wall' && $("panelBody").textContent.includes('Asha') && $("panelBody").textContent.includes('RKS')));
    await p.fill('#panel [data-gbform] [name=name]', 'Test Visitor'); await p.fill('#panel [data-gbform] [name=message]', 'Great portfolio, the dog is adorable'); await p.click('#panel [data-gbform] [type=submit]'); await p.waitForTimeout(400);
    ok('signing the guestbook: stored unapproved, not shown', store.notes.length === 2 && store.notes[1].approved === false && await ev(() => $("panelBody").querySelector('.gb-status').textContent.includes('approves')));
    ok('no double posting (button locks after a post)', await ev(() => document.querySelector('#panel [data-gbform] [type=submit]').disabled));
    await ev(() => closePanel()); await ev(() => openGuestbook()); await p.waitForTimeout(300);
    await p.fill('#panel [data-gbform] [name=name]', 'Spammer'); await p.fill('#panel [data-gbform] [name=message]', 'again'); await p.click('#panel [data-gbform] [type=submit]'); await p.waitForTimeout(300);
    ok('one note a minute', store.notes.length === 2 && await ev(() => document.querySelector('#panel .gb-status').textContent.includes('minute')));
    await p.screenshot({ path: `social-${tag}-guestbook.png` });
    await ev(() => closePanel());
    // finish the tour: leaderboard + private note
    await ev(() => { run.t0 = performance.now() - 61000; enterRoom(ARCADE, 'left'); OBJECTIVES.forEach(o => o.lm.forEach(id => state.visited.add(id))); renderObjectives(); ALL_LM.find(l => l.id === 'mail').open(); }); await p.waitForTimeout(300); await ev(() => closePanel()); for (let i = 0; i < 40 && !(await ev(() => !!document.querySelector('#panel [data-lbform]') && (document.querySelector('#panel [data-leaders]')?.textContent || '').includes('RKS'))); i++) await p.waitForTimeout(150);
    ok('completion offers the leaderboard', await ev(() => !!document.querySelector('#panel [data-lbform]') && document.querySelector('#panel [data-leaders]').textContent.includes('RKS')));
    await p.fill('#panel [data-lbform] [name=initials]', 'qa'); await p.click('#panel [data-lbform] [type=submit]'); await p.waitForTimeout(500);
    ok('time goes on the board (initials uppercased)', store.runs.some(r => r.initials === 'QA' && r.time_ms >= 60000) && await ev(() => document.querySelector('#panel [data-leaders] li.me') !== null));
    await p.fill('#panel [data-vnform] [name=name]', 'Recruiter R'); await p.fill('#panel [data-vnform] [name=contact]', 'r@example.com'); await p.click('#panel [data-vnform] [type=submit]'); await p.waitForTimeout(400);
    ok('private visitor note is sent (never read back)', store.private.length === 1 && store.private[0].contact === 'r@example.com' && !store.calls.some(c => c.startsWith('GET visitor_notes')));
    await p.screenshot({ path: `social-${tag}-done.png` });
    ok('no sideways scroll', await ev(() => $("panel").scrollWidth <= $("panel").clientWidth + 1));
    await c.close();
  }
  // safety: automation without the opt-in never calls the real database
  const c2 = await b.newContext({ viewport: { width: 1280, height: 800 } }); let hits = 0; await c2.route(/supabase\.co/, r => { hits++; r.abort(); });
  const q = await c2.newPage(); await q.goto('http://localhost:8866/'); await q.waitForTimeout(500); await q.click('#backToGame'); await q.waitForTimeout(2800);
  console.log((hits === 0 ? 'PASS ' : 'FAIL ') + 'tests never touch the real database · ' + hits + ' requests');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
