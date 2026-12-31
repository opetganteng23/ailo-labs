// Gambar titik tiap layanan (perlu dots.js). Tambah bentuk baru di SHAPE, lalu pakai namanya di js/data/services.js.
const serviceDots = (canvas, tone) => {
  const T = tone === 'dark' ? ['#ffffff', '#f37121', '#7cc4d3'] : ['#00303c', '#ffffff', '#006680'];
  const pen = (c, t, w = 0) => { c.fillStyle = c.strokeStyle = T[t]; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };
  const path = (c, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const man = (c, t, x, y, k) => { cut(c, () => { c.beginPath(); c.arc(x, y, 17 * k, 0, 6.3); c.fill(); c.beginPath(); c.roundRect(x - 27 * k, y + 14 * k, 54 * k, 60 * k, 22 * k); c.fill(); }); pen(c, t); c.beginPath(); c.arc(x, y, 13 * k, 0, 6.3); c.fill(); c.beginPath(); c.roundRect(x - 23 * k, y + 18 * k, 46 * k, 34 * k, [20 * k, 20 * k, 3, 3]); c.fill(); };
  const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); };
  const SHAPE = {
    training: [c => { pen(c, 0); c.beginPath(); c.roundRect(30, 6, 140, 84, 9); c.fill(); cut(c, () => { c.beginPath(); c.roundRect(38, 14, 124, 68, 4); c.fill(); }); man(c, 2, 46, 104, .82); man(c, 2, 154, 104, .82); man(c, 0, 100, 100, .95); },
      c => { pen(c, 1, 7); path(c, [52, 68], [78, 48], [98, 58], [144, 26]); path(c, [126, 25], [145, 25], [145, 44]); }],
    digital: [c => { pen(c, 0); c.beginPath(); c.roundRect(32, 12, 136, 98, 10); c.fill(); cut(c, () => { c.beginPath(); c.roundRect(41, 21, 118, 80, 4); c.fill(); }); pen(c, 2); c.beginPath(); c.roundRect(10, 118, 180, 15, [2, 2, 12, 12]); c.fill(); cut(c, () => c.fillRect(82, 117, 36, 5)); },
      c => { pen(c, 1, 8); path(c, [76, 42], [56, 61], [76, 80]); path(c, [124, 42], [144, 61], [124, 80]); path(c, [109, 36], [91, 86]); }],
    talent: [c => { man(c, 2, 42, 72, 1.05); man(c, 2, 158, 72, 1.05); man(c, 0, 100, 54, 1.55); },
      c => { pen(c, 1); star(c, 100, 16, 17); star(c, 60, 32, 10); star(c, 140, 32, 10); }],
    maturity: [c => { for (let i = 0; i < 5; i++) { pen(c, i < 3 ? 0 : 2, 23); c.lineCap = 'butt'; c.beginPath(); c.arc(100, 112, 76, Math.PI + i * .634 + .03, Math.PI + i * .634 + .57); c.stroke(); } pen(c, 0); c.beginPath(); c.arc(100, 112, 15, 0, 6.3); c.fill(); pen(c, 2); c.fillRect(24, 134, 152, 6); },
      c => { pen(c, 1, 9); path(c, [108, 100], [136, 62]); }],
    // Dipakai bila layanan baru belum punya simbol sendiri.
    other: [c => { pen(c, 0); star(c, 88, 80, 66); pen(c, 2); star(c, 158, 38, 26); }, c => { pen(c, 1); star(c, 150, 116, 20); }],
  };
  const RING = { training: [100, 48], digital: [100, 61], talent: [100, 54], maturity: [100, 112], other: [88, 80] };
  const show = dotMorph({ W: 200, H: 150, ST: 4.5, TONE: T, SHAPE, RING })(canvas);
  return fig => show(SHAPE[fig] ? fig : 'other');
};
