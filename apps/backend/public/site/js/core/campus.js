// Gedung kampus Jakarta dan Bandung dari titik-titik (perlu dots.js).
const campusDots = (() => {
  const W = 240, H = 152, ST = 3.1;
  const TONE = ['#ffffff', '#f37121', '#7cc4d3', '#22a9c9'];
  const line = (c, w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  // Lapisan pertama badan gedung, lapisan kedua bagian yang mengunci di akhir.
  const SHAPE = {
    jakarta: [c => {
      const box = (t, x, y, w, h, gap = 3) => { if (gap) cut(c, () => c.fillRect(x - gap, y - gap, w + gap * 2, h + gap * 2)); c.fillStyle = TONE[t]; c.fillRect(x, y, w, h); };
      box(2, 8, 60, 52, 60, 0); box(2, 180, 60, 52, 60, 0);
      cut(c, () => { c.fillRect(20, 68, 22, 13); c.fillRect(198, 68, 22, 13); });
      box(1, 65, 57, 110, 63);
      cut(c, () => { c.lineJoin = 'miter'; line(c, 4.5, [84, 122], [84, 67], [156, 67], [156, 122]); c.fillRect(107, 73, 26, 8); });
      box(0, 2, 91, 236, 6.5);
      for (const x of [13, 41, 69, 164, 192, 220]) box(0, x, 97, 7, 24, 2.6);
      cut(c, () => c.fillRect(88, 84, 64, 38));
      box(1, 108, 102, 24, 19, 0); cut(c, () => c.fillRect(118.4, 101, 3.2, 21));
      c.fillStyle = TONE[0]; c.beginPath(); c.roundRect(87, 86, 66, 11, 5); c.fill(); c.fillRect(92, 96, 7.5, 28); c.fillRect(140.5, 96, 7.5, 28);
      c.fillStyle = TONE[2]; c.fillRect(0, 128, 240, 6.5); c.fillStyle = TONE[3]; c.fillRect(22, 138, 196, 3.5); c.fillRect(58, 145, 124, 3.5);
    }, c => { c.fillStyle = TONE[1]; for (let x = 13; x < 232; x += 17.85) { c.beginPath(); c.arc(x, 54, 7.4, Math.PI, 0); c.fill(); } }],
    bandung: [c => {
      const shape = (t, d, gap = 6) => { const p = new Path2D(d); if (gap) cut(c, () => { c.lineWidth = gap; c.lineJoin = 'round'; c.stroke(p); c.fill(p); }); c.fillStyle = TONE[t]; c.fill(p); };
      // Menara kaca, gedung bertingkat, lalu Rektorat di depan
      shape(3, 'M203 14Q203 7 217 7Q231 7 231 14V92H203Z', 0); cut(c, () => { for (let y = 20; y < 90; y += 9.3) c.fillRect(200, y, 34, 2.9); });
      shape(2, 'M124 24H196V92H124Z'); cut(c, () => { for (let y = 32; y < 90; y += 9.3) { c.fillRect(129, y, 40, 3.2); c.fillRect(182, y, 10, 3.2); } }); c.fillStyle = TONE[1]; c.fillRect(124, 20, 72, 4.5);
      shape(0, 'M12 78L80 66V128Q32 126 12 112Z'); cut(c, () => { for (const x of [22, 36, 50, 64]) c.fillRect(x, 84 - (x - 22) * .09, 6.2, 33 + (x - 22) * .1); });
      shape(0, 'M156 66L194 60V112L156 122Z'); cut(c, () => { for (const x of [164, 178]) c.fillRect(x, 74, 6.2, 34); });
      shape(3, 'M83 64H153V122Q118 140 83 130Z'); cut(c, () => { c.fillRect(83, 77, 70, 3); for (let i = 1; i < 5; i++) { c.lineWidth = 2.7; c.beginPath(); c.moveTo(82, 80 + i * 10); c.quadraticCurveTo(118, 82 + i * 11.4, 154, 79 + i * 8.7); c.stroke(); } for (let x = 95; x < 150; x += 11.6) c.fillRect(x, 78, 2.7, 60); });
      cut(c, () => c.fillRect(83, 63, 70, 15));
      c.strokeStyle = TONE[1]; c.lineCap = 'butt'; line(c, 5, [10, 72.5], [80, 60]); line(c, 5, [156, 60], [196, 53.5]);
      // Pepohonan
      for (const [x, y, r] of [[14, 128, 9], [34, 137, 10], [57, 142, 8], [172, 133, 9], [191, 126, 10], [211, 117, 11], [229, 108, 9], [231, 129, 9], [212, 139, 9]]) shape(3, `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`, 4);
    }, c => { c.fillStyle = TONE[1]; c.fillRect(82, 55, 72, 5.4); }],
  };
  const NAMES = { jakarta: 'Gedung Telkom University Jakarta dari titik-titik', bandung: 'Gedung Rektorat Telkom University Bandung dari titik-titik' };
  const SIGN = {
    jakarta: c => {
      c.save(); c.translate(57, 22); c.scale(.4, .4); c.fillStyle = TONE[1]; c.fill(new Path2D('M0 0Q8-3 15 3Q22-3 30 0V11Q22 8 15 13Q8 8 0 11Z'));
      c.fillStyle = '#fff'; c.fill(new Path2D('M0 16L8 18V31Q8 39 15 39Q22 39 22 31V18L30 16V32Q30 49 15 49Q0 49 0 32Z')); c.restore();
      c.font = '600 14px Poppins, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('Telkom University', 74, 38);
    },
    bandung: c => { c.font = '700 12.5px Poppins, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(window.t('REKTORAT'), 118, 75); },
  };
  const RING = { jakarta: [120, 108], bandung: [118, 104] };
  return dotMorph({ W, H, ST, TONE, SHAPE, NAMES, SIGN, RING, GAP: { bandung: [79, 51, 78, 12] } });
})();

window.campusDots = campusDots;
