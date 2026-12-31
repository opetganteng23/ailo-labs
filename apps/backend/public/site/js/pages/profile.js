// Satu template untuk semua anggota tim: /team/<slug>
{
  const id = CURRENT;
  const me = TEAM.find(t => t[0] === id), P = PROFILES[id];
  const person = slug => TEAM.find(t => t[0] === slug);
  const orbit = $('#orbit'), below = $('#below');

  const names = t => cutName(t[2])[0];

  const all = slug => new Set((PROFILES[slug].interests || []).flatMap(terms));

  function start() {
    const works = P.works || [], rich = works.length >= 8, interests = P.interests || [];
    const [name, degree] = cutName(me[2]);
    $('#role').textContent = P.role;
    $('#name').innerHTML = esc(name) + (degree ? `<small>${esc(degree)}</small>` : '');
    $('#name').classList.toggle('long', name.length > 24);
    $('#edu').textContent = [P.program, ...P.badges.filter(b => !b.startsWith(P.role))].filter(Boolean).join(' · ');
    if (P.email) $('#acts').insertAdjacentHTML('afterbegin', `<a class="btn" href="mailto:${esc(P.email)}">${esc(P.email)}</a>`);
    $('#ids').innerHTML = (P.links || []).map(([k, u]) => `<a href="${esc(u)}">${esc(k)}</a>`).join('');

    // Rekan: pembimbing dan bimbingan dulu, lalu yang minatnya paling banyak sama.
    const mine = all(id), close = [...(P.mentor || []), ...(P.students || [])];
    let mates = TEAM.filter(t => t !== me).map(t => ({ t, score: [...all(t[0])].filter(x => mine.has(x)).length + (close.includes(t[0]) ? 20 : 0) })).filter(x => x.score);
    const byGroup = !mates.length;
    if (byGroup) mates = TEAM.filter(t => t !== me && t[4] === me[4]).map(t => ({ t, score: 1 }));
    mates.sort((a, b) => b.score - a.score);
    const shared = slug => interests.filter(x => terms(x).some(k => all(slug).has(k)));

    $('#tags').innerHTML = interests.map(x => rich ? `<li>${esc(x)}</li>` : `<li><button type="button" aria-pressed="false">${esc(x)}</button></li>`).join('');
    orbit.innerHTML = (rich ? '<svg viewBox="0 0 620 620" aria-hidden="true"></svg>' : '') + `<img src="${pic(me[1], 640)}" alt="${esc(me[2])}"><p id="tip" aria-hidden="true"></p>`;
    const tip = $('#tip');
    const showTip = (el, text) => {
      const o = orbit.getBoundingClientRect(), b = el.getBoundingClientRect(), half = tip.offsetWidth / 2;
      tip.textContent = text; tip.classList.add('on');
      tip.style.left = `${Math.max(half, Math.min(o.width - half, b.left + b.width / 2 - o.left))}px`; tip.style.top = `${b.top - o.top}px`;
    };

    /* ---------- Bagian bawah ---------- */
    const mateList = (list, note) => `<ul class="mates">${list.map(({ t }, i) => `<li style="--i:${i}"><a href="${teamUrl(t[0])}"><img src="${pic(t[1], 128)}" alt="" loading="lazy"><div><b>${esc(names(t))}</b><span>${esc(note(t))}</span></div></a></li>`).join('')}</ul>`;
    const asMates = slugs => slugs.map(person).filter(Boolean).map(t => ({ t }));
    const projs = (P.projects || []).map(([n, u, st]) => {
      const p = PROJECTS.find(x => u === `/projects/${x.slug}`), go = st === 'ongoing', word = { ongoing: 'Ongoing', planned: 'Planned' }[st] || 'Completed';
      return `<a class="proj" href="${p ? projectUrl(p.slug) : esc(u)}">${p ? `<img loading="lazy" alt="" src="${pic(p.img, 640)}">` : ''}<span><b>${esc(n)}</b><em class="stat ${go ? 'go' : ''}">${word}</em></span></a>`;
    }).join('');
    const riset = (P.research || []).map(([n, u]) => `<a class="riset" href="${esc(u)}"><b>${esc(n)}</b><span class="more">Buka riset</span></a>`).join('');
    const guide = P.mentor?.length ? `<section><h2>Dosen pembimbing</h2>${mateList(asMates(P.mentor), t => t[3])}</section>` : P.referee ? `<section><h2>Dosen pembimbing</h2><p class="note">${esc(P.referee)}</p></section>` : '';
    const pupils = P.students?.length ? `<section><h2>Mahasiswa bimbingan</h2>${mateList(asMates(P.students), t => t[3])}</section>` : '';
    const about = P.bio ? `<section class="about"><h2>Tentang</h2><p class="${P.bio.length > 420 ? 'cut' : ''}">${esc(P.bio)}</p>${P.bio.length > 420 ? '<button type="button" id="open-bio">Baca selengkapnya</button>' : ''}</section>` : '';
    let main = '';
    if (rich) main += `<section class="pubs"><div class="find"><div class="bar"><h2>Publikasi</h2><label><span class="sr">Cari publikasi</span><input type="search" id="pub-q" placeholder="Cari judul atau jurnal" autocomplete="off"></label></div></div>
      <div class="got"><div class="years" id="years" role="group" aria-label="Filter tahun"></div><ol id="pub-list"></ol>
      <div class="pager"><p id="pub-count" role="status"></p>
        <button class="icon" type="button" id="prev" aria-label="Sebelumnya"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
        <button class="icon" type="button" id="next" aria-label="Berikutnya"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div></div></section>`;
    else if (works.length) main += `<section><h2>Karya</h2><ul class="few">${works.map(([y, t, v, u, kind]) => {
      const cls = y ? '' : ' class="noyear"', inner = `${y ? `<time>${y}</time>` : ''}<div><b>${esc(t)}</b>${v ? `<span>${esc(v)}</span>` : ''}</div><em>${esc(kind)}</em>`;
      return `<li>${u ? `<a${cls} href="${esc(u)}">${inner}</a>` : `<div${cls}>${inner}</div>`}</li>`;
    }).join('')}</ul></section>`;
    // Satu panel berisi satu pokok; bagian yang pendek berbagi panel.
    const matesBox = '<section class="peers"><h2 id="mate-h"></h2><div id="mate-box"></div></section>';
    const work = projs || riset ? `<section class="made"><h2>Riset dan proyek</h2><div class="row">${projs}${riset}</div></section>` : '';
    const parts = [about, rich ? '' : main, work, guide, pupils].filter(Boolean);
    const panels = rich ? [[main], parts] : parts.length > 1 ? [parts, [matesBox]] : [[...parts, matesBox]];
    below.innerHTML = panels.filter(x => x.length).map(x => `<section class="hp n${x.length}"><div class="wrap">${x.join('')}</div></section>`).join('');
    $('#open-bio')?.addEventListener('click', e => { $('.about p').classList.remove('cut'); e.target.remove(); });

    /* ---------- Orbit rekan ---------- */
    if (!rich) {
      orbit.classList.add('orbit-sm'); tip.classList.add('name');
      const rings = [[56, 6], [77, 9], [98, 12]], S = 'var(--face)';
      let rest = mates.slice(0, 27);
      // Sedikit rekan: sebar ke cincin supaya komposisi tetap seimbang.
      const sizes = rest.length > 15 ? [6, 9, 12] : rest.length > 6 ? [Math.floor(rest.length * .4), 99, 0] : [99, 0, 0];
      orbit.insertAdjacentHTML('beforeend', rings.map(([d], i) => {
        const part = rest.splice(0, sizes[i]);
        return `<div class="loop" style="--d:${d}%;--t:${80 + i * 35}s;--s:${S}">${part.map(({ t }, j) => `<a href="${teamUrl(t[0])}" data-s="${t[0]}" style="--a:${(360 / part.length * j + i * 25).toFixed(1)}deg" aria-label="${esc(t[2])}"><img src="${pic(t[1], 128)}" alt=""></a>`).join('')}</div>`;
      }).join(''));
      const over = e => { const a = e.target.closest('.loop a'); a ? showTip(a, names(person(a.dataset.s))) : tip.classList.remove('on'); };
      orbit.addEventListener('pointerover', over); orbit.addEventListener('focusin', over);
      for (const ev of ['pointerleave', 'focusout']) orbit.addEventListener(ev, () => tip.classList.remove('on'));

      let tag = '';
      const paint = () => {
        const hit = tag ? mates.filter(({ t }) => terms(tag).some(k => all(t[0]).has(k))) : mates;
        const ok = new Set(hit.map(x => x.t[0]));
        $$('.loop a').forEach(a => { a.classList.toggle('dim', !!tag && !ok.has(a.dataset.s)); a.classList.toggle('tie', !!tag && ok.has(a.dataset.s)); });
        $$('#tags button').forEach(b => b.setAttribute('aria-pressed', b.textContent === tag));
        $('#mate-h').textContent = byGroup ? `Anggota lain di ${me[4]}` : tag ? `Rekan dengan minat ${tag}` : 'Rekan dengan minat yang sama';
        $('#mate-box').innerHTML = hit.length ? mateList(hit.slice(0, parts.length === 1 ? 6 : 9), t => byGroup ? t[3] : shared(t[0]).slice(0, 3).join(', ') || t[3]) : '<p class="note">Belum ada anggota lain dengan minat ini.</p>';
        $('#cap').textContent = byGroup ? '' : tag ? `${hit.length} rekan dengan minat ${tag}` : `${mates.length} rekan terhubung lewat minat riset`;
      };
      $('#tags').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tag = tag === b.textContent ? '' : b.textContent; paint(); } });
      paint();
      return;
    }

    /* ---------- Orbit publikasi: satu cincin per tahun ---------- */
    const years = [...new Set(works.map(p => p[0]))].sort((a, b) => b - a);
    const count = y => works.filter(p => p[0] === y).length;
    // Paling banyak lima cincin; tahun yang lebih tua digabung di cincin terluar.
    const bands = years.length <= 5 ? years.map(y => [y]) : [...years.slice(0, 4).map(y => [y]), years.slice(4)];
    const label = b => b.length > 1 ? `${b[b.length - 1]}-${b[0]}` : `${b[0] || 'n.d.'}`;
    const PAGE = 6, svg = $('svg', orbit);
    let pick = null, page = 0; // pick: daftar tahun yang dipilih, null berarti semua
    $('#cap').textContent = `${works.length} publikasi, terbaru di cincin terdalam`;
    svg.innerHTML = bands.map((b, i) => {
      const r = 146 + i * 36, W = b.length > 1 ? 90 : 48, list = works.map((p, k) => [p, k]).filter(([p]) => b.includes(p[0]));
      // Cincin padat: titik mengecil lalu disusun dalam dua atau tiga baris, tetap satu titik per karya.
      const fit = Math.PI * 2 * r / 15, rows = Math.min(3, Math.ceil(list.length / fit)), per = Math.ceil(list.length / rows);
      const dot = Math.min(rows > 1 ? 4.4 : 7, Math.PI * 2 * (r - (rows - 1) * 5) / per * .4), tiny = dot < 5;
      const dots = list.map(([, k], j) => {
        const row = j % rows, a = (Math.floor(j / rows) + row / rows) / per * Math.PI * 2 + i * .8, R = r + (row - (rows - 1) / 2) * 10.5;
        return `<circle class="paper${tiny ? ' tiny' : ''}" data-k="${k}" cx="${(310 + Math.cos(a) * R).toFixed(1)}" cy="${(310 + Math.sin(a) * R).toFixed(1)}" r="${dot.toFixed(1)}"/>`;
      }).join('');
      return `<g class="ring-g" data-b="${i}" style="--t:${70 + i * 22}s"><circle class="track" cx="310" cy="310" r="${r}"/><circle class="hit" cx="310" cy="310" r="${r}"/><g class="spin">${dots}</g><rect x="${310 - W / 2}" y="${310 - r - 12}" width="${W}" height="24" rx="8"/><text x="310" y="${315.5 - r}">${label(b)}</text></g>`;
    }).join('');
    const same = b => pick && pick.join() === b.join();
    svg.addEventListener('pointermove', e => { const d = e.target.closest('.paper'); d ? showTip(d, works[d.dataset.k][1]) : tip.classList.remove('on'); });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
    svg.addEventListener('click', e => {
      const d = e.target.closest('.paper:not(.tiny)'), g = e.target.closest('.ring-g');
      if (d && works[d.dataset.k][3]) { const a = document.createElement('a'); a.href = works[d.dataset.k][3]; a.click(); }
      else if (g) { const b = bands[g.dataset.b]; choose(same(b) ? null : b); }
    });

    // Setiap tahun punya batang sendiri; bila tahunnya banyak, deretnya bisa digeser.
    const max = Math.max(...years.map(count));
    $('#years').classList.toggle('many', years.length > 7);
    $('#years').innerHTML = `<button type="button" data-y="all" data-n="${works.length}" style="--h:1">Semua</button>` + years.map(y => `<button type="button" data-y="${y}" data-n="${count(y)}" style="--h:${count(y) / max}">${label([y])}</button>`).join('');

    // Topik cepat: pasangan kata yang paling sering muncul di judul.
    if (works.length >= 30) {
      const stop = new Set('a an and the of for in on to with using based by from as at its into between through via dan di untuk pada dengan dari yang menggunakan berbasis dalam sebagai approach study analysis case'.split(' ')), seen = {};
      for (const [, t] of works) {
        const w = t.toLowerCase().split(/[^\p{L}\d-]+/u).filter(Boolean), once = new Set();
        for (let i = 0; i < w.length - 1; i++) if (![w[i], w[i + 1]].some(x => stop.has(x) || x.length < 3 || /^\d+$/.test(x))) once.add(`${w[i]} ${w[i + 1]}`);
        for (const x of once) seen[x] = (seen[x] || 0) + 1;
      }
      const top = [];
      for (const [t, n] of Object.entries(seen).sort((a, b) => b[1] - a[1])) if (n > 2 && top.length < 5 && !top.some(x => x.split(' ').some(w => t.split(' ').includes(w)))) top.push(t);
      if (top.length > 1) $('.find').insertAdjacentHTML('beforeend', `<div class="topics" role="group" aria-label="Topik yang sering muncul">${top.map(t => `<button type="button" aria-pressed="false">${esc(t)}</button>`).join('')}</div>`);
      $('.topics')?.addEventListener('click', e => { const b = e.target.closest('button'), q = $('#pub-q'); if (b) { q.value = q.value === b.textContent ? '' : b.textContent; page = 0; render(); } });
    }
    const source = (P.links || []).find(([k]) => k === 'Google Scholar') || (P.links || []).find(([k]) => k === 'Scopus');
    if (source) $('.find').insertAdjacentHTML('beforeend', `<p class="src"><a class="more" href="${esc(source[1])}">Lihat di ${esc(source[0])}</a></p>`);
    $('#prev').insertAdjacentHTML('beforebegin', '<label class="jump"><span>Halaman</span><select id="jump"></select></label>');

    function render() {
      const q = $('#pub-q').value.trim().toLowerCase();
      const found = works.filter(p => (!pick || pick.includes(p[0])) && `${p[1]} ${p[2]}`.toLowerCase().includes(q));
      const pages = Math.max(1, Math.ceil(found.length / PAGE));
      page = Math.min(page, pages - 1);
      const from = page * PAGE, part = found.slice(from, from + PAGE);
      $('#pub-list').innerHTML = part.map((p, i) => `<li style="--i:${i}"><a ${p[3] ? `href="${esc(p[3])}"` : ''}><time>${p[0] || ''}</time><div><b>${esc(p[1])}</b><span>${esc(p[2])}</span></div></a></li>`).join('')
        || '<li class="none">Tidak ada publikasi yang cocok. Coba kata yang lebih pendek atau pilih Semua.</li>';
      $('#pub-count').textContent = found.length ? `${from + 1}-${from + part.length} dari ${found.length} publikasi` : '';
      $('.jump').hidden = pages < 4;
      if ($('#jump').length !== pages) $('#jump').innerHTML = Array.from({ length: pages }, (_, i) => `<option value="${i}">${i + 1} / ${pages}</option>`).join('');
      $('#jump').value = page;
      $('#prev').disabled = !page; $('#next').disabled = page >= pages - 1;
      $$('#years button').forEach(b => b.setAttribute('aria-pressed', b.dataset.y === 'all' ? !pick : !!pick?.includes(+b.dataset.y)));
      $$('.topics button').forEach(b => b.setAttribute('aria-pressed', b.textContent === q));
      orbit.classList.toggle('has', !!pick);
      $$('.ring-g').forEach(g => g.classList.toggle('on', !!pick && bands[g.dataset.b].some(y => pick.includes(y))));
      // Titik dari tahun lain di cincin gabungan ikut diredupkan.
      $$('.paper').forEach(d => d.classList.toggle('off', !!pick && !pick.includes(works[d.dataset.k][0])));
    }
    function choose(list) {
      pick = list; page = 0; render();
      const box = $('#years'), b = $('[aria-pressed=true]', box);
      if (b && box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - box.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2, behavior: isStill() ? 'auto' : 'smooth' });
    }
    $('#years').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.y === 'all' || same([+b.dataset.y]) ? null : [+b.dataset.y]); });
    $('#pub-q').addEventListener('input', () => { page = 0; render(); });
    $('#jump').addEventListener('change', e => { page = +e.target.value; render(); });
    $('#prev').addEventListener('click', () => { page--; render(); });
    $('#next').addEventListener('click', () => { page++; render(); });
    render();
  }

  if (me && P) start();
  else {
    $('#name').textContent = 'Profil tidak ditemukan'; $('#role').textContent = 'AILO';
    $('#edu').textContent = 'Tautannya mungkin sudah berubah. Cari namanya di halaman tim.';
    $('#acts').innerHTML = '<a class="btn" href="/team">Back to team</a>'; $('#works').remove(); $('#share').remove();
  }

  /* ---------- Bagikan ---------- */
  const share = $('#share');
  if (share) {
    const link = `${location.origin}/team/${id}`;
    $$('[data-to]', share).forEach(a => { a.href = a.dataset.to + encodeURIComponent(link); });
    share.addEventListener('toggle', () => {
      const b = $('#share-btn').getBoundingClientRect();
      share.style.left = `${Math.min(b.left, innerWidth - 200)}px`; share.style.top = `${b.bottom + 8}px`;
    });
    addEventListener('scroll', () => share.matches(':popover-open') && share.hidePopover(), { passive: true });
    $('#copy').addEventListener('click', async e => {
      try { await navigator.clipboard.writeText(link); e.target.textContent = 'Link copied'; } catch { e.target.textContent = 'Copy failed'; }
      setTimeout(() => { e.target.textContent = 'Copy link'; }, 1800);
    });
  }
}
