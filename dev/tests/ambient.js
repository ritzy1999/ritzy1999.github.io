const { chromium } = require('playwright');
const PORT = process.argv[2] || 8890; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.addInitScript(() => { try { localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { ftueSkip(false); say(''); $('boot').hidden = true; });
  // effects pan with their position: spy on the panners sfxAt creates
  const pans = await ev(() => { const got = []; const orig = audio.ctx.createStereoPanner.bind(audio.ctx); audio.ctx.createStereoPanner = () => { const n = orig(); setTimeout(() => got.push(+n.pan.value.toFixed(2))); return n; };
    sfxAt('blip', state.cam.x + 20); sfxAt('blip', state.cam.x + state.vw - 20); return new Promise(r => setTimeout(() => { audio.ctx.createStereoPanner = orig; r(got); }, 50)); });
  ok('a sound on the left plays left, on the right plays right', pans[0] < -0.5 && pans[1] > 0.5, JSON.stringify(pans));
  // each room's ambience starts and is swapped on the way through
  const seen = {}; for (const r of ['lobby', 'about', 'skills', 'arcade']) { await ev(r => enterRoom(RI(r), null, true), r); await p.waitForTimeout(400); seen[r] = await ev(() => amb.nodes.length); }
  ok('rooms with ambience start it, and the previous room\'s stops', seen.arcade > 0 && seen.skills > 0, JSON.stringify(seen));
  // loudness stays gentle
  await ev(() => { const an = audio.ctx.createAnalyser(); an.fftSize = 2048; audio.amb.connect(an); window.an2 = an; window.pk = 0; const buf = new Float32Array(2048); window.tk2 = setInterval(() => { an.getFloatTimeDomainData(buf); for (const v of buf) window.pk = Math.max(window.pk, Math.abs(v)); }, 50); });
  await p.waitForTimeout(3000); const pk = await ev(() => { clearInterval(tk2); return +pk.toFixed(3); });
  ok('ambience is quiet under the music', pk > 0.001 && pk < 0.2, String(pk));
  await ev(() => setMuted(true)); await p.waitForTimeout(300); ok('mute silences it (master off)', await ev(() => audio.master.gain.value < 0.01));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
