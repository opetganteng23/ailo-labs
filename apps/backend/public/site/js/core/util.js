// Dipakai bersama oleh semua halaman.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Unggahan lewat pengoptimal gambar Next.js: 1,26 MB menjadi sekitar 120 KB. SVG, GIF, dan gambar dari luar dipakai apa adanya.
const pic = (file, w) => file.startsWith('/') && !/\.(svg|gif)$/i.test(file) ? `/_next/image?url=${encodeURIComponent(file)}&w=${w}&q=75` : esc(file);
const teamUrl = slug => `/team/${encodeURIComponent(slug)}`;
const newsUrl = slug => `/news/${encodeURIComponent(slug)}`;
const projectUrl = slug => `/projects/${encodeURIComponent(slug)}`;
const serviceUrl = (slug, group) => `/services/${encodeURIComponent(slug)}${group ? `?g=${group}` : ''}`;
const bookUrl = slug => `/books?id=${encodeURIComponent(slug)}`;
const root = document.documentElement;
// Alamat form: hasilnya selalu { ok, data, error, duplicate }.
const NET = 'We could not reach the server. Check your connection and try again.';
const send = async (url, body) => {
  try {
    const form = body instanceof FormData, r = await fetch(url, { method: 'POST', headers: form ? {} : { 'Content-Type': 'application/json' }, body: form ? body : JSON.stringify(body) });
    const j = await r.json(); return { ok: r.ok && !!j.success, data: j.data, duplicate: !!j.duplicate, error: j.error || NET };
  } catch { return { ok: false, error: NET }; }
};
const upload = file => { const f = new FormData(); f.append('file', file); return send('/api/members/upload', f); };
const isStill = () => root.classList.contains('still');

// Animasi hanya berjalan saat elemennya terlihat dan animasi tidak dijeda.
function whileVisible(el, start, stop) {
  let seen = false, on = false;
  const sync = () => {
    const want = seen && !isStill();
    if (want === on) return;
    on = want; on ? start() : stop();
  };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
  watch.observe(el);
  addEventListener('stillchange', sync);
}
// Canvas responsif. draw(ctx, lebar, tinggi, waktu, selisihWaktu)
function animate(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, t = 0, last = 0, raf = 0;
  const once = dt => { if (w) { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, t, dt); } };
  const size = new ResizeObserver(() => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!raf) once(0);
  });
  size.observe(canvas);
  const frame = now => { const dt = Math.min(.04, (now - last) / 1000); last = now; t += dt; once(dt); raf = requestAnimationFrame(frame); };
  whileVisible(canvas, () => { last = performance.now(); raf = requestAnimationFrame(frame); }, () => { cancelAnimationFrame(raf); raf = 0; });
  return () => once(0);
}
// Pengatur waktu yang ikut berhenti saat tidak terlihat atau dijeda.
function every(el, ms, fn) {
  let id = 0;
  whileVisible(el, () => { id = setInterval(fn, ms); }, () => clearInterval(id));
  return () => { if (id) { clearInterval(id); } fn = () => {}; };
}

// Nama dan gelar belakang dipisah supaya judul mudah dibaca.
const cutName = full => { const k = full.indexOf(','); return k < 0 ? [full, ''] : [full.slice(0, k).replace(/([a-z]{3,})\.$/, '$1'), full.slice(k + 1).trim()]; };
// Cari anggota tim dari namanya, dengan atau tanpa gelar.
const bare = full => cutName(full)[0].replace(/^((Assoc|Prof|Dr|Ir|Capt)\.\s*)+/g, '').trim();
const member = name => { const b = bare(name).toLowerCase(); return TEAM.find(t => bare(t[2]).toLowerCase() === b); };
// Istilah minat disamakan: "NLP & RAG" cocok dengan "Natural Language Processing".
const SAME = { 'natural language processing': 'nlp', 'retrieval-augmented generation': 'rag', 'reinforcement learning': 'rl' };
const terms = s => s.toLowerCase().split(' & ').map(x => SAME[x.trim()] || x.trim());
const TERM = { nlp: 'NLP', rag: 'RAG', rl: 'Reinforcement Learning', 'applied ml': 'Applied ML', 'smart campus': 'Smart Campus' };
// Nama tampilan sebuah istilah: ejaan yang dipakai di profil.
const termName = x => TERM[x] || (typeof PROFILES === 'undefined' ? x : Object.values(PROFILES).flatMap(p => p.interests || []).find(i => i.toLowerCase() === x) || x).replace(/^./, c => c.toUpperCase());

// Tombol jeda untuk halaman selain halaman utama; pilihannya sama di semua halaman.
if ($('.tools .motion') && !$('#hero, .hero')) {
  let saved = null;
  try { saved = localStorage.getItem('ailo-still'); } catch {}
  const set = v => { root.classList.toggle('still', v); $('.tools .motion').textContent = v ? 'Play motion' : 'Pause motion'; dispatchEvent(new Event('stillchange')); };
  set(saved === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : saved === '1');
  $('.tools .motion').addEventListener('click', () => { const v = !isStill(); set(v); try { localStorage.setItem('ailo-still', v ? '1' : '0'); } catch {} });
}
for (const ev of ['pageswap', 'pagereveal']) addEventListener(ev, e => { if (isStill()) e.viewTransition?.skipTransition(); });

// Header halaman dalam ikut saat digulir dan memadat sedikit.
if ($('#top-bar') && !$('#hero, .hero')) { const f = () => $('#top-bar').classList.toggle('solid', scrollY > 24); addEventListener('scroll', f, { passive: true }); f(); }

// Menu ponsel untuk halaman dalam, isinya sama dengan navigasi di header.
if (!$('#menu') && $('#top-bar nav')) {
  const b = document.createElement('button'), d = document.createElement('dialog');
  b.type = 'button'; b.className = 'icon burger'; b.setAttribute('aria-label', 'Menu'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>';
  d.id = 'menu'; d.setAttribute('aria-label', 'Menu');
  d.innerHTML = `<button class="icon" type="button" aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><nav aria-label="Mobile">${$('#top-bar nav').innerHTML}</nav>`;
  $('.tools').append(b); document.body.append(d);
  b.addEventListener('click', () => d.showModal());
  d.addEventListener('click', e => { if (e.target.closest('button, a')) d.close(); });
}
