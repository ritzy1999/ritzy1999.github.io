const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + x : '')); const ev = f => p.evaluate(f);
  await p.goto('http://localhost:8850/'); await p.waitForTimeout(400); await p.click('#backToGame'); await p.waitForTimeout(2600);
  await ev(() => { ftueSkip(false); say(''); });
  ok('default track is Neon Night', await ev(() => TRACKS[trackI].name === 'Neon Night' && audio.ctx?.state === 'running'));
  await ev(() => { const an = audio.ctx.createAnalyser(); an.fftSize = 2048; audio.music.connect(an); window.an = an; });
  for (let k = 0; k < 4; k++) {
    await ev(() => { window.peak = 0; window.sum = 0; window.n = 0; const buf = new Float32Array(2048); window.tk = setInterval(() => { an.getFloatTimeDomainData(buf); let pk = 0, ss = 0; for (const v of buf) { pk = Math.max(pk, Math.abs(v)); ss += v * v; } window.peak = Math.max(window.peak, pk); window.sum += Math.sqrt(ss / buf.length); window.n++; }, 50); });
    await p.waitForTimeout(6000);
    const r = await ev(() => { clearInterval(tk); return { name: TRACKS[trackI].name, peak: +peak.toFixed(3), rms: +(sum / n).toFixed(4), step: audio.step }; });
    ok(`${r.name}: plays, no clipping`, r.rms > 0.003 && r.peak < 0.9, JSON.stringify(r));
    await ev(() => nextTrack());
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
