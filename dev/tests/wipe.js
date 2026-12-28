const { chromium } = require('playwright');
const PORT = process.argv[2] || 8870; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; state.visited.add('desk'); });
  for (const [from, to, side] of [[1, 2, 'left'], [2, 1, 'right']]) {
    // sample how much of the screen the cover hides, every frame, from the start of the wipe until well after
    const tr = await ev(([from, to, side]) => new Promise(res => { enterRoom(from, null, true); const f = $('fade'), out = []; const t0 = performance.now(); travel(to, side);
      (function g() { const r = f.getBoundingClientRect(), cs = getComputedStyle(f), vis = Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) / innerWidth * +cs.opacity; out.push([Math.round(performance.now() - t0), +vis.toFixed(2), state.room]);
        if (performance.now() - t0 < 1400) requestAnimationFrame(g); else res(out); })(); }), [from, to, side]);
    const arrived = tr.findIndex(x => x[2] === to), after = tr.slice(arrived);
    // once the cover starts leaving, it must only ever shrink, never come back
    let back = 0; for (let i = 1; i < after.length; i++) if (after[i][1] > after[i - 1][1] + 0.02) back = Math.max(back, after[i][1] - after[i - 1][1]);
    ok(`room ${from}→${to}: the cover never comes back after it leaves`, back === 0, JSON.stringify(after.slice(0, 14).map(x => [x[0], x[1]])));
    ok(`room ${from}→${to}: fully gone at the end`, after[after.length - 1][1] === 0);
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
