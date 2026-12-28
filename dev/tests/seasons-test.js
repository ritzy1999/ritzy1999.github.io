const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8904; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13 landscape'] }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a); const T = n => `${tag}: ${n}`;
    await ev(() => { start(); ftueSkip(false); }); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); achQueue.length = 0; $('achToast').hidden = true; });
    const go = (r, x, y) => ev(([r, x, y]) => { closePanel(); enterRoom(RI(r), null, true); cineStop(); state.px = x; state.py = y; state.target = null; state.path = []; }, [r, x, y]);
    const use = id => ev(id => { const l = landmarks.find(x => x.id === id); state.px = l.x + l.w / 2; state.py = l.y + l.h + 22; return l; }, id).then(() => p.waitForTimeout(250)).then(() => ev(() => { if (state.near) openLandmark(state.near); return state.near && state.near.id; }));
    // spring
    await go('lobby', 400, 450); await p.waitForTimeout(1200); ok(T('spring: petals drift in the lobby'), await ev(() => sea.air.length > 0));
    ok(T('spring: shaking the tree showers petals'), (await use('tree')) === 'tree' && await ev(() => sea.fx.filter(f => f.leaf).length > 20)); await p.screenshot({ path: `sea-${tag}-spring.png` });
    // autumn
    await go('about', 330, 520); await ev(() => { state.target = { x: 330, y: 600 }; state.path = [{ x: 330, y: 600 }]; }); await p.waitForTimeout(900);
    ok(T('autumn: walking through a leaf pile scatters it'), await ev(() => sea.piles[0].n < 0.5));
    ok(T('autumn: the pumpkin lights up'), (await use('pumpkin')) === 'pumpkin' && await ev(() => sea.pumpkin)); await p.screenshot({ path: `sea-${tag}-autumn.png` });
    // monsoon
    await go('hall', 150, 380); await ev(() => { state.target = { x: 300, y: 380 }; state.path = [{ x: 300, y: 380 }]; }); await p.waitForTimeout(1200);
    ok(T('monsoon: puddles splash when you walk through'), await ev(() => sea.played.has('hall')));
    ok(T('monsoon: you can take the umbrella'), (await use('umbrella')) === 'umbrella' && await ev(() => sea.umbrella)); await p.waitForTimeout(1500); await p.screenshot({ path: `sea-${tag}-monsoon.png` });
    // winter
    await go('skills', 300, 450); await ev(() => { state.target = { x: 600, y: 450 }; state.path = [{ x: 600, y: 450 }]; }); await p.waitForTimeout(1500);
    ok(T('winter: snow falls and you leave footprints'), await ev(() => sea.air.length > 5 && sea.prints.length > 0));
    for (let i = 0; i < 4; i++) await use('snowman'); ok(T('winter: tapping the snowman dresses him up'), await ev(() => sea.snowman === 4)); await p.screenshot({ path: `sea-${tag}-winter.png` });
    // summer
    await go('arcade', 520, 430); await p.waitForTimeout(200); const b0 = await ev(() => [sea.ball.x, sea.ball.y]);
    await ev(() => { state.target = { x: 620, y: 430 }; state.path = [{ x: 620, y: 430 }]; }); await p.waitForTimeout(900);
    ok(T('summer: walking into the beach ball kicks it'), await ev(b0 => Math.hypot(sea.ball.x - b0[0], sea.ball.y - b0[1]) > 30, b0));
    await ev(() => { sea.ball.x = POOL.x - 20; sea.ball.y = POOL.y + POOL.h / 2; sea.ball.vx = 300; sea.ball.vy = 0; sea.ball.pool = 0; }); await p.waitForTimeout(600);
    ok(T('summer: the ball splashes into the pool'), await ev(() => sea.ball.pool > 0)); await p.screenshot({ path: `sea-${tag}-summer.png` });
    ok(T('playing in all five rooms unlocks the achievement'), await ev(() => achState.has('seasons')));
    ok(T('the room card names the season'), await ev(() => { roomCard(RI('skills')); return /Winter/.test($('roomCard').textContent); }));
    // demos still look normal: no season clutter during the Vision level
    await ev(() => { startLights?.(); }); await p.waitForTimeout(300); ok(T('seasons pause during the Vision level'), await ev(() => seasonQuiet())); await ev(() => stopLights?.());
    await c.close();
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
