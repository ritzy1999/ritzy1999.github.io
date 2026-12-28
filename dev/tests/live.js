const { chromium } = require('playwright');
const PORT = process.argv[2] || 8889; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  const mk = async () => { const c = await b.newContext({ viewport: { width: 1000, height: 700 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/supabase\.co\/rest/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })); // REST stays mocked: no rows are written
    await p.addInitScript(() => { window.__allowRT = true; try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); await p.evaluate(() => { start(); ftueSkip(false); enterRoom(RI('about'), null, true); state.px = 300; state.py = 450; }); return p; };
  const a = await mk(), bb = await mk();
  let joined = false; for (let i = 0; i < 40; i++) { await a.waitForTimeout(500); if (await a.evaluate(() => rt.joined) && await bb.evaluate(() => rt.joined)) { joined = true; break; } }
  ok('both visitors join the live channel', joined, JSON.stringify(await a.evaluate(() => ({ joined: rt.joined, ws: rt.ws && rt.ws.readyState }))));
  if (joined) {
    await bb.evaluate(() => { state.px = 600; state.py = 480; });
    let seen = false; for (let i = 0; i < 30; i++) { await a.waitForTimeout(400); if (await a.evaluate(() => rtOthersHere().length === 1)) { seen = true; break; } }
    ok('each sees the other in the same room', seen);
    const pos = await a.evaluate(() => { const o = rtOthersHere()[0]; return o && [Math.round(o.tx), Math.round(o.ty)]; }); ok('at the right position', pos && pos[0] === 600 && pos[1] === 480, JSON.stringify(pos));
    await a.waitForTimeout(1500); ok('and the "here now" count', await a.evaluate(() => rt.count >= 2), String(await a.evaluate(() => rt.count)));
    await bb.evaluate(() => enterRoom(RI('skills'), null, true)); await a.waitForTimeout(2500); ok('visitors in other rooms are not drawn here', await a.evaluate(() => rtOthersHere().length === 0));
    await a.screenshot({ path: 'live.png' });
    await bb.context().close(); for (let i = 0; i < 40 && await a.evaluate(() => rt.count !== 1); i++) await a.waitForTimeout(500); // within ~12 s ok('a visitor leaving is removed from the count', await a.evaluate(() => rt.count === 1), String(await a.evaluate(() => rt.count)));
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
