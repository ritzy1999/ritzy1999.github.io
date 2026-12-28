const { chromium } = require('playwright');
const PORT = process.argv[2] || 8892; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
  // the turning angle of each face, every frame, through a flip
  const sample = ms => ev(ms => new Promise(res => { const out = []; const t0 = performance.now(); const ang = el => { const m = new DOMMatrix(getComputedStyle(el).transform); return Math.round(Math.atan2(-m.m13, m.m11) * 180 / Math.PI); };
    (function f() { out.push([ang($('pcard')), ang(document.querySelector('.pc-back'))]); if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(out); })(); }), ms);
  const jumps = a => { let mx = 0; for (let i = 1; i < a.length; i++) for (const k of [0, 1]) { let d = Math.abs(a[i][k] - a[i - 1][k]); d = Math.min(d, 360 - d); mx = Math.max(mx, d); } return mx; };
  for (const when of ['after the intro', 'during the intro']) {
    await ev(() => openPlayerCard()); await p.waitForTimeout(when === 'after the intro' ? 1300 : 250);
    const sp = sample(900); await p.waitForTimeout(20); await ev(() => $('pcFlipBtn').click()); const s1 = await sp;
    ok(`first flip ${when} turns smoothly (no snap)`, jumps(s1) < 45, `max step ${jumps(s1)}° · ` + JSON.stringify(s1.filter((_, i) => i % 6 === 0)));
    ok(`and ends on the back`, await ev(() => $('pcFlip').classList.contains('flipped')) && Math.abs(Math.abs(s1[s1.length - 1][0]) - 180) < 3);
    const sp2 = sample(900); await p.waitForTimeout(20); await ev(() => $('pcFlipBtn').click()); const s2 = await sp2;
    ok(`flipping back ${when} turns smoothly`, jumps(s2) < 45, `max step ${jumps(s2)}°`);
    await ev(() => closePanel()); await p.waitForTimeout(300);
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
