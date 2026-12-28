const { chromium } = require('playwright');
const PORT = process.argv[2] || 8888; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); enterRoom(RI('about'), 'left'); cineStop(); canvas.focus(); }); await p.waitForTimeout(700);
  ok('entering a room is announced', await ev(() => /Room 2 of 5: About me/.test($('srLive').textContent)));
  await p.keyboard.press('Tab'); await p.waitForTimeout(150);
  const a1 = await ev(() => $('srLive').textContent); ok('Tab picks the first thing and says where it is going', /1 of \d+\. Walking there/.test(a1), a1);
  ok('and the character walks there', await ev(() => !!state.target));
  await p.keyboard.press('Tab'); await p.waitForTimeout(150); ok('Tab again moves to the next thing', /2 of \d+/.test(await ev(() => $('srLive').textContent)));
  await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(150); ok('Shift+Tab goes back', /1 of \d+/.test(await ev(() => $('srLive').textContent)));
  // walk to the desk via keyboard, then E opens it
  await ev(() => { const l = landmarks.find(x => x.id === 'desk'); state.px = l.x + l.w / 2; state.py = l.y + l.h + 16; state.target = null; state.path = []; }); await p.waitForTimeout(400);
  ok('arriving next to something announces it with the key to press', /About me\. Press E/.test(await ev(() => $('srLive').textContent)), await ev(() => $('srLive').textContent));
  await p.keyboard.press('e'); await p.waitForTimeout(400); ok('E opens it', await ev(() => !$('panelWrap').hidden)); await ev(() => closePanel());
  // no keyboard trap: Tab past the last object reaches the buttons
  const n = await ev(() => landmarks.filter(l => !l.noLabel).length); await ev(() => { kb.room = -1; canvas.focus(); });
  for (let i = 0; i < n + 1; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); }
  ok('after the last object, Tab moves on to the page buttons (no trap)', await ev(() => document.activeElement && document.activeElement !== canvas && document.activeElement !== document.body), await ev(() => document.activeElement?.id || document.activeElement?.tagName));
  // high contrast
  await ev(() => $('hcBtn').click()); ok('high contrast turns on', await ev(() => document.body.classList.contains('hc') && HC && LS.get('rks-hc') === '1'));
  await p.waitForTimeout(300); await p.screenshot({ path: 'hc.png' });
  await p.reload(); await p.waitForTimeout(400); ok('and is remembered', await ev(() => document.body.classList.contains('hc')));
  await ev(() => $('hcBtn').click()); ok('and turns off', await ev(() => !document.body.classList.contains('hc')));
  // making-of
  await ev(() => { $('classic').hidden = false; }); ok('classic page has the making-of section', await ev(() => document.querySelectorAll('#cl-how-it-works .making-card').length === 6 && !!document.querySelector('a[href="#cl-how-it-works"]')));
  await ev(() => { $('classic').hidden = true; start(); openBackroom(); }); await p.waitForTimeout(300); await ev(() => document.querySelector('[data-making]').click()); await p.waitForTimeout(300);
  ok('back room opens the full making-of', await ev(() => $('panelTitle').textContent === 'How this portfolio works'));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
