// Daftar dan isi proyek, daftar dan isi berita. Setiap bagian hanya jalan di halamannya.
const query = new URLSearchParams(location.search);
const stat = p => `<em class="stat ${p.status === 'Ongoing' ? 'go' : ''}">${p.status}</em>`;
const initials = n => bare(n).split(' ').map(w => w[0]).slice(0, 2).join('');
const crew = list => `<ul class="crew">${list.map(x => {
  const [n, role] = [].concat(x), t = member(n), text = `<span>${esc(n)}${role ? `<small>${esc(role)}</small>` : ''}</span>`;
  return `<li>${t ? `<a href="${teamUrl(t[0])}"><img src="${pic(t[1], 128)}" alt="" loading="lazy">${text}</a>` : `<div><i aria-hidden="true">${esc(initials(n))}</i>${text}</div>`}</li>`;
}).join('')}</ul>`;
const lost = (el, text, href, label) => { el.innerHTML = `<section class="top"><h1>${text}</h1><p style="margin-top:22px"><a class="btn" href="${href}">${label}</a></p></section>`; };

/* ========== Daftar proyek ========== */
if ($('#pj')) {
  const list = $('#list'), stage = $('#stage'), facts = $('#facts'), tool = $('#pj-tool'), pager = $('#pj-pager');
  const low = matchMedia('(max-height:820px)'), phone = matchMedia('(max-width:900px)');
  let kind = 'All', word = '', page = 0, at = -1, shown = [], rows = [];
  const size = () => phone.matches ? 6 : low.matches ? 4 : 5;
  const kinds = [['All', PROJECTS.length], ...['Completed', 'Ongoing', 'Planned'].map(k => [k, PROJECTS.filter(p => p.status === k).length])].filter(([, n]) => n);
  tool.innerHTML = `<div class="seg" role="group" aria-label="Filter by status">${kinds.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${k}<small>${n}</small></button>`).join('')}</div>${PROJECTS.length > 5 ? '<label class="find"><span class="sr">Find a project</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16.200 16.200 21 21"/></svg><input type="search" placeholder="Find a project" autocomplete="off"></label>' : ''}`;

  // Sampul baru diunduh saat dibutuhkan, jadi puluhan proyek tetap ringan.
  const shots = new Map();
  const shot = p => {
    if (!shots.has(p)) { const a = document.createElement('a'); a.href = projectUrl(p.slug); a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.innerHTML = `<img src="${pic(p.img, 1920)}" alt="">`; stage.append(a); shots.set(p, a); }
    return shots.get(p);
  };
  const go = i => {
    const p = shown[i]; if (!p) return;
    rows.forEach((l, k) => l.classList.toggle('on', k === i));
    at = i;
    const P = PROJECT[p.slug];
    facts.innerHTML = P?.facts ? P.facts.map(([v, t]) => `<p><b>${esc(v)}</b>${esc(t)}</p>`).join('') : `<p class="lone">${esc(P?.lede || p.text)}</p>`;
    if (phone.matches) return;
    const next = shot(p), swap = () => {
      if (shown[at] !== p || next.classList.contains('on')) return;
      for (const a of shots.values()) { a.classList.toggle('was', a.classList.contains('on')); a.classList.toggle('on', a === next); }
    };
    $('img', next).decode().then(swap, swap);
    if (shown[i + 1]) shot(shown[i + 1]);
  };
  const draw = () => {
    const hits = PROJECTS.filter(p => (kind === 'All' || p.status === kind) && `${p.name} ${p.text}`.toLowerCase().includes(word)), n = size(), last = Math.max(0, Math.ceil(hits.length / n) - 1);
    page = Math.min(page, last); shown = hits.slice(page * n, page * n + n);
    list.innerHTML = shown.map(p => `<li><a href="${projectUrl(p.slug)}"><img src="${pic(p.img, 1200)}" alt="" loading="lazy"><span class="pj-row"><b>${esc(p.name)}</b><em class="${p.status === 'Ongoing' ? 'go' : ''}">${p.status}</em></span><span class="pj-more"><span>${esc(p.text)}<u lang="en">Open project</u></span></span></a></li>`).join('') || '<li class="none" lang="en">No project matches. Try another word or status.</li>';
    rows = $$('li', list); pager.hidden = !last;
    pager.innerHTML = `<button class="icon" type="button" data-d="-1" aria-label="Previous projects" ${page ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><p role="status">${page * n + 1}–${page * n + shown.length} of ${hits.length}</p><button class="icon" type="button" data-d="1" aria-label="Next projects" ${page < last ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>`;
    at = -1; go(0);
  };
  tool.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.k; page = 0; $$('button', tool).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  tool.addEventListener('input', e => { word = e.target.value.trim().toLowerCase(); page = 0; draw(); });
  pager.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset.d; page += +d; draw(); const same = $(`[data-d="${d}"]`, pager); (same.disabled ? $('button:not(:disabled)', pager) : same)?.focus({ preventScroll: true }); if (phone.matches) tool.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }); });
  for (const q of [low, phone]) q.addEventListener('change', draw);
  list.addEventListener('pointerover', e => { const l = e.target.closest('li'); if (l && e.pointerType === 'mouse' && rows.indexOf(l) !== at) go(rows.indexOf(l)); });
  list.addEventListener('focusin', e => { const i = rows.indexOf(e.target.closest('li')); if (i !== at) go(i); });
  // Garis di atas proyek aktif adalah penunjuk waktunya: penuh, lalu pindah. Berhenti selama kursor di atasnya.
  list.addEventListener('animationend', e => { if (e.animationName === 'pj-time' && shown.length > 1) go((at + 1) % shown.length); });
  draw();
}

/* ========== Isi proyek ========== */
const block = ([kind, a, b, c]) => {
  const n = Array.isArray(a) ? a.length : 0;
  switch (kind) {
    case 'cards': return `<ul class="blk cards">${a.map(([t, p, k]) => `<li>${k ? `<small>${esc(k)}</small>` : ''}<b>${esc(t)}</b><p>${esc(p)}</p></li>`).join('')}</ul>`;
    case 'steps': return `<ol class="blk steps2" style="--n:${n}">${a.map(([t, p], i) => `<li style="--k:${i}"><b>${esc(t)}</b><p>${esc(p)}</p></li>`).join('')}</ol>`;
    case 'nums': return `<ul class="blk nums">${a.map(([v, t]) => `<li><b>${esc(v)}</b><span>${esc(t)}</span></li>`).join('')}</ul>`;
    case 'say': return `<p class="blk say">${esc(a)}</p>`;
    case 'note': return `<p class="blk note">${esc(a)}</p>`;
    case 'big': return `<div class="blk big ${a.length > 14 ? 'text' : ''}"><b>${esc(a)}</b><p>${esc(b)}${c ? `<small>${esc(c)}</small>` : ''}</p></div>`;
    case 'road': return `<ol class="blk road" style="--n:${n}">${a.map(([w, t, p]) => `<li><small>${esc(w)}</small><b>${esc(t)}</b><p>${esc(p)}</p></li>`).join('')}</ol>`;
    case 'safe': return `<ul class="blk safe4">${a.map(([l, t, li]) => `<li><i aria-hidden="true">${l}</i><b>${esc(t)}</b>${li.map(x => `<p>${esc(x)}</p>`).join('')}</li>`).join('')}</ul>`;
    case 'levels': return `<ol class="blk levels">${a.map(([t, p, r, here], i) => `<li style="--k:${i}" class="${here ? 'here' : ''}"><b>${esc(t)}</b><span>${esc(p)}</span>${r ? `<em>${esc(r)}</em>` : ''}</li>`).join('')}</ol>`;
    case 'chips': return `<div class="blk"><b>${esc(a)}</b><ul class="pills">${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    case 'line': return `<ol class="blk line" tabindex="0" aria-label="Jejak proyek">${a.map(([w, t]) => `<li><b>${esc(w)}</b>${esc(t)}</li>`).join('')}</ol>`;
    case 'team': return `<div class="blk"><b>Tim pengembang</b><p class="note">${esc(a)}</p>${crew(b)}</div>`;
    case 'links': return `<p class="blk reflinks">${a.map(([t, u]) => `<a class="more" href="${esc(u)}">${esc(t)}</a>`).join('')}</p>`;
    case 'more': return `<details class="fold ${'blk'}"><summary>${esc(a)}</summary>${b.map(block).join('')}</details>`;
  }
};

if ($('#project')) {
  const el = $('#project'), id = CURRENT, p = PROJECTS.find(x => x.slug === id), P = PROJECT[id];
  if (!P) lost(el, 'Proyek tidak ditemukan.', '/projects', 'All projects');
  else {
    el.style.setProperty('--tint', P.tint);
    el.innerHTML = `<section class="phero"><div class="wrap">
      <div class="grid"><div><p class="by">${stat(p)}<span>${esc(P.by)}</span></p><h1>${esc(P.title)}${P.sub ? `<small>${esc(P.sub)}</small>` : ''}</h1><p class="lede">${esc(P.lede)}</p>
        <div class="ab">${P.cta ? `<p class="acts"><a class="btn big" href="${esc(P.cta[1])}">${esc(P.cta[0])}</a></p>` : ''}
        <p class="badges">${[...(P.badges || []), P.date].map(esc).join(' · ')}</p></div></div>
        <div class="pimg"><img src="${pic(p.img, 1200)}" alt="${esc(P.title)}"></div></div>
      ${P.facts ? `<div class="facts">${P.facts.map(([v, t]) => `<div><b>${esc(v)}</b><span>${esc(t)}</span></div>`).join('')}</div>` : '<div class="nofacts"></div>'}
    </div></section>
    ${P.demo ? '<section class="simu"><div class="wrap" id="visual"></div></section>' : ''}
    <section class="page tabs"><div class="wrap panels ${P.tabs.length < 2 ? 'solo' : ''}">
      <div class="side" role="tablist" aria-label="Isi proyek" aria-orientation="horizontal">${P.tabs.map((t, i) => `<button type="button" role="tab" id="t${i}" aria-controls="panel">${esc(t.t)}</button>`).join('')}</div>
      <div class="panel" id="panel" role="tabpanel"></div></div></section>
    <section class="pend"><div class="wrap"><a class="back" href="/projects">All projects</a><p>Kontak: ${P.foot.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join(' atau ')}</p></div></section>`;

    const tabs = $$('[role=tab]', el), panel = $('#panel');
    // Desktop: isi tab dibagi menjadi beberapa lembar supaya panel tetap setengah layar.
    const wide = matchMedia('(min-width:901px)');
    let leaf = 0;
    const fit = () => {
      const body = $('.pb', panel), bs = [...body.children], pp = $('.pp', panel);
      bs.forEach(b => { b.hidden = false; }); pp.hidden = true;
      if (!wide.matches) return;
      const room = (parseFloat(getComputedStyle($('.tabs', el)).minHeight) || innerHeight / 2) - $('.side').offsetHeight - 64, leaves = [[]];
      let sum = 0;
      for (const b of bs) { const h = b.offsetHeight + 16; if (leaves.at(-1).length && sum + h > room) { leaves.push([]); sum = 0; } leaves.at(-1).push(b); sum += h; }
      leaf = Math.min(leaf, leaves.length - 1);
      leaves.forEach((l, k) => l.forEach(b => { b.hidden = k !== leaf; }));
      pp.hidden = leaves.length < 2;
      $('p', pp).textContent = `${leaf + 1} dari ${leaves.length}`;
      $$('button', pp).forEach((b, k) => { b.disabled = k ? leaf === leaves.length - 1 : !leaf; });
    };
    panel.addEventListener('click', e => { const b = e.target.closest('.pp button'); if (b) { leaf += b === $('.pp button', panel) ? -1 : 1; fit(); } });
    let rw = innerWidth, rh = innerHeight;
    addEventListener('resize', () => { if (rw !== innerWidth || rh !== innerHeight) { rw = innerWidth; rh = innerHeight; fit(); } });
    const open = (i, focus) => {
      const t = P.tabs[i]; leaf = 0;
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      panel.setAttribute('aria-labelledby', `t${i}`);
      panel.innerHTML = `<div class="ph"><h2>${esc(t.h)}</h2><p>${esc(t.p)}</p><div class="pp" hidden><button class="icon" type="button" aria-label="Bagian sebelumnya"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><p role="status"></p><button class="icon" type="button" aria-label="Bagian berikutnya"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div></div><div class="pb">${t.b.map(block).join('')}</div>`;
      fit();
      [...$('.pb', panel).children].forEach((c, k) => c.style.setProperty('--i', k));
      if (focus) tabs[i].focus({ preventScroll: true });
      const s = $('.side'); if (s.scrollWidth > s.clientWidth) s.scrollTo({ left: tabs[i].offsetLeft - 30, behavior: isStill() ? 'auto' : 'smooth' });
    };
    $('.side').addEventListener('click', e => { const i = tabs.indexOf(e.target.closest('button')); if (i >= 0) open(i); });
    $('.side').addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], at = tabs.indexOf(e.target);
      if (d) { e.preventDefault(); open((at + d + tabs.length) % tabs.length, true); }
    });
    open(0);
    document.fonts?.ready.then(fit);
    if (P.demo === 'notam') notamDemo($('#visual'));
    if (P.demo === 'safeme') safeDemo($('#visual'));
  }
}

// Simulasi NOTAM: frasa dikenali satu per satu, lalu item E ditulis.
function notamDemo(el) {
  el.innerHTML = `<div class="demo"><div class="d1"><h2>Coba alurnya</h2><div class="picks" role="group" aria-label="Contoh pesan">${NOTAM.map(x => `<button type="button">${esc(x[0])}</button>`).join('')}</div>
    <p class="hint">Simulasi. Pada sistem asli, LLM menulis item E dari konteks singkatan ini.</p></div><div class="d2"><div class="msg"></div><div class="icao"><small></small><span class="res"></span></div>
    <details><summary>Lihat prompt yang dikirim ke LLM</summary><p class="prompt"></p></details></div></div>`;
  let run = 0;
  const wait = ms => new Promise(r => setTimeout(r, isStill() ? 0 : ms));
  const play = async i => {
    const me = ++run, [, words, out, src, ctx] = NOTAM[i], res = $('.res', el);
    $$('.picks button', el).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('.msg', el).innerHTML = words.map(([w, a]) => `<span class="${a ? 'w' : ''}">${esc(w)}${a ? `<i>${esc(a)}</i>` : ''}</span>`).join('');
    $('.icao small', el).textContent = `NOTAM item E · ${src}`; res.textContent = 'E)';
    $('.prompt', el).textContent = `Instruksi sistem: Ubah teks bebas menjadi NOTAM item E sesuai ICAO DOC 8400. Input pengguna: ${words.map(w => w[0]).join(' ')}. Konteks singkatan: ${ctx}.`;
    await wait(700);
    for (const w of $$('.w', el)) { if (me !== run) return; w.classList.add('hit'); await wait(330); }
    await wait(300);
    if (isStill()) { if (me === run) res.textContent = `E) ${out}`; return; }
    for (let k = 1; k <= out.length; k++) { if (me !== run) return; res.textContent = `E) ${out.slice(0, k)}`; await wait(34); }
  };
  $('.picks', el).addEventListener('click', e => { const i = $$('.picks button', el).indexOf(e.target.closest('button')); if (i >= 0) play(i); });
  play(0);
}

// Simulasi SAFE-ME: bentuk radar bergerak ke profil yang dipilih.
function safeDemo(el) {
  const C = 150, R = 104, pt = (i, v) => { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; return [C + Math.cos(a) * R * v / 5, C - 4 + Math.sin(a) * R * v / 5]; };
  const ring = v => PILLARS.map((_, i) => pt(i, v).map(n => n.toFixed(1)).join()).join(' ');
  const num = v => v.toFixed(2).replace('.', ',');
  el.innerHTML = `<div class="demo"><div class="d1"><h2>Coba simulasi skor</h2><div class="picks" role="group" aria-label="Contoh profil organisasi">${SAFEME.map(x => `<button type="button">${x[0]}</button>`).join('')}</div>
    <p class="hint">Rata-rata sederhana kelima pilar. L2 mulai 1,80, L3 mulai 2,60, L4 mulai 3,40, dan L5 mulai 4,20. Perhitungan sebenarnya memperhitungkan bobot jabatan responden.</p></div><div class="d2 radar"><svg viewBox="-44 0 412 290" role="img" aria-label="Skor lima pilar">${[5, 4, 3, 2, 1].map(v => `<polygon points="${ring(v)}" fill="${v === 5 ? '#eef6f8' : 'none'}" stroke="#bcd9df"/>`).join('')}
      <polygon id="shape" fill="#f3712166" stroke="#f37121" stroke-width="2.5" stroke-linejoin="round"/>
      ${PILLARS.map((n, i) => { const [x, y] = pt(i, i ? 5.75 : 5.95), end = Math.abs(x - C) < 5 ? 'middle' : x > C ? 'start' : 'end', low = i === 2 || i === 3;
        const X = low ? x + (i === 2 ? 14 : -14) : x + (i === 1 ? -14 : i === 4 ? 14 : 0), Y = low ? y + 12 : i ? y - 8 : y - 10; return `<text x="${X}" y="${Y}" text-anchor="${low ? 'middle' : end}">${esc(n)}</text><text class="v" x="${X}" y="${Y + 15}" text-anchor="${low ? 'middle' : end}"></text>`; }).join('')}</svg>
      <div><p class="meta">Indeks komposit contoh</p><p class="score"></p><p class="lv" role="status"></p><div class="scale" aria-hidden="true">${'<i></i>'.repeat(5)}<u></u></div></div></div></div>`;
  let now = [1, 1, 1, 1, 1], raf = 0;
  const draw = () => {
    const avg = now.reduce((a, b) => a + b) / 5, lv = [1.8, 2.6, 3.4, 4.2].filter(x => avg >= x - 1e-9).length;
    $('#shape').setAttribute('points', now.map((v, i) => pt(i, v).map(n => n.toFixed(1)).join()).join(' '));
    $$('.v', el).forEach((t, i) => { t.textContent = num(now[i]); });
    $('.score', el).textContent = num(avg);
    const label = `L${lv + 1} ${LEVELS[lv]}`; if ($('.lv', el).textContent !== label) $('.lv', el).textContent = label;
    $$('.scale i', el).forEach((x, i) => x.classList.toggle('on', i <= lv)); $('.scale', el).style.setProperty('--at', (avg - 1) / 4);
  };
  const go = i => {
    $$('.picks button', el).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const from = now, to = SAFEME[i][1], t0 = performance.now(); cancelAnimationFrame(raf);
    if (isStill()) { now = [...to]; draw(); return; }
    const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / 1000)), e = 1 - (1 - k) ** 4; now = to.map((v, j) => from[j] + (v - from[j]) * e); draw(); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  };
  $('.picks', el).addEventListener('click', e => { const i = $$('.picks button', el).indexOf(e.target.closest('button')); if (i >= 0) go(i); });
  draw(); go(2);
}

/* ========== Daftar berita ========== */
if ($('#grid')) {
  const PAGE = 9, s = { c: NEWS.some(n => n.tags.includes(query.get('category'))) ? query.get('category') : '', y: query.get('year') || '', q: query.get('q') || '', p: Math.max(0, (+query.get('page') || 1) - 1) };
  const yearOf = n => n.date.slice(-4), cats = [...new Set(NEWS.flatMap(n => n.tags))].sort();
  const [first, ...rest] = NEWS, meta = n => `${n.date} · ${esc(n.tag)}`;
  if (first) $('#lead').innerHTML = `<a class="cover" href="${newsUrl(first.slug)}"><img src="${pic(first.img, 1200)}" alt=""><div><p>${meta(first)}</p><h2>${esc(first.title)}</h2></div></a>`;
  $('#fresh').innerHTML = rest.slice(0, 2).map(n => `<li><a href="${newsUrl(n.slug)}"><span class="meta">${n.date}</span><b>${esc(n.title)}</b></a></li>`).join('');
  $('#cats').innerHTML = [['', 'All', NEWS.length], ...cats.map(c => [c, c, NEWS.filter(n => n.tags.includes(c)).length])].map(([v, n, k]) => `<button type="button" data-c="${esc(v)}">${esc(n)}<small>${k}</small></button>`).join('');
  $('#year').innerHTML = '<option value="">All years</option>' + [...new Set(NEWS.map(yearOf))].map(y => `<option>${y}</option>`).join('');
  $('#year').value = s.y; $('#nq').value = s.q;
  const render = () => {
    const q = s.q.trim().toLowerCase(), any = s.c || s.y || q;
    // Tanpa filter, tiga berita teratas sudah tampil di atas.
    const list = any ? NEWS.filter(n => (!s.c || n.tags.includes(s.c)) && (!s.y || yearOf(n) === s.y) && n.title.toLowerCase().includes(q)) : NEWS.slice(3);
    const pages = Math.max(1, Math.ceil(list.length / PAGE)); s.p = Math.min(s.p, pages - 1);
    $('#grid').innerHTML = list.slice(s.p * PAGE, s.p * PAGE + PAGE).map((n, i) => `<li style="--i:${i}"><a href="${newsUrl(n.slug)}"><figure><img src="${pic(n.img, 384)}" alt="" loading="lazy"></figure><div><span class="meta">${meta(n)}</span><b>${esc(n.title)}</b></div></a></li>`).join('');
    $('#grid').style.display = list.length ? '' : 'none'; $('#none').hidden = !!list.length;
    $('#ncount').textContent = list.length ? `Page ${s.p + 1} of ${pages} · ${list.length} ${any ? 'results' : 'earlier articles'}` : '';
    $('#prev').disabled = !s.p; $('#next').disabled = s.p >= pages - 1;
    $$('#cats button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === s.c));
    const u = new URLSearchParams(); if (s.c) u.set('category', s.c); if (s.y) u.set('year', s.y); if (q) u.set('q', s.q.trim()); if (s.p) u.set('page', s.p + 1);
    history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
  };
  const set = x => { Object.assign(s, { p: 0 }, x); render(); };
  const turn = d => { set({ p: s.p + d }); const r = $('#nbar').getBoundingClientRect(); if (r.top < 0) $('#nbar').scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }); };
  $('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set({ c: b.dataset.c }); });
  $('#year').addEventListener('change', e => set({ y: e.target.value }));
  $('#nq').addEventListener('input', e => set({ q: e.target.value }));
  $('#prev').addEventListener('click', () => turn(-1)); $('#next').addEventListener('click', () => turn(1));
  $('#reset').addEventListener('click', () => { $('#nq').value = $('#year').value = ''; set({ c: '', y: '', q: '' }); });
  render();
}
