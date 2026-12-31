// Gambar titik untuk buku (perlu dots.js). Bentuk sampul: flow, screen, chip, network, page. Bentuk panggung: open, stack, idea.
const bookDots = (() => {
  const kit = T => {
    const pen = (c, t, w = 0) => { c.fillStyle = c.strokeStyle = T[t]; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };
    const box = (c, t, x, y, w, h, r = 8) => { pen(c, t); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const hole = (c, x, y, w, h, r = 4) => cut(c, () => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); });
    const disc = (c, t, x, y, r) => { pen(c, t); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
    const gap = (c, x, y, r) => cut(c, () => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); });
    const path = (c, t, w, ...p) => { pen(c, t, w); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    const diamond = (c, t, x, y, r) => { pen(c, t); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 1.25, y); c.lineTo(x, y + r); c.lineTo(x - r * 1.25, y); c.closePath(); c.fill(); };
    // Halaman buku terbuka; dy menggeser ke bawah.
    const leaves = (c, dy) => { for (const s of [1, -1]) { c.save(); c.translate(100, dy); c.scale(s, 1); pen(c, 0); c.beginPath(); c.moveTo(4, 38); c.quadraticCurveTo(36, 20, 90, 24); c.lineTo(90, 108); c.quadraticCurveTo(36, 104, 4, 122); c.closePath(); c.fill(); cut(c, () => { c.beginPath(); c.moveTo(13, 46); c.quadraticCurveTo(40, 32, 81, 34); c.lineTo(81, 98); c.quadraticCurveTo(40, 94, 13, 108); c.closePath(); c.fill(); }); for (const [y, w] of [[52, 72], [69, 72], [86, 54]]) { pen(c, 2, 7); c.beginPath(); c.moveTo(24, y + 4); c.lineTo(w, y); c.stroke(); } c.restore(); } };
    return {
      flow: [c => { path(c, 2, 6, [100, 30], [100, 74]); path(c, 2, 6, [100, 78], [40, 78], [40, 122]); path(c, 2, 6, [100, 78], [160, 78], [160, 122]); box(c, 0, 68, 8, 64, 30, 9); box(c, 0, 10, 112, 60, 30, 9); box(c, 0, 130, 112, 60, 30, 9); cut(c, () => { c.beginPath(); c.moveTo(100, 44); c.lineTo(146, 78); c.lineTo(100, 112); c.lineTo(54, 78); c.closePath(); c.fill(); }); }, c => diamond(c, 1, 100, 78, 27)],
      screen: [c => { box(c, 0, 14, 8, 172, 112, 12); hole(c, 24, 18, 152, 92, 5); box(c, 2, 34, 28, 58, 34, 5); box(c, 2, 34, 74, 58, 9, 3); box(c, 2, 34, 90, 40, 9, 3); box(c, 0, 74, 128, 52, 13, 4); }, c => { const p = new Path2D('M116 38L116 98L131 85L141 106L153 100L143 80L162 78Z'); cut(c, () => { c.lineWidth = 9; c.stroke(p); }); pen(c, 1); c.fill(p); }],
      chip: [c => { for (const v of [48, 75, 102]) { path(c, 2, 7, [22, v], [178, v]); path(c, 2, 7, [v + 25, 4], [v + 25, 146]); } hole(c, 42, 17, 116, 116, 16); box(c, 0, 49, 24, 102, 102, 14); hole(c, 62, 37, 76, 76, 7); }, c => { path(c, 1, 9, [76, 92], [90, 57], [104, 92]); path(c, 1, 8, [122, 58], [122, 92]); }],
      network: [c => { const L = [[24, [40, 75, 110]], [76, [22, 57, 93, 128]], [128, [40, 75, 110]]]; for (let i = 0; i < 2; i++) for (const a of L[i][1]) for (const b of L[i + 1][1]) path(c, 2, 2.2, [L[i][0], a], [L[i + 1][0], b]); for (const a of L[2][1]) path(c, 2, 2.2, [128, a], [178, 75]); for (const [x, ys] of L) for (const y of ys) { gap(c, x, y, 14); disc(c, 0, x, y, 11); } gap(c, 178, 75, 19); }, c => disc(c, 1, 178, 75, 15)],
      page: [c => { box(c, 0, 48, 6, 104, 138, 10); hole(c, 58, 16, 84, 118, 5); for (const [i, w] of [62, 62, 44].entries()) box(c, 2, 69, 66 + i * 19, w, 9, 3); }, c => { box(c, 1, 69, 27, 62, 26, 5); }],
      open: [c => { leaves(c, 20); box(c, 2, 14, 142, 172, 6, 3); }, c => { pen(c, 1); c.beginPath(); c.moveTo(128, 20); c.lineTo(150, 20); c.lineTo(150, 80); c.lineTo(139, 69); c.lineTo(128, 80); c.closePath(); cut(c, () => { c.lineWidth = 8; c.stroke(); }); pen(c, 1); c.fill(); }],
      stack: [c => { box(c, 0, 22, 112, 156, 30, 7); hole(c, 38, 122, 128, 10, 3); box(c, 2, 38, 78, 132, 28, 7); hole(c, 50, 87, 96, 9, 3); box(c, 0, 28, 46, 138, 26, 7); hole(c, 44, 54, 110, 9, 3); }, c => { pen(c, 1); c.save(); c.translate(102, 24); c.rotate(-.09); c.beginPath(); c.roundRect(-58, -12, 116, 23, 6); c.fill(); c.restore(); }],
      idea: [c => { pen(c, 0); c.beginPath(); c.arc(100, 58, 44, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(72, 82); c.lineTo(128, 82); c.lineTo(119, 112); c.lineTo(81, 112); c.closePath(); c.fill(); gap(c, 100, 57, 33); box(c, 2, 81, 118, 38, 8, 3); box(c, 2, 86, 131, 28, 8, 3); for (const [a, b, x, y] of [[34, 58, 20, 58], [166, 58, 180, 58], [52, 14, 42, 6], [148, 14, 158, 6]]) path(c, 2, 7, [a, b], [x, y]); }, c => path(c, 1, 8, [84, 58], [94, 70], [106, 54], [116, 66])],
    };
  };
  const RING = { flow: [100, 78], screen: [138, 74], chip: [100, 75], network: [178, 75], page: [100, 40], open: [139, 50], stack: [100, 24], idea: [100, 58] };
  const TONES = { deep: ['#ffffff', '#f37121', '#7cc4d3'], light: ['#00495a', '#f37121', '#4a9aac'], orange: ['#00303c', '#ffffff', '#00495a'] };
  const made = {};
  return (canvas, tone = 'deep') => {
    const show = (made[tone] ||= (T => dotMorph({ W: 200, H: 150, ST: 4.5, TONE: T, SHAPE: kit(T), RING }))(TONES[tone]))(canvas);
    return fig => show(RING[fig] ? fig : 'page');
  };
})();
