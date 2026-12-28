const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  // --- dog stability while you walk with it ---
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8834/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
  await ev(() => { ftueSkip(false); say(''); enterRoom(RI('skills'), 'left'); state.px = 300; state.py = 480; dog.x = 340; dog.y = 484; goon.x = 800; goon.y = 200; goon.wait = 999; });
  await p.waitForTimeout(800);
  await ev(() => { window.dlog = []; let pf = dog.face, pm = dog.moving, pz = dog.front; window.flips = { face: 0, moving: 0, z: 0 };
    const f = () => { if (dog.face !== pf) flips.face++; if (dog.moving !== pm) flips.moving++; if (dog.front !== pz) flips.z++; pf = dog.face; pm = dog.moving; pz = dog.front; if (dlog.length < 600) { dlog.push(1); requestAnimationFrame(f); } }; requestAnimationFrame(f); });
  // walk right slowly past the dog, back left, then stand still next to it (the case in the screenshot)
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1400); await p.keyboard.up('ArrowRight');
  await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(1400); await p.keyboard.up('ArrowLeft');
  await ev(() => { state.py = dog.y; }); await p.waitForTimeout(2500); // level with the dog, standing still
  const fl = await ev(() => flips);
  ok('dog turns around only a few times (no flip-flop)', fl.face <= 4, JSON.stringify(fl));
  ok('dog starts/stops only a few times (no stop-start jitter)', fl.moving <= 8, JSON.stringify(fl));
  ok('dog swaps in front/behind you only a few times (no flicker)', fl.z <= 4, JSON.stringify(fl));
  ok('dog ends up resting beside you', await ev(() => !dog.moving && Math.hypot(dog.x - state.px, dog.y - state.py) < 50));
  // --- after a body swap: the dog follows the human body (the goon) without flicker or flip-flopping ---
  await ev(() => { state.swapped = true; goon.x = 300; goon.y = 470; goon.wait = 0; dog.x = 340; dog.y = 474; state.px = 800; state.py = 560; window.dlog = []; let pf = dog.face, pm = dog.moving, pz = dog.front; window.flips = { face: 0, moving: 0, z: 0 };
    const f = () => { if (dog.face !== pf) flips.face++; if (dog.moving !== pm) flips.moving++; if (dog.front !== pz) flips.z++; pf = dog.face; pm = dog.moving; pz = dog.front; if (dlog.length < 700) { dlog.push(1); requestAnimationFrame(f); } }; requestAnimationFrame(f); });
  await p.waitForTimeout(11000); // the goon wanders about (with the human body), the dog tags along
  const fs2 = await ev(() => flips);
  ok('swapped: dog stays with the human body', await ev(() => Math.hypot(dog.x - goon.x, dog.y - goon.y) < 80), await ev(() => Math.round(Math.hypot(dog.x - goon.x, dog.y - goon.y))));
  ok('swapped: few turns (no flip-flop)', fs2.face <= 8, JSON.stringify(fs2));
  ok('swapped: no in-front/behind flicker', fs2.z <= 4, JSON.stringify(fs2));
  await ev(() => { state.swapped = false; });
  await c.close();
  // --- skill tree alignment ---
  for (const [tag, opt] of [['desktop 1280', { viewport: { width: 1280, height: 800 } }], ['desktop 1000', { viewport: { width: 1000, height: 760 } }], ['landscape phone', devices['Pixel 7 landscape']]]) {
    const q = await (await b.newContext(opt)).newPage(); q.on('pageerror', e => errs.push(e.message));
    await q.goto('http://localhost:8834/'); await q.waitForTimeout(400); await q.click('#backToGame'); await q.waitForTimeout(2600);
    await q.evaluate(() => { ftueSkip(false); say(''); enterRoom(RI('skills'), 'left'); ALL_LM.find(l => l.id === 'shrine').open(); }); await q.mouse.move(2, 2); await q.waitForTimeout(400);
    const r = await q.evaluate(() => {
      const heads = [...document.querySelectorAll('.branch h4')].map(h => Math.round(h.getBoundingClientRect().bottom));
      const rows = [0, 1, 2, 3].map(i => [...document.querySelectorAll('.branch')].map(b => { const n = b.querySelectorAll('.tnode')[i].getBoundingClientRect(); return [Math.round(n.top), Math.round(n.height)]; }));
      return { headsAligned: new Set(heads).size === 1, rowsAligned: rows.every(r => new Set(r.map(x => x[0])).size === 1 && new Set(r.map(x => x[1])).size === 1), heads, rows };
    });
    console.log((r.headsAligned && r.rowsAligned ? 'PASS ' : 'FAIL ') + `[${tag}] skill tree headings and rows line up · ` + JSON.stringify({ heads: r.heads, rows: r.rows }));
    await q.screenshot({ path: `tree-${tag.replace(/ /g, '_')}.png` });
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
