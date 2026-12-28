const { chromium } = require('playwright');
const PORT = process.argv[2] || 8848; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const db = { visits: 0, likes: 0 }, calls = [];
  await p.route(/supabase\.co/, async r => { const u = r.request().url(), m = r.request().method(); calls.push(m + ' ' + u.replace(/^.*rest\/v1\//, ''));
    if (u.includes('rpc/bump')) { const k = JSON.parse(r.request().postData()).counter; db[k]++; return r.fulfill({ status: 200, contentType: 'application/json', body: String(db[k]) }); }
    if (u.includes('counters')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ key: 'visits', value: db.visits }, { key: 'likes', value: db.likes }]) });
    return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); });
  await p.addInitScript(() => { window.__allowDb = true; try { localStorage.setItem('rks-ftue-v1', 'done'); if (!sessionStorage.getItem('seeded')) { localStorage.setItem('rks-visitor-no', '3'); localStorage.setItem('rks-liked', '1'); sessionStorage.setItem('seeded', '1'); } } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => start()); await p.waitForTimeout(1500);
  const vis = await ev(() => document.querySelector('[data-visits]').textContent);
  ok('after a DB reset the visit is counted again', db.visits === 1 && /#1 of 1/.test(vis), vis);
  ok('like is available again after a reset', await ev(() => LS.get('rks-liked') !== '1'));
  await ev(() => document.querySelector('#objectives [data-like]').click()); await p.waitForTimeout(800);
  const lk = await ev(() => document.querySelector('#objectives [data-like]').textContent.trim());
  ok('clicking like sends one like', db.likes === 1 && /1 like/.test(lk), lk);
  await ev(() => document.querySelector('#objectives [data-like]').click()); await p.waitForTimeout(500);
  ok('a second click does not double-count', db.likes === 1);
  await ev(() => { $('objectives').classList.remove('obj-collapsed'); $('objectives').dataset.collapsed = 'false'; }); await p.waitForTimeout(300);
  const st = await ev(() => { const b = [...document.querySelectorAll('[data-like]')].find(x => x.getBoundingClientRect().height > 0), r = b.getBoundingClientRect(), cs = getComputedStyle(b.querySelector('.like-n')); return { h: r.height, w: r.width, color: cs.color, ws: getComputedStyle(b).whiteSpace }; });
  ok('like button is one line with dark text when liked', st.h > 0 && st.h < 34 && st.color === 'rgb(7, 8, 26)', JSON.stringify(st));
  await p.reload(); await p.waitForTimeout(400); await ev(() => start()); await p.waitForTimeout(1200);
  ok('a normal return visit is not counted twice', db.visits === 1, JSON.stringify(db));
  await p.locator('#objectives').screenshot({ path: 'likebtn.png' }).catch(() => {});
  console.log('calls', calls.filter(x => /bump/.test(x)).join(' | ')); console.log('errors', JSON.stringify(errs)); await b.close();
})();
