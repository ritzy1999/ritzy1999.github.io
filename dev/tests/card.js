const { chromium, devices } = require('playwright');
const PORT = process.argv[2] || 8878; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
  for (const [tag, opt] of [['desktop', { viewport: { width: 1280, height: 800 }, acceptDownloads: true }], ['phone', { ...devices['iPhone 13 landscape'], acceptDownloads: true }]]) {
    const c = await b.newContext(opt); const p = await c.newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); const ev = (f, a) => p.evaluate(f, a); const T = n => tag + ' ' + n;
    await ev(() => { start(); ftueSkip(false); }); if (await p.$('#rotatePlay:visible')) await p.click('#rotatePlay'); await p.waitForTimeout(2600); await ev(() => { $('boot').hidden = true; say(''); });
    await ev(() => openPlayerCard()); await p.waitForTimeout(150);
    ok(T('card flips in'), await ev(() => $('pcFlip').classList.contains('intro')));
    ok(T('stats start counting from 0'), await ev(() => /^0/.test(document.querySelector('#pcard [data-count]').textContent)));
    await p.waitForTimeout(1800);
    ok(T('stats land on their values'), await ev(() => [...document.querySelectorAll('#pcard [data-count]')].every(el => el.textContent === el.dataset.count)));
    ok(T('abilities have icons'), await ev(() => document.querySelectorAll('#pcard .pc-key svg').length === 3));
    ok(T('foil layer is present'), await ev(() => !!document.querySelector('#pcard .pc-holo')));
    await p.screenshot({ path: `card-${tag}-front.png` });
    if (tag === 'desktop') { await p.mouse.move(200, 150); await p.waitForTimeout(250); ok(T('tilt moves the foil'), await ev(() => $('pcFlip').style.getPropertyValue('--mx') !== '')); }
    ok(T('starts with the neon frame and a hint for the next one'), await ev(() => $('pcard').classList.contains('tier-neon') && /silver frame/.test($('pcard').textContent)));
    await p.click('#pcFlipBtn'); await p.waitForTimeout(800);
    ok(T('flip shows the back: timeline, links, QR'), await ev(() => $('pcFlip').classList.contains('flipped') && document.querySelectorAll('.pc-timeline li').length === 6 && document.querySelectorAll('.pc-links a').length >= 4 && document.querySelector('.pc-qr img').naturalWidth > 0));
    await p.screenshot({ path: `card-${tag}-back.png` });
    await p.click('#pcFlipBtn'); await p.waitForTimeout(700);
    if (tag === 'desktop') { const dl = p.waitForEvent('download', { timeout: 15000 }).catch(() => null); await p.click('#pcSave'); const d = await dl;
      ok(T('Save card downloads a PNG'), !!d && /player-card\.png$/.test(d.suggestedFilename())); if (d) await d.saveAs('card-saved.png'); }
    // frames level up
    await ev(() => { closePanel(); state.celebrated = true; openPlayerCard(); }); await p.waitForTimeout(900);
    ok(T('silver frame after the tour'), await ev(() => $('pcard').classList.contains('tier-silver')));
    await ev(() => { closePanel(); crowned = true; openPlayerCard(); }); await p.waitForTimeout(900);
    ok(T('gold frame for the secret hunter'), await ev(() => $('pcard').classList.contains('tier-gold'))); await p.waitForTimeout(1200); await p.screenshot({ path: `card-${tag}-gold.png` });
    ok(T('card fits the screen'), await ev(() => { const r = $('panel').getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }));
    await c.close();
  }
  // 3D cat is visible on the couch
  { const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage();
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(() => { window.__allow3d = true; try { localStorage.setItem('rks-fx-v1', '0'); localStorage.setItem('rks-ftue-v1', 'done'); } catch {} });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); await p.evaluate(() => { start(); ftueSkip(false); }); await p.waitForTimeout(2600);
    await p.evaluate(() => { $('boot').hidden = true; say(''); }); await p.click('#v3Btn'); for (let i = 0; i < 60 && !(await p.evaluate(() => v3Active() && v3.dyn && !!v3.dyn.cat)); i++) { await p.evaluate(() => { if (state.room !== RI('about')) enterRoom(RI('about'), null, true); state.px = 480; state.py = 450; }); await p.waitForTimeout(250); } await p.waitForTimeout(800);
    const vis = await p.evaluate(() => { const g = v3.dyn.cat; const T3 = v3.T, box = new T3.Box3().setFromObject(g), ctr = box.getCenter(new T3.Vector3()); const dir = ctr.clone().sub(v3.cam.position).normalize();
      const ray = new T3.Raycaster(); ray.set(v3.cam.position.clone().sub(dir.clone().multiplyScalar(0)), dir); const ndc = ctr.clone().project(v3.cam); ray.setFromCamera(new T3.Vector2(ndc.x, ndc.y), v3.cam);
      const hit = ray.intersectObjects(v3.scene.children, true).find(h => h.object.isMesh); /* dust particles are not walls */ let o = hit && hit.object; while (o && o !== g) o = o.parent; return !!o; });
    ok('3D: the cat is the first thing the camera sees at its spot (not hidden)', vis); await p.screenshot({ path: 'cat3d.png', clip: { x: 300, y: 380, width: 420, height: 260 } }); await c.close(); }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
