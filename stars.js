/* Ritik's portfolio · the deep-space backdrop shared by the extra pages (404, stats): the same nebula and three
   layers of stars as the 3D studio. Stars drift away from the pointer and glow near it; still with reduced motion. */
(() => {
  const c = document.createElement("canvas"); c.className = "space-bg"; c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block";
  document.body.prepend(c);
  const g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, stars = [], neb = null, mx = -1e4, my = -1e4, px = 0, py = 0;
  function setup() {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    let a = 1234567; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647;
    stars = Array.from({ length: Math.round(Math.min(320, w * h / 3600)) }, () => { const z = rnd(); return { x: rnd() * w, y: rnd() * h, z, r: 0.5 + z * 1.4, tw: rnd() * 6.28, c: rnd() < 0.15 ? "#ff9fd2" : rnd() < 0.3 ? "#9ff4ff" : "#ffffff", ox: 0, oy: 0 }; });
    neb = document.createElement("canvas"); neb.width = c.width; neb.height = c.height; const n = neb.getContext("2d"); n.scale(dpr, dpr);
    const base = n.createLinearGradient(0, 0, 0, h); base.addColorStop(0, "#05040f"); base.addColorStop(1, "#0c0822"); n.fillStyle = base; n.fillRect(0, 0, w, h);
    [[0.18, 0.22, 0.55, "rgba(164,107,255,0.22)"], [0.82, 0.3, 0.5, "rgba(255,62,165,0.14)"], [0.6, 0.85, 0.6, "rgba(34,230,255,0.10)"]].forEach(([fx, fy, fr, col]) => {
      const R = fr * Math.max(w, h), gr = n.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, R); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); n.fillStyle = gr; n.fillRect(0, 0, w, h); });
  }
  function frame(now) {
    const t = now / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(neb, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tx = still || mx < -1e3 ? 0 : (mx / w - 0.5) * -24, ty = still || my < -1e3 ? 0 : (my / h - 0.5) * -16; px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    for (const s of stars) {
      let x = s.x + px * (0.3 + s.z), y = s.y + py * (0.3 + s.z);
      if (!still) { const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy), R = 130;
        if (d < R && d > 0.1) { const push = (1 - d / R) * 26 * (0.4 + s.z); s.ox += ((dx / d) * push - s.ox) * 0.12; s.oy += ((dy / d) * push - s.oy) * 0.12; } else { s.ox *= 0.93; s.oy *= 0.93; } }
      x += s.ox; y += s.oy; x = ((x % w) + w) % w; y = ((y % h) + h) % h;
      const near = still ? 0 : Math.max(0, 1 - Math.hypot(x - mx, y - my) / 150), tw = still ? 0.8 : 0.55 + 0.45 * Math.sin(t * (0.6 + s.z * 1.4) + s.tw);
      g.globalAlpha = Math.min(1, (0.25 + s.z * 0.6) * tw + near * 0.8); g.fillStyle = s.c;
      const rr = s.r * (1 + near * 1.2); if (rr > 1.3 || near > 0.2) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } else g.fillRect(x - rr / 2, y - rr / 2, rr, rr);
      if (near > 0.35) { g.globalAlpha = near * 0.35; g.beginPath(); g.arc(x, y, rr * 3.2, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1; if (!still) requestAnimationFrame(frame);
  }
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener("pointerdown", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { mx = my = -1e4; });
  addEventListener("resize", () => { setup(); if (still) frame(0); });
  setup(); requestAnimationFrame(frame);
})();
