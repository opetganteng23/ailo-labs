// Gambar titik untuk admin: satu bentuk per menu. Titiknya mengalir dari bentuk lama ke bentuk baru saat pindah halaman.
const FT = ['#ffffff', '#f37121', '#7cc4d3'];
const adminDots = (() => {
  const pen = (c, t, w = 0) => { c.fillStyle = c.strokeStyle = FT[t]; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };
  const box = (c, t, x, y, w, h, r = 8) => { pen(c, t); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const hole = (c, x, y, w, h, r = 4) => cut(c, () => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); });
  const disc = (c, t, x, y, r) => { pen(c, t); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
  const gap = (c, x, y, r) => cut(c, () => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); });
  const path = (c, t, w, ...p) => { pen(c, t, w); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const man = (c, t, x, y, k) => { cut(c, () => { c.beginPath(); c.arc(x, y, 18 * k, 0, 6.3); c.fill(); c.beginPath(); c.roundRect(x - 29 * k, y + 14 * k, 58 * k, 60 * k, 22 * k); c.fill(); }); disc(c, t, x, y, 14 * k); pen(c, t); c.beginPath(); c.roundRect(x - 25 * k, y + 19 * k, 50 * k, 36 * k, [22 * k, 22 * k, 3, 3]); c.fill(); };
  const star = (c, t, x, y, r) => { pen(c, t); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); };
  const tick = (x, y, k = 1) => c => path(c, 1, 9 * k, [x - 15 * k, y], [x - 4 * k, y + 11 * k], [x + 17 * k, y - 12 * k]);
  const SHAPE = {
    members: [c => { box(c, 0, 18, 24, 164, 106, 13); hole(c, 27, 33, 146, 88, 6); disc(c, 2, 62, 66, 15); pen(c, 2); c.beginPath(); c.roundRect(37, 85, 50, 26, [22, 22, 3, 3]); c.fill(); box(c, 0, 102, 52, 58, 8, 3); box(c, 2, 102, 68, 40, 8, 3); }, tick(134, 98)],
    messages: [c => { box(c, 0, 20, 26, 160, 104, 12); cut(c, () => { c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(22, 34); c.lineTo(100, 92); c.lineTo(178, 34); c.stroke(); c.beginPath(); c.moveTo(24, 126); c.lineTo(76, 78); c.moveTo(176, 126); c.lineTo(124, 78); c.stroke(); }); }, c => { gap(c, 172, 30, 23); disc(c, 1, 172, 30, 17); }],
    team: [c => { man(c, 2, 44, 66, 1.05); man(c, 2, 156, 66, 1.05); man(c, 0, 100, 46, 1.6); }, c => { gap(c, 138, 104, 24); disc(c, 1, 138, 104, 19); }],
    news: [c => { box(c, 0, 34, 12, 118, 126, 9); hole(c, 45, 24, 96, 10, 2); hole(c, 45, 84, 44, 8, 2); hole(c, 45, 99, 44, 8, 2); hole(c, 45, 114, 30, 8, 2); hole(c, 98, 84, 43, 40, 3); box(c, 2, 45, 42, 96, 34, 4); box(c, 2, 158, 40, 14, 98, 6); }, c => { pen(c, 1); c.save(); c.translate(126, 104); c.rotate(.75); c.fillRect(-8, -46, 16, 60); c.beginPath(); c.moveTo(-8, 18); c.lineTo(8, 18); c.lineTo(0, 32); c.fill(); c.restore(); }],
    bookings: [c => { box(c, 0, 28, 20, 144, 116, 12); hole(c, 37, 52, 126, 75, 5); box(c, 2, 56, 8, 11, 26, 5); box(c, 2, 133, 8, 11, 26, 5); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) box(c, 2, 46 + x * 23, 60 + y * 22, 14, 13, 3); }, c => { hole(c, 88, 78, 24, 23, 3); box(c, 1, 90, 80, 20, 19, 4); }],
    chatbot: [c => { box(c, 0, 42, 34, 116, 88, 30); hole(c, 55, 50, 90, 52, 20); box(c, 2, 26, 62, 11, 34, 5); box(c, 2, 163, 62, 11, 34, 5); path(c, 0, 6, [100, 34], [100, 18]); box(c, 2, 72, 128, 56, 12, 5); }, c => { disc(c, 1, 100, 13, 9); disc(c, 1, 79, 75, 10); disc(c, 1, 121, 75, 10); }],
    research: [c => { const N = [[100, 24], [46, 52], [154, 52], [46, 104], [154, 104], [100, 130]]; for (const a of N) for (const b of N) if (a < b) path(c, 2, 2.6, a, b); for (const [x, y] of N) { gap(c, x, y, 16); disc(c, 0, x, y, 12); } gap(c, 100, 78, 26); }, c => disc(c, 1, 100, 78, 21)],
    projects: [c => { box(c, 2, 26, 22, 70, 40, 9); cut(c, () => { c.beginPath(); c.roundRect(18, 38, 164, 100, 12); c.fill(); }); box(c, 0, 22, 42, 156, 92, 11); }, c => { cut(c, () => { c.lineWidth = 17; c.beginPath(); c.moveTo(70, 104); c.lineTo(94, 82); c.lineTo(110, 94); c.lineTo(138, 64); c.stroke(); }); path(c, 1, 8, [70, 104], [94, 82], [110, 94], [138, 64]); path(c, 1, 8, [122, 63], [139, 63], [139, 80]); }],
    services: [c => { star(c, 0, 88, 82, 66); star(c, 2, 156, 38, 27); }, c => star(c, 1, 152, 116, 20)],
    books: [c => { pen(c, 0); for (const s of [1, -1]) { c.save(); c.translate(100, 0); c.scale(s, 1); c.beginPath(); c.moveTo(5, 40); c.quadraticCurveTo(38, 18, 84, 30); c.lineTo(84, 118); c.quadraticCurveTo(38, 106, 5, 128); c.closePath(); c.fill(); cut(c, () => { for (let i = 0; i < 3; i++) { c.lineWidth = 6; c.beginPath(); c.moveTo(20, 60 + i * 17); c.quadraticCurveTo(44, 48 + i * 17, 70, 52 + i * 17); c.stroke(); } }); c.restore(); } box(c, 2, 24, 134, 152, 7, 3); }, c => { pen(c, 1); c.fillRect(132, 16, 16, 46); cut(c, () => { c.beginPath(); c.moveTo(130, 64); c.lineTo(140, 52); c.lineTo(150, 64); c.fill(); }); }],
    partners: [c => { const N = 9; for (let i = 0; i < N; i++) { const a = i / N * 6.283 - 1.57, x = 100 + Math.cos(a) * 78, y = 76 + Math.sin(a) * 58; path(c, 2, 3, [100, 76], [x, y]); } for (let i = 0; i < N; i++) { const a = i / N * 6.283 - 1.57, x = 100 + Math.cos(a) * 78, y = 76 + Math.sin(a) * 58; gap(c, x, y, 15); disc(c, i % 3 ? 0 : 2, x, y, 11); } gap(c, 100, 76, 29); }, c => disc(c, 1, 100, 76, 23)],
    labs: [c => { box(c, 0, 32, 14, 136, 92, 10); hole(c, 41, 23, 118, 74, 4); box(c, 2, 86, 106, 28, 16, 2); box(c, 2, 54, 122, 92, 11, 5); }, c => path(c, 1, 6, [50, 62], [74, 62], [86, 36], [104, 84], [116, 62], [150, 62])],
    users: [c => { box(c, 0, 46, 66, 108, 74, 13); cut(c, () => { c.beginPath(); c.arc(100, 96, 11, 0, 6.3); c.fill(); c.fillRect(95, 98, 10, 24); }); }, c => { pen(c, 1, 14); c.lineCap = 'butt'; c.beginPath(); c.moveTo(70, 62); c.lineTo(70, 44); c.arc(100, 44, 30, Math.PI, 0); c.lineTo(130, 62); c.stroke(); }],
    settings: [c => { for (const [y, x] of [[36, 134], [76, 66], [116, 118]]) { box(c, 0, 24, y - 5, 152, 10, 5); gap(c, x, y, 21); } }, c => { disc(c, 1, 134, 36, 15); disc(c, 1, 66, 76, 15); disc(c, 1, 118, 116, 15); }],
    chart: [c => { for (const [i, h] of [38, 62, 54, 88, 104].entries()) box(c, i % 2 ? 2 : 0, 26 + i * 31, 126 - h, 21, h, 4); box(c, 2, 18, 131, 164, 6, 3); }, c => path(c, 1, 7, [34, 70], [66, 46], [98, 54], [130, 22], [164, 12])],
    shield: [c => { pen(c, 0); const p = new Path2D('M100 8L158 28V72Q158 118 100 142Q42 118 42 72V28Z'); c.fill(p); cut(c, () => c.fill(new Path2D('M100 22L146 38V72Q146 108 100 128Q54 108 54 72V38Z'))); pen(c, 2); c.fill(new Path2D('M100 31L138 44V72Q138 102 100 119Q62 102 62 72V44Z')); }, c => { cut(c, () => { c.lineWidth = 19; c.beginPath(); c.moveTo(80, 74); c.lineTo(95, 90); c.lineTo(122, 58); c.stroke(); }); path(c, 1, 10, [80, 74], [95, 90], [122, 58]); }],
  };
  const RING = Object.fromEntries(Object.keys(SHAPE).map(k => [k, [100, 76]]));
  return dotMorph({ W: 200, H: 150, ST: 4, TONE: FT, SHAPE, RING });
})();

window.adminDots = adminDots;
