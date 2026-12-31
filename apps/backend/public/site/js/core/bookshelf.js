// Rak buku: punggung buku berjajar, buku yang dipilih berputar memperlihatkan sampulnya. Dipakai beranda dan /books.
// bookshelf(el, { books, at, auto, onpick }) mengembalikan { set(daftar), pick(i) }.
const bookshelf = (el, { books, at = 0, auto = false, onpick } = {}) => {
  const TONE = ['deep', 'orange', 'light', 'deep night'], ARROW = '<path d="m9.500 6 6 6-6 6"/>';
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  if (!books.length) {
    el.classList.add('bare');
    el.innerHTML = '<div class="bk-info"><p class="bk-sub">New titles by our lecturers and researchers will appear here.</p><p class="bk-acts"><a class="btn dark" href="/team">Meet the team</a></p></div><canvas aria-hidden="true"></canvas>';
    bookDots($('canvas', el), 'light')('open');
    return { set() {}, pick() {} };
  }
  el.innerHTML = `<div class="bk-info" aria-live="polite"></div>
    <div class="bk-side"><div class="bk-row" role="group" aria-label="Books"></div>
    <div class="bk-nav" hidden><button type="button" aria-label="Previous book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg></button><span></span><button type="button" aria-label="Next book">${icon(ARROW)}</button></div></div>`;
  const info = $('.bk-info', el), rail = $('.bk-row', el), nav = $('.bk-nav', el);
  let list = [], stop = () => {};
  const who = slug => TEAM.find(t => t[0] === slug);
  // Buku tetap memakai warna yang sama walau daftarnya disaring.
  const look = b => TONE[books.indexOf(b) % TONE.length];
  const about = b => {
    const by = b.by.map(who).filter(Boolean);
    const go = b.pdf ? '<button type="button" class="btn dark" data-read>Read the book</button>' : b.url ? `<a class="btn dark" href="${esc(b.url)}" target="_blank" rel="noopener">Open book page<span class="sr"> (new tab)</span></a>` : '';
    return `<p class="bk-year">${b.year}</p><h3 lang="id">${esc(b.title)}</h3>${b.sub ? `<p class="bk-sub" lang="id">${esc(b.sub)}</p>` : ''}${b.text ? `<p class="bk-text" lang="id">${esc(b.text)}</p>` : ''}
      <div class="bk-acts">${go}${by.map(t => `<a class="bk-by" href="${teamUrl(t[0])}"><img src="${pic(t[1], 128)}" alt="" loading="lazy"><span><b>${esc(bare(t[2]))}</b>Author</span></a>`).join('')}${b.also?.length ? `<span class="bk-also">${by.length ? 'with ' : ''}${esc(b.also.join(', '))}</span>` : ''}</div>`;
  };
  const face = b => `<span class="bk-cover">${b.img ? `<img src="${esc(b.img)}" alt="">` : `<canvas></canvas><b>${esc(b.title)}</b>`}</span>`;
  const show = (i, move = true) => {
    at = i;
    const b = list[i], all = $$('.bk', rail);
    all.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', k === i); x.dataset.open = k === i && b.pdf ? 'y' : ''; });
    info.innerHTML = about(b); info.classList.remove('in'); void info.offsetWidth; info.classList.add('in');
    const c = $('canvas', all[i]);
    if (c) (c.show ||= bookDots(c, look(b).split(' ')[0]))(b.fig || 'page');
    $('span', nav).textContent = `${i + 1} of ${list.length}`;
    const [p, n] = $$('button', nav); p.disabled = !i; n.disabled = i === list.length - 1;
    // Rak digeser setelah lebar buku selesai berubah.
    if (move) setTimeout(() => { if (list[at] !== b) return; const x = all[i]; rail.scrollTo({ left: x.offsetLeft - (rail.clientWidth - x.offsetWidth) / 2, behavior: isStill() ? 'auto' : 'smooth' }); }, isStill() ? 0 : 420);
    onpick?.(b);
  };
  // Judul punggung yang tidak muat dua baris dipotong per kata.
  const trim = () => $$('.bk-spine b', rail).forEach((x, k) => { const w = list[k].title.split(' '); x.textContent = list[k].title; while (w.length > 1 && x.scrollWidth > x.clientWidth + 1) { w.pop(); x.textContent = w.join(' ') + '…'; } });
  const fit = () => { trim(); nav.hidden = list.length < 2 || rail.scrollWidth <= rail.clientWidth + 2 && list.length < 9; };
  const set = (next, i = 0) => {
    list = next;
    el.classList.toggle('none', !list.length);
    rail.innerHTML = list.map((b, k) => `<button type="button" class="bk ${look(b)}" data-k="${k}" style="--v:${[1, .93, .97, .9, .95][books.indexOf(b) % 5]};--i:${Math.min(k, 14)}" aria-label="${esc(b.title)}, ${b.year}"><span class="bk-3d"><span class="bk-spine"><b>${esc(b.title)}</b></span>${face(b)}</span></button>`).join('');
    if (!list.length) { nav.hidden = true; info.innerHTML = '<h3>No book matches</h3><p class="bk-text">Try a shorter word or an author name.</p>'; return; }
    show(i, i > 0); fit(); setTimeout(fit, 900); document.fonts?.ready.then(fit);
  };
  // Buku yang sampulnya sudah terbuka: klik sekali lagi untuk membacanya.
  rail.addEventListener('click', e => { const b = e.target.closest('.bk'); if (!b) return; stop(); if (b.dataset.open === 'y') readBook(list[at]); else show(+b.dataset.k); });
  rail.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], b = d && $$('.bk', rail)[at + d]; if (b) { e.preventDefault(); stop(); show(at + d); b.focus({ preventScroll: true }); } });
  $$('button', nav).forEach((b, i) => b.addEventListener('click', () => { stop(); show(at + (i ? 1 : -1)); }));
  info.addEventListener('click', e => { if (e.target.closest('[data-read]')) { stop(); readBook(list[at]); } });
  addEventListener('resize', fit);
  set(books, at);
  if (auto && books.length > 1) stop = every(el, 6000, () => { if (!el.matches(':hover,:focus-within')) show((at + 1) % list.length, rail.scrollWidth > rail.clientWidth); });
  return { set, pick: show };
};
