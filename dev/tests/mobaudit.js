const { chromium, devices } = require('playwright');
const DEV = [['iPhone 13 landscape', 'i13L'], ['iPhone SE landscape', 'seL'], ['Pixel 7 landscape', 'p7L'], ['Galaxy S9+ landscape', 's9L'], ['iPhone 13', 'i13P']];
(async () => {
  const b = await chromium.launch(); const all = [];
  for (const [dn, tag] of DEV) {
    const c = await b.newContext(devices[dn]); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8883/'); await p.waitForTimeout(500); await p.click('#backToGame'); await p.waitForTimeout(500);
    const portrait = tag.endsWith('P');
    if (portrait) { const shown = await p.evaluate(() => !$("rotateWrap").hidden); console.log(tag, 'rotate prompt shown:', shown); await p.screenshot({ path: `mob-${tag}-rotate.png` }); await p.click('#rotatePlay'); await p.waitForTimeout(300); }
    const audit = async (state) => {
      const r = await p.evaluate(() => {
        const vw = innerWidth, vh = innerHeight, out = [], boxes = [];
        const els = [...document.querySelectorAll('#stage > .hud, #stage > .overlay:not([hidden]) .card')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.offsetParent !== null);
        for (const e of els) { const b = e.getBoundingClientRect(); if (b.width < 2) continue;
          if (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1) out.push(`${e.id || e.className} off-screen [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}] vs ${vw}x${vh}`);
          boxes.push([e.id || e.className, b]); }
        const solid = ['namecard', 'topright', 'stick', 'prompt', 'demoHud', 'switchHud', 'guide', 'padBar'];
        const ov = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const [a, A] = boxes[i], [bn, B] = boxes[j]; if (!solid.includes(a) || !solid.includes(bn)) continue;
          if (A.left < B.right - 2 && A.right > B.left + 2 && A.top < B.bottom - 2 && A.bottom > B.top + 2) ov.push(`${a}∩${bn}`); }
        const room = (() => { const s = state; return { scale: +s.scale.toFixed(2), visibleW: Math.round(s.vw), visibleH: Math.round(s.vh) }; })();
        return { out, ov, room };
      });
      const line = `${tag} [${state}] room ${r.room.visibleW}x${r.room.visibleH}@${r.room.scale}` + (r.out.length ? ' OFF: ' + r.out.join('; ') : '') + (r.ov.length ? ' OVERLAP: ' + r.ov.join(', ') : '');
      console.log(line); all.push(line);
    };
    await p.evaluate(() => { ftueSkip(false); }); await p.waitForTimeout(200);
    await audit('lobby+guide'); await p.screenshot({ path: `mob-${tag}-lobby.png` });
    await p.evaluate(() => { $("objectives").dataset.collapsed = "false"; }); await p.waitForTimeout(100); await audit('objectives open'); await p.screenshot({ path: `mob-${tag}-obj.png` });
    await p.evaluate(() => { $("objectives").dataset.collapsed = "true"; enterRoom(ARCADE, 'left'); say(''); state.px = 480; state.py = 600; }); await p.waitForTimeout(200);
    await p.evaluate(() => { state.near = landmarks.find(l => l.id === 'rack'); lastPrompt = 'x'; }); await p.waitForTimeout(100); await audit('arcade prompt');
    await p.evaluate(() => runDemo('lights')); await p.waitForTimeout(300); await audit('vision demo'); await p.screenshot({ path: `mob-${tag}-vision.png` });
    await p.evaluate(() => { stopLights(); runDemo('switch'); }); await p.waitForTimeout(300); await audit('switch demo');
    await p.evaluate(() => { stopSwitch(); openRack(); }); await p.waitForTimeout(300); await audit('rack panel'); await p.screenshot({ path: `mob-${tag}-rack.png` });
    await p.evaluate(() => { closePanel(); openPlayerCard(); }); await p.waitForTimeout(300); await audit('player card'); await p.screenshot({ path: `mob-${tag}-card.png` });
    await p.evaluate(() => closePanel());
    const hs = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight + 1);
    if (hs) console.log(tag, 'PAGE SCROLLS'); if (errs.length) console.log(tag, 'errors', errs);
    await c.close();
  }
  await b.close();
})();
