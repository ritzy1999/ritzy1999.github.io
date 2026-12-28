const { chromium } = require('playwright');
const PORT = process.argv[2] || 8887; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  const sent = [];
  await p.route(/supabase\.co/, r => { const u = r.request().url(); if (u.includes('/events')) { const d = JSON.parse(r.request().postData()); sent.push(d); return r.fulfill({ status: 201, body: '' }); }
    if (u.includes('rpc/bump')) return r.fulfill({ status: 200, contentType: 'application/json', body: '1' }); return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); });
  await p.addInitScript(() => { window.__allowDb = true; try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(800); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(600);
  await ev(() => { enterRoom(RI('about'), 'left'); enterRoom(RI('about'), 'left'); openPlayerCard(); closePanel(); }); await p.waitForTimeout(4600);
  const evs = sent.map(d => d.event);
  ok('logs the landing, device, start and view', ['landing', 'device:desktop', 'start'].every(e => evs.includes(e)) && evs.some(e => e.startsWith('view:')), evs.join(','));
  ok('logs rooms reached and actions', evs.includes('room:about') && evs.includes('player_card'));
  ok('each step is logged once per visit', evs.filter(e => e === 'room:about').length === 1);
  ok('only a random visit id and the event are sent', sent.every(d => Object.keys(d).sort().join() === 'event,session' && /^[a-z0-9]{8,40}$/.test(d.session)) && new Set(sent.map(d => d.session)).size === 1);
  // the stats page renders totals
  const s = await c.newPage(); s.on('pageerror', e => errs.push('stats: ' + e.message));
  await s.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ event: 'landing', visits: 40 }, { event: 'start', visits: 25 }, { event: 'room:about', visits: 20 }, { event: 'tour_done', visits: 8 }, { event: 'device:phone', visits: 15 }, { event: 'view:3d', visits: 12 }]) }));
  await s.goto(`http://localhost:${PORT}/stats.html`); await s.waitForTimeout(800);
  const t = await s.evaluate(() => document.body.innerText);
  ok('stats page shows the totals and finish rate', /40\s*Visits/.test(t) && /25\s*Played/.test(t) && /32%/.test(t), t.slice(0, 200).replace(/\n/g, ' | '));
  await s.screenshot({ path: 'stats.png', fullPage: true });
  await s.setViewportSize({ width: 390, height: 800 }); await s.waitForTimeout(200); ok('stats page has no sideways scroll on phones', await s.evaluate(() => document.documentElement.scrollWidth <= 391));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
