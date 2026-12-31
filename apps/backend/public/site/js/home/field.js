// Visual hero: permukaan loss 3D. Setiap titik menuruni lereng (gradient descent)
// sampai menemukan lembah, yaitu solusi optimalnya. Canvas 2D, tanpa pustaka.
function createField(canvas) {
  const ctx = canvas.getContext('2d');
  const COLS = 74, ROWS = 46, R = 3.1;
  // [x, z, kedalaman, lebar] — negatif = lembah, positif = bukit
  const FORMS = [
    [0.55, 0.35, -1.55, 0.85], [-1.55, -0.75, -0.8, 0.6], [1.95, -1.35, -0.6, 0.55],
    [-0.75, 0.95, 0.75, 0.6], [0.35, -1.35, 0.95, 0.7], [2.05, 1.05, 0.6, 0.65], [-2.2, 0.75, 0.45, 0.6],
  ];
  const BANDS = ['#ff8534', '#ffa86f', '#a9c9cf', '#7fb6c2', '#a5d3dc', '#e4f4f6'];
  const height = (x, z) => {
    let y = 0.06 * (x * x + z * z) - 0.2;
    for (const [a, b, h, w] of FORMS) y += h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * w * w));
    return y;
  };
  const slope = (x, z) => {
    const e = 0.01;
    return [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)];
  };
  const grid = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = (c / (COLS - 1) * 2 - 1) * R, z = (r / (ROWS - 1) * 2 - 1) * R;
    grid.push([x, height(x, z), z]);
  }

  let w = 0, h = 0, cx = 0, cy = 0, unit = 1, yaw = 0, sinY = 0, cosY = 1;
  let time = 0, last = 0, raf = 0, visible = true, paused = false, next = 0;
  let points = [];

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (w > 900) { cx = w * 0.72; cy = h * 0.5; unit = Math.min(w * 0.125, h * 0.21); }
    else {
      // Di layar kecil, permukaan mengisi ruang kosong antara tombol dan angka.
      const top = document.querySelector('.copy').getBoundingClientRect().bottom - box.top;
      const bottom = document.querySelector('.base').getBoundingClientRect().top - box.top;
      cx = w * 0.5; cy = (top + bottom) / 2; unit = Math.min(w * 0.165, 92);
    }
    draw();
  }
  function project(x, y, z) {
    const a = x * cosY - z * sinY, b = x * sinY + z * cosY;
    const s = 7.5 / (7.5 - b);
    return [cx + a * unit * s, cy + (b * 0.5 - y * 0.62) * unit * s, s];
  }
  function drop(x, z) {
    points.push({ x, z, vx: 0, vz: 0, trail: [], rest: 0 });
    if (points.length > 12) points.shift();
  }
  function step(p, dt) {
    if (p.rest) { p.rest += dt; return; }
    const [gx, gz] = slope(p.x, p.z);
    p.vx = (p.vx - gx * dt * 1.5) * (1 - 1.9 * dt);
    p.vz = (p.vz - gz * dt * 1.5) * (1 - 1.9 * dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
    p.trail.push([p.x, p.z]);
    if (p.trail.length > 150) p.trail.shift();
    if (Math.hypot(gx, gz) < 0.05 && Math.hypot(p.vx, p.vz) < 0.04) p.rest = dt;
  }
  function draw() {
    if (!w) return;
    yaw = -0.35 + Math.sin(time * 0.12) * 0.28;
    sinY = Math.sin(yaw); cosY = Math.cos(yaw);
    ctx.clearRect(0, 0, w, h);
    const P = grid.map(g => project(g[0], g[1], g[2]));
    for (let r = 0; r < ROWS; r++) {
      const o = r * COLS;
      // Isian menutupi garis di belakangnya sehingga bukit terlihat padat.
      if (r) {
        ctx.beginPath();
        for (let c = 0; c < COLS; c++) ctx.lineTo(P[o + c][0], P[o + c][1]);
        for (let c = COLS - 1; c >= 0; c--) ctx.lineTo(P[o - COLS + c][0], P[o - COLS + c][1]);
        ctx.fillStyle = '#00414f'; ctx.fill();
      }
      const paths = BANDS.map(() => null);
      for (let c = 0; c < COLS - 1; c++) {
        const k = Math.max(0, Math.min(5, Math.floor((grid[o + c][1] + 1.35) / 0.42)));
        const path = paths[k] || (paths[k] = new Path2D());
        path.moveTo(P[o + c][0], P[o + c][1]);
        path.lineTo(P[o + c + 1][0], P[o + c + 1][1]);
      }
      const near = r / ROWS;
      ctx.lineWidth = 1 + near * 0.8;
      paths.forEach((path, k) => {
        if (!path) return;
        ctx.globalAlpha = Math.min(1, (k < 2 ? 0.8 : 0.38) + near * 0.35);
        ctx.strokeStyle = BANDS[k]; ctx.stroke(path);
      });
    }
    ctx.lineCap = 'round';
    for (const p of points) {
      const fade = p.rest > 3 ? Math.max(0, 1 - (p.rest - 3)) : 1;
      for (let i = 2; i < p.trail.length; i += 2) {
        const a = p.trail[i - 2], b = p.trail[i];
        const A = project(a[0], height(a[0], a[1]) + 0.03, a[1]), B = project(b[0], height(b[0], b[1]) + 0.03, b[1]);
        ctx.globalAlpha = fade * i / p.trail.length;
        ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      const q = project(p.x, height(p.x, p.z) + 0.07, p.z);
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(q[0], q[1], 5.5 * q[2], 0, 7); ctx.fill();
      if (p.rest && p.rest < 1.4) {
        ctx.globalAlpha = 1 - p.rest / 1.4; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(q[0], q[1], 8 + p.rest * 34, 4 + p.rest * 17, 0, 0, 7); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function randomDrop() {
    const a = Math.random() * 6.283, d = 1.7 + Math.random() * 1.1;
    drop(Math.cos(a) * d, Math.sin(a) * d);
  }
  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now; time += dt;
    if (time > next) { randomDrop(); next = time + 1.5; }
    points.forEach(p => step(p, dt));
    points = points.filter(p => p.rest < 4);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    const run = visible && !paused;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  // Adegan awal: beberapa titik sudah setengah jalan menuju lembah.
  function seed() {
    points = [];
    for (const [x, z] of [[-1.9, 1.6], [2.4, 0.1], [0.4, 2.5], [-0.4, -1.9], [1.3, -1.5]]) drop(x, z);
    for (let i = 0; i < 110; i++) points.forEach(p => step(p, 0.02));
  }
  canvas.addEventListener('click', e => {
    const box = canvas.getBoundingClientRect();
    const mx = e.clientX - box.left, my = e.clientY - box.top;
    let best = null, min = 60;
    for (const g of grid) {
      const q = project(g[0], g[1], g[2]), d = Math.hypot(q[0] - mx, q[1] - my);
      if (d < min) { min = d; best = g; }
    }
    if (!best) return;
    drop(best[0], best[2]);
    if (paused) { const p = points[points.length - 1]; for (let i = 0; i < 400; i++) step(p, 0.02); p.rest = 2; draw(); }
  });
  const sizeWatch = new ResizeObserver(resize); sizeWatch.observe(canvas);
  const viewWatch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }); viewWatch.observe(canvas);
  document.fonts?.ready.then(resize);
  seed(); resize(); sync();
  return { pause(v) { paused = v; sync(); if (v) draw(); } };
}
