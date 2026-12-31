// Mesin titik bersama: bentuk digambar di kanvas kecil, dibaca menjadi titik, lalu titiknya mengalir antar bentuk.
const cut = (c, fn) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; fn(); c.restore(); };
// SHAPE[kunci] = [lapisan badan, lapisan yang mengunci di akhir]; warna di TONE dibaca menjadi titik.
const dotMorph = ({ W, H, ST, TONE, SHAPE, NAMES = {}, SIGN = {}, RING, GAP = {} }) => {
  const RGB = TONE.map(t => [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)));
  const made = {};
  const read = key => made[key] ||= (() => {
    const Z = 4, pts = [];
    SHAPE[key].forEach((draw, mv) => {
      const el = document.createElement('canvas'), c = el.getContext('2d', { willReadFrequently: true });
      el.width = W * Z; el.height = H * Z; c.scale(Z, Z);
      draw(c); if (!mv && GAP[key]) { c.globalCompositeOperation = 'destination-out'; c.fillRect(...GAP[key]); }
      const d = c.getImageData(0, 0, W * Z, H * Z).data;
      for (let y = ST / 2, r = 0; y < H; y += ST * .87, r++) for (let x = ST / 2 + (r % 2) * ST / 2; x < W; x += ST) {
        const o = ((y * Z | 0) * W * Z + (x * Z | 0)) * 4; if (d[o + 3] < 140) continue;
        const far = RGB.map(q => Math.hypot(q[0] - d[o], q[1] - d[o + 1], q[2] - d[o + 2]));
        pts.push([x, y, far.indexOf(Math.min(...far)), mv]);
      }
    });
    return pts.sort((a, b) => a[0] - b[0]);
  })();
  const ease = e => e * e * (3 - 2 * e), clamp = v => Math.max(0, Math.min(1, v));

  return canvas => {
    const N = Math.max(...Object.keys(SHAPE).map(k => read(k).length)), X0 = new Float32Array(N), Y0 = new Float32Array(N), PX = new Float32Array(N), PY = new Float32Array(N), S0 = new Uint8Array(N), PS = new Uint8Array(N);
    let key = '', k = 0, since = 0, dur = 1.9;
    // Titik berangkat dari tiga benang, seperti di panel peta.
    for (let i = 0; i < N; i++) { const u = i / N; PX[i] = u * W; PY[i] = H / 2 + Math.sin(u * 9.4 + (i % 3) * 2.094) * 40; PS[i] = i % 3; }
    const once = animate(canvas, (c, w, h, t, dt) => {
      if (!key) return;
      const still = isStill(), z = Math.min(w / W, h / H), fig = made[key];
      if (still) { k = 1; since = 9; } else { k = Math.min(1, k + dt / dur); since += dt; }
      const snap = ease(clamp((since - dur * .95) / .45));
      c.save(); c.translate((w - W * z) / 2, (h - H * z) / 2); c.scale(z, z);
      const R = ST * .4, sets = TONE.map(() => []);
      for (let i = 0; i < N; i++) {
        const q = fig[Math.floor(i / N * fig.length)], e = k >= 1 ? 1 : ease(clamp(k * 1.45 - i / N * .45));
        let x = q[0], y = q[1] - (q[3] ? (1 - snap) * 13 : 0), s = q[2];
        if (e < 1) { x = X0[i] + (x - X0[i]) * e; y = Y0[i] + (y - Y0[i]) * e + Math.sin(e * Math.PI) * Math.sin(i / N * 14 + (i % 3) * 2.094) * H * .16; if (e < .5) s = S0[i]; }
        PX[i] = x; PY[i] = y; PS[i] = s; sets[s].push(x, y);
      }
      sets.forEach((g, s) => { c.fillStyle = TONE[s]; c.beginPath(); for (let i = 0; i < g.length; i += 2) { c.moveTo(g[i] + R, g[i + 1]); c.arc(g[i], g[i + 1], R, 0, 6.3); } c.fill(); });
      // Bagian atas sudah terpasang: tulisan muncul dan satu riak menyebar, sama seperti gembok.
      if (snap >= 1 && !still) { const v = ((since - dur) * .5) % 1; c.globalAlpha = (1 - v) * .6; c.strokeStyle = TONE[1]; c.lineWidth = 1.3; c.beginPath(); c.arc(...RING[key], 8 + v * 62, 0, 6.3); c.stroke(); }
      c.globalAlpha = still ? 1 : clamp((since - dur - .3) / .4); if (c.globalAlpha) SIGN[key]?.(c);
      c.restore();
    });
    addEventListener('stillchange', once); document.fonts?.ready.then(once);
    return next => {
      if (next === key) return;
      read(next); X0.set(PX); Y0.set(PY); S0.set(PS); dur = key ? 1.3 : 1.9; key = next; k = since = 0;
      if (NAMES[key]) canvas.setAttribute('aria-label', NAMES[key]); once();
    };
  };
};

