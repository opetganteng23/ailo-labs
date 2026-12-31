// Awan partikel tiga bentuk: jaringan saraf, dua spiral, gembok. Dipakai di beranda dan halaman Research.
function makeCloud(box, sect) {
  const N = 1500, rand = Math.random, shapes = [[], [], []], T = Math.PI * 2;
  const ball = (r) => { const u = rand() * T, v = Math.acos(2 * rand() - 1); return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u)]; };
  // 1. Jaringan saraf berlapis
  const layers = [3, 5, 6, 5, 2].map((n, i) => Array.from({ length: n }, (_, j) => {
    const a = j / n * T + i * .5, r = n < 3 ? .42 : .3 + n * .1; return [(i - 2) * .72, Math.sin(a) * r, Math.cos(a) * r];
  }));
  for (let i = 0; i < N; i++) {
    const l = Math.floor(rand() * 5), a = layers[l][Math.floor(rand() * layers[l].length)];
    if (i % 5 < 3) { const b = ball(.085); shapes[0].push([a[0] + b[0], a[1] + b[1], a[2] + b[2], l % 2]); }
    else { const m = Math.min(l, 3), p = layers[m][Math.floor(rand() * layers[m].length)], q = layers[m + 1][Math.floor(rand() * layers[m + 1].length)], k = rand();
      shapes[0].push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, 2]); }
    // 2. Dua spiral: soal klasik klasifikasi machine learning
    const k = Math.sqrt(rand()), s = i % 2, an = k * 8.6 + s * Math.PI, rr = .12 + k * 1.42, j = .07;
    shapes[1].push([Math.cos(an) * rr + (rand() - .5) * j, (rand() - .5) * .16 + (s ? .1 : -.1) + Math.cos(k * 5) * .3, Math.sin(an) * rr + (rand() - .5) * j, s]);
    // 3. Gembok dari kisi titik
    if (i % 10 < 3) { const u = rand() * T, v = rand() * 1.35, onArc = v < .75, th = onArc ? v / .75 * Math.PI : 0, leg = onArc ? 0 : (v - .75) / .6 * .42, side = rand() < .5 ? 1 : -1;
      const cx = onArc ? Math.cos(th) * .52 : side * .52, cy = onArc ? .5 + Math.sin(th) * .52 : .5 - leg, w = .1;
      shapes[2].push([cx + Math.cos(u) * w * (onArc ? Math.cos(th) : 1), cy + (onArc ? Math.cos(u) * w * Math.sin(th) : 0), Math.sin(u) * w, 1]); }
    else { const g = 9, q = v => Math.round(v * g) / g, f = rand(), a = q(rand()) * 2 - 1, b = q(rand()) * 2 - 1, d = rand() < .5 ? 1 : -1;
      const p = f < .62 ? [a * .85, b * .62, d * .34] : f < .81 ? [d * .85, a * .62, b * .34] : [a * .85, d * .62, b * .34];
      const key = Math.abs(p[2]) > .33 && (Math.hypot(p[0], p[1] - .1) < .2 || (Math.abs(p[0]) < .1 && p[1] < .1 && p[1] > -.35));
      shapes[2].push([p[0], p[1] - .42, p[2], key ? 1 : 0]); }
  }
  const COL = ['#a9dbe6', '#f98a45', '#5597a6'];
  const seed = Array.from({ length: N }, rand);
  let from = 0, to = 0, k = 1, mx = 0, my = 0;
  const redraw = animate(box, (c, w, h, t, dt) => {
    k = Math.min(1, k + dt / 1.5);
    const yaw = (to === 2 ? .5 * Math.sin(t * .6) : t * .3) + mx * .7, tilt = (to === 1 ? .75 : .2) + my * .35;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(tilt), sx = Math.sin(tilt), U = Math.min(w / 3.9, h / 2.75);
    const A = shapes[from], B = shapes[to];
    for (let i = 0; i < N; i++) {
      let e = Math.min(1, Math.max(0, k * 1.6 - seed[i] * .6)); e = e * e * (3 - 2 * e);
      const a = A[i], b = B[i], puff = Math.sin(e * Math.PI) * .7 * (seed[i] - .3);
      let x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e, z = a[2] + (b[2] - a[2]) * e;
      x *= 1 + puff; y *= 1 + puff; z *= 1 + puff;
      const X = x * cy - z * sy, Z = x * sy + z * cy, Y = y * cx - Z * sx, D = y * sx + Z * cx, p = 4.4 / (4.4 - D);
      c.globalAlpha = Math.min(1, Math.max(.16, .62 + D * .42));
      c.fillStyle = COL[e > .5 ? b[3] : a[3]];
      const r = Math.max(.7, (1.75 + D * .7) * p * U / 130);
      c.beginPath(); c.arc(w / 2 + X * U * p, h / 2 - Y * U * p, r, 0, T); c.fill();
    }
    c.globalAlpha = 1;
  });
  sect.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; });
  return i => { if (i !== to) { from = to; to = i; k = isStill() ? 1 : 0; redraw(); } };
}
