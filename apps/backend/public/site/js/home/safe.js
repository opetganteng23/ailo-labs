// SAFE AI: satu kumpulan titik yang sama, bergerak dengan empat aturan berbeda.
{
  const sect = $('#safe'), stage = $('#check'), tabs = $$('.keys button', sect), box = $('canvas', stage), cap = $('.why', stage);
  const WHY = [
    'Data dan sistem dijaga dari gangguan, serta dirancang untuk dipakai jangka panjang.',
    'Hasilnya tepat sasaran dan dapat dipertanggungjawabkan.',
    'Prosesnya cepat, dan semua diperlakukan setara.',
    'Alasan di balik keputusan AI terlihat, jadi manusia tetap memegang kendali.',
  ];
  const N = 170, WHITE = '#ffffff', SKY = '#8cd3e2', SEA = '#3fa9c2', ORANGE = '#f98a45';
  const clamp = v => Math.max(0, Math.min(1, v)), soft = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
  const rnd = i => { const v = Math.sin(i * 127.1 + 3) * 43758.5; return v - Math.floor(v); };
  const ring = (c, x, y, r, col, lw, a) => { if (a <= 0 || r <= 0) return; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.stroke(); };

  // S: inti yang tenang di dalam perisai; gangguan dari luar terpental.
  const secure = (w, h, t) => {
    const x = w / 2, y = h / 2, R = h * .46;
    const hit = i => { const z = (t * .24 + rnd(i)) % 1, side = i % 2 ? 0 : Math.PI, a = side + (rnd(i + 50) - .5) * 1.5; return [z, a]; };
    return {
      spot: i => {
        if (i < 96) { const a = i * 2.39996 + t * .16, r = Math.sqrt((i + .5) / 96) * h * .31 * (1 + Math.sin(t * 1.3) * .03); return [x + Math.cos(a) * r, y + Math.sin(a) * r, 2.9, i % 5 ? SKY : WHITE, 1]; }
        if (i < 140) { const a = (i - 96) / 44 * 6.2832 - t * .22; return [x + Math.cos(a) * R, y + Math.sin(a) * R, 2.3, WHITE, .95]; }
        const [z, a] = hit(i), far = w * .5 - 6, d = z < .6 ? mix(far, R + 7, (z / .6) ** 1.5) : mix(R + 7, far * .8, 1 - (1 - (z - .6) / .4) ** 2);
        return [x + Math.cos(a) * d, y + Math.sin(a) * (R + 7 + (d - R - 7) * .22), 3.6, ORANGE, Math.min(1, z * 8, (1 - z) * 4)];
      },
      under: (c, k) => {
        const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, '#3fa9c255'); g.addColorStop(1, '#3fa9c200');
        c.globalAlpha = k; c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fill();
        for (let i = 140; i < N; i++) { const [z, a] = hit(i), f = 1 - (z - .59) / .22; if (z > .59 && f > 0) { c.globalAlpha = f * k; c.strokeStyle = ORANGE; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, R, a - .3 * (1.3 - f), a + .3 * (1.3 - f)); c.stroke(); } }
      },
    };
  };

  // A: titik yang menyebar menyempit ke satu sasaran.
  const accurate = (w, h, t) => {
    const x = w - h * .52, y = h / 2;
    return {
      spot: i => {
        const z = (t * .17 + i / N) % 1, e = soft(z * 1.08), near = clamp((z - .62) / .3);
        return [mix(4, x, z), y + (rnd(i) - .5) * h * .94 * (1 - e) + Math.sin(t * 1.6 + i) * 4 * (1 - e), mix(2.5, 3.4, near), near > .5 ? ORANGE : i % 4 ? SKY : WHITE, Math.min(1, z * 10)];
      },
      under: (c, k) => {
        [.46, .31, .16].forEach((r, i) => ring(c, x, y, h * r * k, i === 2 ? WHITE : SEA, i === 2 ? 2.5 : 1.8, k * (.5 + i * .22)));
        const p = (t * .8) % 1; ring(c, x, y, h * mix(.05, .48, p), ORANGE, 2.5, (1 - p) * k);
        c.globalAlpha = k; c.fillStyle = ORANGE; c.beginPath(); c.arc(x, y, h * .055 * (1 + Math.sin(t * 5) * .08), 0, 6.3); c.fill();
      },
    };
  };

  // F: datang tidak beraturan, melewati gerbang yang sama, lalu melaju sejajar.
  const FROM = [.5, .06, .7, .3, .94], LAG = [.0, .09, -.06, .05, -.1], TONE = [WHITE, SKY, ORANGE, SEA, SKY];
  const fair = (w, h, t) => {
    const gate = .4;
    return {
      spot: i => {
        const l = i % 5, z = (t * .15 + Math.floor(i / 5) / 34) % 1, e = soft((z - .1) / (gate - .1));
        return [mix((z + LAG[l] * .6) * w, z * w, e), h * mix(FROM[l] + (rnd(i) - .5) * .16, .12 + l * .19, e), mix(2.4, 3.8, e), TONE[l], Math.min(1, z * 12, (1 - z) * 12)];
      },
      under: (c, k) => {
        for (let l = 0; l < 5; l++) { const y = h * (.12 + l * .19); c.globalAlpha = .22 * k; c.strokeStyle = WHITE; c.lineWidth = 1; c.beginPath(); c.moveTo(w * gate, y); c.lineTo(w * mix(gate, 1, k), y); c.stroke(); }
        c.globalAlpha = k; c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * gate, h * mix(.5, .03, k)); c.lineTo(w * gate, h * mix(.5, .97, k)); c.stroke();
      },
    };
  };

  // E: isi jaringan terbuka, jalur menuju keputusan menyala.
  const LAYER = [4, 6, 6, 3], NODE = LAYER.flatMap((n, l) => Array.from({ length: n }, (_, i) => [l, i, n])), START = [0, 4, 10, 16];
  const EDGE = NODE.flatMap(([l], a) => NODE.map(([m], b) => m === l + 1 ? [a, b] : null).filter(Boolean));
  const clear = (w, h, t) => {
    const at = n => { const [l, i, k] = NODE[n]; return [mix(12, w - 14, l / 3), h * ((i + .5) / k * .94 + .03)]; };
    const turn = Math.floor(t / 2.6), go = t / 2.6 - turn, way = LAYER.map((n, l) => START[l] + Math.floor(rnd(turn * 4 + l) * n)), lit = n => { const l = way.indexOf(n); return l >= 0 && go * 4.4 > l; };
    return {
      spot: i => {
        if (i < NODE.length) { const [x, y] = at(i), on = lit(i); return [x, y, on ? 7.5 : 4.5, on ? ORANGE : SKY, 1]; }
        const [a, b] = EDGE[(i * 7) % EDGE.length], [x, y] = at(a), [X, Y] = at(b), z = (t * .3 + rnd(i)) % 1;
        return [mix(x, X, z), mix(y, Y, z), 1.7, SKY, .55 * Math.min(1, z * 6, (1 - z) * 6)];
      },
      under: (c, k) => {
        c.lineWidth = 1; c.strokeStyle = SEA; c.globalAlpha = .3 * k; c.beginPath();
        for (const [a, b] of EDGE) { c.moveTo(...at(a)); c.lineTo(...at(b)); } c.stroke();
        c.globalAlpha = k * Math.min(1, (1 - go) * 6); c.strokeStyle = ORANGE; c.lineWidth = 3.5; c.lineCap = 'round';
        for (let l = 0; l < 3; l++) { const e = clamp(go * 4.4 - l), [x, y] = at(way[l]), [X, Y] = at(way[l + 1]); if (e) { c.beginPath(); c.moveTo(x, y); c.lineTo(mix(x, X, e), mix(y, Y, e)); c.stroke(); } }
      },
    };
  };

  const SCENE = [secure, accurate, fair, clear];
  const PX = new Float32Array(N), PY = new Float32Array(N), X0 = new Float32Array(N), Y0 = new Float32Array(N);
  let at = -1, k = 0, auto = true;
  const redraw = animate(box, (c, w, h, t, dt) => {
    if (at < 0) return;
    const still = isStill();
    k = still ? 1 : Math.min(1, k + dt / 1.3);
    const s = SCENE[at](w, h, still ? 1.9 : t + 2);
    s.under(c, soft(k * 1.6 - .5));
    for (let i = 0; i < N; i++) {
      const e = soft(k * 1.5 - rnd(i + 7) * .5), [x, y, r, col, a] = s.spot(i);
      PX[i] = mix(X0[i], x, e); PY[i] = mix(Y0[i], y, e);
      c.globalAlpha = mix(.8, a, e); c.fillStyle = col; c.beginPath(); c.arc(PX[i], PY[i], r, 0, 6.3); c.fill();
    }
    c.globalAlpha = 1;
  });
  const show = i => {
    if (at < 0) for (let n = 0; n < N; n++) { PX[n] = rnd(n) * box.clientWidth; PY[n] = rnd(n + 300) * box.clientHeight; }
    X0.set(PX); Y0.set(PY); at = i; k = 0;
    tabs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    cap.textContent = WHY[i]; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
    if (isStill()) redraw();
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => { auto = false; sect.classList.add('held'); show(i); }));
  every(stage, 6200, () => { if (auto && !isStill() && !sect.matches(':hover, :focus-within')) show((at + 1) % 4); });
  addEventListener('stillchange', () => { if (at >= 0) redraw(); });
  sect.addEventListener('pointermove', e => { if (isStill()) return; const r = sect.getBoundingClientRect(); sect.style.setProperty('--gx', `${e.clientX - r.left}px`); sect.style.setProperty('--gy', `${e.clientY - r.top}px`); });
  // Mulai saat panel pertama kali terlihat.
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (at < 0) show(0); } }, { threshold: .35 }); io.observe(stage);
}
