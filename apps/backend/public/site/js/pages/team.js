{
  // Kategori dan urutannya diatur di Admin > Team > Categories. Kategori teratas tampil besar bila orangnya sedikit.
  const TONES = [['#006680', '#fff'], ['#fbd9b8', '#1e1206'], ['#00303c', '#fff'], ['#d9eaed', '#00303c']];
  const LIST = GROUPS.map(([g, n], i) => [g, g, i === 0 && n <= 4 ? 'lead' : '', ...(i === 0 ? ['#f37121', '#1e1206'] : TONES[i % TONES.length])]);
  const wall = $('#wall'), card = $('#card'), FEW = 9;
  const info = t => PROFILES[t[0]];
  const fields = new Map(TEAM.map(t => [t[0], new Set((info(t).interests || []).flatMap(terms))]));

  /* ---------- Isi halaman ---------- */
  const tally = {};
  for (const set of fields.values()) for (const x of set) tally[x] = (tally[x] || 0) + 1;
  const ranked = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  $('#fields').innerHTML = ranked.slice(0, 8).map(([x, n]) => `<button type="button" data-f="${esc(x)}" aria-pressed="false"><span><b>${esc(termName(x))}</b><small>${n}</small></span><i aria-hidden="true">${Array.from({ length: n }, (_, i) => `<u style="--i:${i}"></u>`).join('')}</i></button>`).join('');
  $('#interest').innerHTML = '<option value="">All interests</option>' + Object.entries(tally).sort((a, b) => termName(a[0]).localeCompare(termName(b[0]))).map(([x, n]) => `<option value="${esc(x)}">${esc(termName(x))} (${n})</option>`).join('');
  $('#groups').innerHTML = [['', 'All', TEAM.length], ...LIST.map(g => [g[0], g[1], TEAM.filter(t => t[4] === g[0]).length])].map(([v, n, c]) => `<button type="button" data-g="${esc(v)}">${esc(n)}<small>${c}</small></button>`).join('');
  wall.innerHTML = LIST.map(([g, name, cls, bg, fg]) => {
    const list = TEAM.filter(t => t[4] === g), w = cls ? 640 : 384;
    return `<section class="${cls}" data-g="${esc(g)}"><h2 style="--bg:${bg};--fg:${fg}">${esc(name)}<span></span></h2><ul role="list">${list.map((t, i) => {
      const src = pic(t[1], w), lazy = i > 12 || LIST.findIndex(x => x[0] === g) > 2 ? 'loading="lazy"' : '';
      return `<li data-s="${t[0]}" ${i >= FEW ? 'data-rest' : ''}><a class="face" href="${teamUrl(t[0])}" aria-label="${esc(`${t[2]}, ${t[3]}`)}"><img src="${src}" alt="" ${lazy}><img class="hue" src="${src}" alt="" ${lazy}><span>${esc(cutName(t[2])[0])}${cls ? `<em>${esc(t[3].replace(' of CoE AILO TUNC', ''))}</em>` : ''}</span></a></li>`;
    }).join('')}</ul>${list.length > FEW ? `<button type="button" class="all">Show all ${list.length}</button>` : ''}</section>`;
  }).join('');
  const tiles = $$('li', wall), heads = $$('h2', wall), person = new Map(TEAM.map(t => [t[0], t]));

  /* ---------- Filter: ubin berpindah ke tempat barunya ---------- */
  const from = new URLSearchParams(location.search);
  const now = { g: from.get('role') || from.get('category') || '', f: from.get('interest') || '', q: from.get('q') || '' };
  if (!LIST.some(g => g[0] === now.g)) now.g = '';
  if (!tally[now.f]) now.f = '';
  const open = new Set();
  const place = () => new Map([...tiles, ...heads].map(el => [el, el.getBoundingClientRect()]).filter(([, r]) => r.width));

  function apply(move = true) {
    const old = move && !isStill() ? place() : null;
    const q = now.q.trim().toLowerCase(), any = now.g || now.f || q;
    let total = 0;
    for (const s of $$('section', wall)) {
      let n = 0;
      for (const li of $$('li', s)) {
        const t = person.get(li.dataset.s);
        const ok = (!now.g || t[4] === now.g) && (!now.f || fields.get(t[0]).has(now.f)) && t[2].toLowerCase().includes(q);
        li.hidden = !ok; n += ok;
        li.classList.toggle('rest', 'rest' in li.dataset && !any && !open.has(s.dataset.g));
      }
      s.hidden = !n; s.style.display = n ? '' : 'none';
      $('h2 span', s).textContent = n; total += n;
      const more = $('.all', s); if (more) more.hidden = !!any || open.has(s.dataset.g);
    }
    if (move) wall.scrollLeft = 0;
    $('#none').hidden = !!total;
    $('#count').textContent = `${total} people`;
    $$('#groups button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === now.g));
    $$('#fields button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === now.f));
    $('#interest').value = now.f;
    card.classList.remove('on');
    // Filter disimpan di alamat, jadi tetap ada saat kembali dari profil.
    const p = new URLSearchParams();
    if (now.g) p.set('role', now.g); if (now.f) p.set('interest', now.f); if (q) p.set('q', now.q.trim());
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
    if (!old) return;
    const ease = 'cubic-bezier(.16,1,.3,1)';
    for (const [el, r] of place()) {
      const o = old.get(el);
      if (!o) el.animate([{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1 }], { duration: 450, easing: ease });
      else if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 1) el.animate([{ translate: `${o.left - r.left}px ${o.top - r.top}px` }, { translate: '0 0' }], { duration: 650, easing: ease });
    }
  }
  const set = part => { Object.assign(now, part); apply(); };
  $('#groups').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set({ g: b.dataset.g }); });
  $('#fields').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set({ f: now.f === b.dataset.f ? '' : b.dataset.f }); });
  $('#interest').addEventListener('change', e => set({ f: e.target.value }));
  $('#q').addEventListener('input', e => set({ q: e.target.value }));
  $('#reset').addEventListener('click', () => { $('#q').value = ''; set({ g: '', f: '', q: '' }); $('#q').focus(); });
  wall.addEventListener('click', e => {
    const b = e.target.closest('.all');
    if (b) { const s = b.closest('section'); open.add(s.dataset.g); apply(); $(`li:nth-child(${FEW + 1}) a`, s).focus({ preventScroll: true }); return; }
    // Potret yang diklik berubah menjadi potret di halaman profil.
    const a = e.target.closest('.face');
    if (a && !isStill()) $('.hue', a).style.viewTransitionName = 'face';
  });
  addEventListener('pageshow', () => $$('.hue').forEach(i => { i.style.viewTransitionName = ''; }));
  $('#q').value = now.q;
  apply(false);
  if (!isStill()) tiles.concat(heads).forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && r.top < innerHeight && r.left < innerWidth) el.animate([{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: r.left * .22 + (r.top - 300) * .25 + 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });

  /* ---------- Desktop: dinding digeser ke samping ---------- */
  const prev = $('#wprev'), next = $('#wnext');
  const ends = () => { prev.disabled = wall.scrollLeft < 4; next.disabled = wall.scrollLeft + wall.clientWidth > wall.scrollWidth - 4; };
  const slide = d => wall.scrollBy({ left: d * wall.clientWidth * .8, behavior: isStill() ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => slide(-1)); next.addEventListener('click', () => slide(1));
  wall.addEventListener('scroll', () => { ends(); hide(); }, { passive: true });
  let late = 0;
  new ResizeObserver(ends).observe(wall); new MutationObserver(() => { ends(); clearTimeout(late); late = setTimeout(ends, 750); }).observe(wall, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

  /* ---------- Kartu ringkas saat kursor di atas potret ---------- */
  const show = a => {
    const t = person.get(a.parentNode.dataset.s), P = info(t), n = P.count;
    const line = [P.program, n && `${n} ${n > 1 ? 'works' : 'work'}`].filter(Boolean).join(' · ');
    card.innerHTML = `<b>${esc(t[2])}</b><p>${esc(t[3])}${line ? `<br>${esc(line)}` : ''}</p>${P.interests ? `<p>${esc(P.interests.slice(0, 4).join(', '))}${P.interests.length > 4 ? `, +${P.interests.length - 4}` : ''}</p>` : ''}`;
    const r = a.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    const x = r.right + 10 + w < innerWidth ? r.right + 10 : r.left - w - 10;
    card.style.translate = `${Math.max(8, x)}px ${Math.max(8, Math.min(innerHeight - h - 8, r.top))}px`;
    card.classList.add('on');
  };
  const hide = () => card.classList.remove('on');
  wall.addEventListener('pointerover', e => { const a = e.target.closest('.face'); a && e.pointerType === 'mouse' ? show(a) : hide(); });
  wall.addEventListener('pointerleave', hide);
  wall.addEventListener('focusin', e => e.target.matches('.face:focus-visible') && show(e.target));
  wall.addEventListener('focusout', hide);
  addEventListener('scroll', hide, { passive: true });

  /* ---------- Warna asli muncul bergantian ---------- */
  every(wall, 800, () => {
    const seen = tiles.filter(li => { const r = li.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.left >= 0 && r.right < innerWidth; });
    const a = seen.length && $('.face', seen[Math.random() * seen.length | 0]);
    if (a) { a.classList.add('lit'); setTimeout(() => a.classList.remove('lit'), 3000); }
  });
}
