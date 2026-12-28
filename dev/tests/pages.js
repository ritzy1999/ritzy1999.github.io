const { chromium } = require('playwright');
const PORT = process.argv[2] || 8896; const ok = (n, v, x = '') => console.log((v ? 'PASS ' : 'FAIL ') + n + (x ? ' ' + x : ''));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [name, url] of [['404', '/no-such-page'], ['stats', '/stats.html']]) {
    for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 780 }]) {
      const p = await (await b.newContext({ viewport: vp })).newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
      await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
      await p.goto(`http://localhost:${PORT}${url}`); await p.waitForTimeout(900); const tag = `${name} ${vp.width}px`;
      ok(`${tag}: starfield background is drawn`, await p.evaluate(() => { const c = document.querySelector('canvas.space-bg'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let bright = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 300) bright++; return bright > 20; }));
      ok(`${tag}: game fonts and neon colours`, await p.evaluate(() => /Tilt Neon/.test(getComputedStyle(document.querySelector('h1')).fontFamily) && /rgb\(255, 62, 165\)|rgba\(255, 62, 165/.test(getComputedStyle(document.querySelector('h1')).textShadow + getComputedStyle(document.querySelector('.code') || document.querySelector('h1')).textShadow)));
      ok(`${tag}: no sideways scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (vp.width === 1280) {
        // stars react to the pointer: frames differ near the cursor when it moves in
        const box = () => p.evaluate(() => { const c = document.querySelector('canvas.space-bg'), k = c.width / innerWidth, d = c.getContext('2d').getImageData(Math.round(200 * k), Math.round(200 * k), Math.round(160 * k), Math.round(160 * k)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s; });
        await p.mouse.move(900, 600); await p.waitForTimeout(400); const far = await box(); await p.mouse.move(280, 280); await p.waitForTimeout(500); const near = await box();
        ok(`${tag}: stars glow near the pointer`, near > far * 1.05, JSON.stringify([far, near]));
        await p.screenshot({ path: `page-${name}.png` });
      }
      await p.context().close();
    }
  }
  // reduced motion: still sky, no animation loop
  const p = await (await b.newContext({ viewport: { width: 1000, height: 700 }, reducedMotion: 'reduce' })).newPage(); await p.goto(`http://localhost:${PORT}/no-such-page`); await p.waitForTimeout(500);
  ok('reduced motion: the sky is still drawn', await p.evaluate(() => !!document.querySelector('canvas.space-bg')));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
