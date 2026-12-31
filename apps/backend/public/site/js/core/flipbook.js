// Pembaca buku: PDF dibuka seperti buku sungguhan, halamannya dibalik dengan klik, tarikan, panah, atau bilah posisi.
// readBook({ title, pdf }) dengan pdf berupa alamat berkas. Pembaca PDF: pdf.js (Mozilla), dimuat hanya saat buku dibuka.
const PDFJS = '/site/vendor/pdfjs-4.10.38/';
const openPdf = async (src, onload) => {
  const lib = await import(`${PDFJS}build/pdf.min.mjs`);
  lib.GlobalWorkerOptions.workerSrc = `${PDFJS}build/pdf.worker.min.mjs`;
  const job = lib.getDocument({ ...(typeof src === 'string' ? { url: src } : { data: await src.arrayBuffer() }), cMapUrl: `${PDFJS}cmaps/`, cMapPacked: true, standardFontDataUrl: `${PDFJS}standard_fonts/`, isEvalSupported: false });
  if (onload) job.onProgress = p => p.total && onload(Math.min(1, p.loaded / p.total));
  return job.promise;
};
// Gambar satu halaman ke kanvas berukuran tetap, supaya semua lembar sama besar.
const pdfPage = async (pdf, n, w, h) => {
  const page = await pdf.getPage(n), v = page.getViewport({ scale: 1 }), k = Math.min(w / v.width, h / v.height), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = w; c.height = h; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  const vp = page.getViewport({ scale: k, offsetX: (w - v.width * k) / 2, offsetY: (h - v.height * k) / 2 });
  await page.render({ canvasContext: x, viewport: vp }).promise; page.cleanup();
  return c;
};

const readBook = b => {
  const d = document.createElement('dialog'), N = 20, ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const LOUD = 'M4 9.500v5h3.500L12 18V6L7.500 9.500zM15 9.500a4 4 0 0 1 0 5M17.500 7a8 8 0 0 1 0 10', MUTE = 'M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 10l5 5M20.500 10l-5 5';
  d.className = 'fb'; d.setAttribute('aria-label', b.title);
  d.innerHTML = `<header><b lang="id">${esc(b.title)}</b><button type="button" data-f="zoom" aria-label="Zoom in" aria-pressed="false">${ic('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 20 20M10.500 7.500v6M7.500 10.500h6')}</button><button type="button" data-f="sound" aria-label="Page sound"></button><button type="button" data-f="full" aria-label="Full screen">${ic('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}</button><a href="${esc(b.pdf)}" target="_blank" rel="noopener" aria-label="Open the PDF in a new tab" title="Open the PDF">${ic('M12 4v11M7.500 11 12 15.500 16.500 11M5 19.500h14')}</a><button type="button" data-f="close" aria-label="Close book">${ic('m6 6 12 12M18 6 6 18')}</button></header>
    <div class="fb-stage" tabindex="-1"><div class="fb-pad"><div class="fb-book" hidden><div class="fb-pg l"><canvas></canvas></div><div class="fb-pg r"><canvas></canvas></div><div class="fb-leaf" hidden></div></div></div><p class="fb-wait" role="status">Opening the book</p></div>
    <button type="button" class="fb-go p" data-f="prev" aria-label="Previous page" hidden>${ic('m14.500 5-7 7 7 7')}</button><button type="button" class="fb-go n" data-f="next" aria-label="Next page" hidden>${ic('m9.500 5 7 7-7 7')}</button>
    <footer hidden><input type="range" min="0" value="0" aria-label="Page"><span aria-live="polite"></span></footer>`;
  document.body.append(d); d.showModal(); $('.fb-stage', d).focus(); root.style.overflow = 'hidden';
  const stage = $('.fb-stage', d), book = $('.fb-book', d), leaf = $('.fb-leaf', d), [L, R] = $$('.fb-pg', d), bar = $('input', d), say = $('footer span', d), wait = $('.fb-wait', d), go = $$('.fb-go', d);
  let pdf, total = 0, ratio = .7, two = true, at = 0, W = 0, H = 0, zoom = 1, turn = null, cache = new Map(), alive = true, loud = true, ac = null;
  try { loud = localStorage.getItem('ailo-page-sound') !== '0'; } catch {}

  /* ----- lembar ----- */
  leaf.innerHTML = Array.from({ length: N }, () => '<div class="fb-s"><canvas></canvas><i></i><canvas class="bk"></canvas><i class="bk"></i>').join('') + '</div>'.repeat(N);
  const strips = $$('.fb-s', leaf);
  const last = () => two ? Math.floor(total / 2) : total - 1;
  const left = s => two && s > 0 ? 2 * s : 0, right = s => two ? 2 * s + 1 <= total ? 2 * s + 1 : 0 : s + 1;
  const px = () => { const k = Math.min(devicePixelRatio || 1, 2, 2400 / W); return [Math.round(W * k), Math.round(H * k)]; };
  const get = n => {
    if (!n || n > total) return Promise.resolve(null);
    const [w, h] = px(), key = `${n}@${w}`;
    if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
    const v = pdfPage(pdf, n, w, h).catch(() => null); cache.set(key, v);
    if (cache.size > 14) cache.delete(cache.keys().next().value);
    return v;
  };
  // Tampilkan satu halaman. Halaman lama tetap terlihat sampai yang baru siap.
  const paint = async (el, n) => {
    el.dataset.n = n; el.classList.toggle('off', !n); if (!n) return;
    const src = await get(n); if (!src || +el.dataset.n !== n) return;
    const c = $('canvas', el); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
  };
  const shift = s => { const none = two && (!left(s) ? -1 : !right(s) ? 1 : 0); book.style.setProperty('--x', `${none * W / 2}px`); };
  const info = () => {
    const l = left(at), r = right(at); bar.max = last(); bar.value = at; bar.style.setProperty('--p', `${last() ? at / last() * 100 : 100}%`);
    const t = l && r ? `${l}–${r}` : `${l || r}`; bar.setAttribute('aria-valuetext', `Page ${t} of ${total}`); say.textContent = `${t} / ${total}`;
    go[0].hidden = !at; go[1].hidden = at >= last();
    const done = total > 1 ? at / Math.max(1, last()) : 0, thick = Math.min(9, 2 + total / 24); book.style.setProperty('--el', two ? `${done * thick}px` : '0px'); book.style.setProperty('--er', `${(1 - done) * thick}px`);
  };
  const rest = () => { leaf.hidden = true; shift(at); info(); const all = [paint(L, left(at)), paint(R, right(at))]; Promise.all(all).then(() => alive && [at + 1, at - 1].forEach(s => { if (s >= 0 && s <= last()) { get(left(s)); get(right(s)); } })); return Promise.all(all); };

  /* ----- membalik ----- */
  const slice = (front, back) => strips.forEach((s, i) => {
    const [a, z] = $$(':scope>canvas', s), w = (front || back).width, h = (front || back).height, x0 = Math.round(w * i / N), x1 = Math.round(w * (i + 1) / N);
    for (const [c, src, x] of [[a, front, x0], [z, back, w - x1]]) { c.width = x1 - x0; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, h); if (src) g.drawImage(src, x, 0, x1 - x0, h, 0, 0, x1 - x0, h); }
  });
  // p: 0 = rebah di kanan, 1 = rebah di kiri. Kertas melengkung di tengah jalan, ujungnya tertinggal.
  const pose = (p, dir) => {
    const bend = Math.sin(Math.PI * p) * 74 / N * dir, first = -180 * p - bend * (N - 1) / 2;
    // Bayangan menyambung dari satu lajur ke lajur berikutnya, jadi lengkungnya halus.
    const dark = i => (.36 * (1 - Math.abs(Math.cos((first + bend * i) * Math.PI / 180)))).toFixed(3);
    strips.forEach((s, i) => { s.style.transform = `rotateY(${i ? bend : first}deg)`; const a = dark(i - .5), z = dark(i + .5); $$(':scope>i', s).forEach((x, k) => { x.style.background = `linear-gradient(${k ? 270 : 90}deg,rgb(0 32 42/${a}),rgb(0 32 42/${z}))`; }); });
  };
  const rustle = () => {
    if (!loud) return;
    try {
      ac ||= new AudioContext(); const n = ac.sampleRate * .42 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), a = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const t = i / n; a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 1.6 * (.55 + .45 * Math.sin(t * 46 + Math.random())); }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1500, ac.currentTime); f.frequency.linearRampToValueAtTime(4200, ac.currentTime + .36); g.gain.value = .11; s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  };
  // Siapkan lembar dari posisi sekarang ke posisi to; hasilnya bisa digerakkan oleh animasi atau tarikan.
  const lift = async to => {
    const from = at, dir = to > from ? 1 : -1, lo = dir > 0 ? from : to, hi = dir > 0 ? to : from, me = turn = { to, dir, p: dir > 0 ? 0 : 1, raf: 0, ready: false };
    const [f, k] = await Promise.all([get(right(lo)), get(left(hi))]);
    if (turn !== me || !alive) return null;
    slice(f || k, two ? k : null); pose(me.p, dir); leaf.hidden = false;
    // Alas di bawah lembar: halaman yang akan terlihat setelah lembar lewat.
    await Promise.all(two ? [dir > 0 ? paint(R, right(hi)) : null, dir < 0 ? paint(L, left(lo)) : null] : [paint(R, right(hi))]);
    if (turn !== me || !alive) return null;
    me.ready = true; return me;
  };
  const land = (me, ok) => new Promise(done => {
    const end = (me.dir > 0) === ok ? 1 : 0, p0 = me.p, t0 = performance.now(), ms = isStill() ? 0 : Math.max(180, 850 * Math.abs(end - p0));
    if (ok) { rustle(); shift(me.to); }
    me.finish = () => { cancelAnimationFrame(me.raf); if (turn !== me) return; if (ok) at = me.to; turn = null; pose(end, me.dir); rest().then(done); };
    const step = now => { const t = ms ? Math.min(1, (now - t0) / ms) : 1, e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; me.p = p0 + (end - p0) * e; pose(me.p, me.dir); t < 1 ? me.raf = requestAnimationFrame(step) : me.finish(); };
    me.raf = requestAnimationFrame(step);
  });
  let want = null;                                          // tujuan terakhir bila tombol ditekan saat halaman masih disiapkan
  const flip = async to => {
    to = Math.max(0, Math.min(last(), to)); if (!total) return;
    if (turn) { if (!turn.finish) { want = to; return; } turn.finish(); }
    if (to === at) return;
    const me = await lift(to); if (me) await land(me, true);
    if (want !== null && !turn) { const w = want; want = null; await flip(w); }
  };
  const step = n => flip((want ?? turn?.to ?? at) + n);

  /* ----- ukuran ----- */
  const layout = () => {
    if (!pdf || !alive) return;
    const w = stage.clientWidth, h = stage.clientHeight, page = two ? Math.max(1, 2 * at) : at + 1, arrows = w > 700 ? 150 : 28;
    two = w > 700 && w > h * .95 && total > 1;
    if (turn) { cancelAnimationFrame(turn.raf); turn = null; } want = null;
    at = two ? Math.floor(page / 2) : page - 1; at = Math.min(at, last());
    H = Math.min(h - 28, (w - arrows) / (two ? 2 : 1) / ratio) * zoom; W = Math.floor(H * ratio); H = Math.floor(H);
    d.classList.toggle('one', !two); d.classList.toggle('big', zoom > 1);
    for (const [k, v] of [['--w', `${W}px`], ['--h', `${H}px`]]) book.style.setProperty(k, v);
    rest();
  };
  const setZoom = v => { zoom = v; $('[data-f=zoom]', d).setAttribute('aria-pressed', v > 1); $('[data-f=zoom]', d).setAttribute('aria-label', v > 1 ? 'Zoom out' : 'Zoom in'); layout(); stage.scrollTo(Math.max(0, (stage.scrollWidth - stage.clientWidth) / 2), 0); };
  const setSound = () => { const x = $('[data-f=sound]', d); x.innerHTML = ic(loud ? LOUD : MUTE); x.setAttribute('aria-pressed', loud); };
  setSound();

  /* ----- kendali ----- */
  const act = {
    prev: () => step(-1), next: () => step(1), zoom: () => setZoom(zoom > 1 ? 1 : 1.9), close: () => d.close(),
    sound: () => { loud = !loud; try { localStorage.setItem('ailo-page-sound', loud ? '1' : '0'); } catch {} setSound(); if (loud) rustle(); },
    full: () => document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.().catch(() => {}),
  };
  d.addEventListener('click', e => { const x = e.target.closest('[data-f]'); if (x) act[x.dataset.f](); });
  d.addEventListener('keydown', e => {
    if (e.target === bar && /^Arrow|Home|End/.test(e.key)) e.preventDefault();
    const k = { ArrowRight: () => step(1), PageDown: () => step(1), ArrowLeft: () => step(-1), PageUp: () => step(-1), Home: () => flip(0), End: () => flip(last()) }[e.key];
    if (k && !e.repeat) { e.preventDefault(); k(); }
  });
  bar.addEventListener('input', () => { say.textContent = `${left(+bar.value) || right(+bar.value)} / ${total}`; bar.style.setProperty('--p', `${bar.value / Math.max(1, last()) * 100}%`); });
  bar.addEventListener('change', () => flip(+bar.value).then(info));
  // Tarik ujung halaman, atau klik untuk membalik.
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (zoom > 1 && !e.button && e.pointerType === 'mouse') { const x = e.clientX + stage.scrollLeft, y = e.clientY + stage.scrollTop, mv = v => stage.scrollTo(x - v.clientX, y - v.clientY); book.setPointerCapture(e.pointerId); book.addEventListener('pointermove', mv); book.addEventListener('lostpointercapture', () => book.removeEventListener('pointermove', mv), { once: true }); return; }
    if (e.button || zoom > 1 || turn && !turn.finish) return;
    turn?.finish(); const box = book.getBoundingClientRect(), fwd = two ? e.clientX > box.left + box.width / 2 : e.clientX > box.left + box.width * .3, to = at + (fwd ? 1 : -1);
    if (to < 0 || to > last()) return;
    drag = { x: e.clientX, y: e.clientY, now: e.clientX, to, dir: fwd ? 1 : -1, t: performance.now(), me: null, id: e.pointerId }; book.setPointerCapture(e.pointerId);
  });
  book.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const g = drag; g.now = e.clientX;
    if (!g.me && Math.abs(g.now - g.x) > 6) { g.me = lift(g.to); g.me.then(m => { g.ready = m; }); }
    if (g.ready) { const v = Math.max(0, Math.min(1, (g.x - g.now) * g.dir / (W * (two ? 1.8 : 1)))); g.ready.p = g.dir > 0 ? v : 1 - v; pose(g.ready.p, g.dir); }
  });
  const drop = async e => {
    if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null;
    if (!g.me) { if (e.type === 'pointerup') flip(g.to); return; }
    const m = await g.me; if (!m) return; const far = (g.x - g.now) * g.dir / W; land(m, e.type === 'pointerup' && (far > .45 || far > .08 && performance.now() - g.t < 320));
  };
  book.addEventListener('pointerup', drop); book.addEventListener('pointercancel', drop);
  const size = new ResizeObserver(layout);
  d.addEventListener('close', () => { alive = false; size.disconnect(); if (turn) cancelAnimationFrame(turn.raf); pdf?.destroy(); ac?.close(); d.remove(); root.style.overflow = ''; });

  openPdf(b.pdf, p => { wait.textContent = `Opening the book ${Math.round(p * 100)}%`; }).then(async p => {
    if (!alive) { p.destroy(); return; }
    pdf = p; total = p.numPages; const v = (await p.getPage(1)).getViewport({ scale: 1 }); ratio = v.width / v.height;
    layout(); await get(1); if (!alive) return; wait.remove(); book.hidden = $('footer', d).hidden = false; size.observe(stage);
  }).catch(() => { if (!alive) return; wait.innerHTML = `This book could not be opened here. <a href="${esc(b.pdf)}" target="_blank" rel="noopener">Open the PDF</a>`; });
  return d;
};
