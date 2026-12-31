// Bagian interaktif halaman utama.
{
  /* ---------- Mitra: logo berganti di tempat ---------- */
  if (PARTNERS.length) {
    const box = $('#partners'), N = Math.min(7, PARTNERS.length), slots = [];
    box.innerHTML = Array.from({ length: N }, () => '<li></li>').join('');
    let next = N;
    const show = (i, k) => {
      const [f, n, dark] = PARTNERS[k], old = $('img:not(.out)', box.children[i]), im = new Image();
      im.src = pic(f, 256); im.alt = ''; im.title = n; if (dark) im.className = 'dk';
      const put = () => { old?.classList.add('out'); box.children[i].append(im); setTimeout(() => old?.remove(), 700); };
      slots[i] = k;
      old ? im.decode().then(put, () => {}) : box.children[i].append(im);
    };
    for (let i = 0; i < N; i++) show(i, i);
    let turn = 0;
    if (PARTNERS.length > N) every(box, 1300, () => {
      while (slots.includes(next % PARTNERS.length)) next++;
      show((turn++ * 3) % N, next++ % PARTNERS.length);
    });
  }

  /* ---------- Proyek: dek kartu 3D ---------- */
  if (PROJECTS.length) {
    const TOP = PROJECTS.slice(0, 6), sect = $('#projects'), deck = $('#deck'), n = TOP.length;
    $('#p-all').textContent = `All ${PROJECTS.length} projects`;
    const tints = ['#d8eeea', '#dbe4f6', '#fbecd0', '#fde0cc'];
    deck.innerHTML = TOP.map((p, i) => `<a href="${projectUrl(p.slug)}" data-i="${i}" draggable="false" aria-label="${esc(p.name)}"><img src="${pic(p.img, 1080)}" alt="" draggable="false"></a>`).join('');
    const cards = $$('a', deck);
    let at = 0;
    const go = i => {
      at = (i + n) % n;
      const p = TOP[at];
      cards.forEach((c, k) => {
        let d = (k - at + n) % n; if (d > 2) d -= n;
        c.style.setProperty('--p', d); c.style.setProperty('--a', Math.abs(d));
        c.classList.toggle('on', !d); c.tabIndex = d ? -1 : 0;
      });
      sect.style.setProperty('--tint', tints[at % tints.length]);
      $('#p-info').innerHTML = `<h3>${esc(p.name)}<span class="stat ${p.status === 'Ongoing' ? 'go' : ''}">${p.status}</span></h3><p lang="id">${esc(p.text)}</p>`;
      $('#p-open').href = projectUrl(p.slug); $('#p-open').setAttribute('aria-label', `Open project ${p.name}`);
      $$('#p-dots button').forEach((b, k) => b.setAttribute('aria-current', k === at));
    };
    $('#p-dots').innerHTML = TOP.map((p, i) => `<button type="button" data-i="${i}" aria-label="${esc(p.name)}"></button>`).join('');
    go(0);
    const stop = every(deck, 4800, () => { if (!sect.matches(':hover, :focus-within')) go(at + 1); });
    const hand = i => { stop(); go(i); };
    $('#p-dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) hand(+b.dataset.i); });
    $$('[data-step]', sect).forEach(b => b.addEventListener('click', () => hand(at + +b.dataset.step)));
    let x0 = null, moved = 0;
    deck.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; });
    addEventListener('pointerup', e => { if (x0 === null) return; moved = e.clientX - x0; x0 = null; if (Math.abs(moved) > 45) hand(at - Math.sign(moved)); });
    deck.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (Math.abs(moved) > 45 || (a && +a.dataset.i !== at)) { e.preventDefault(); if (Math.abs(moved) <= 45) hand(+a.dataset.i); }
      moved = 0;
    });
  }

  /* ---------- Labs: pilih kota, gedungnya terbangun ---------- */
  if ($('.labs button')) {
    const box = $('#labs'), show = campusDots($('#campus-art')), bs = $$('.labs button', box);
    const pick = k => { bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.lab === k)); $('#lab-go').href = `/labs?lab=${encodeURIComponent(k)}`; picked = k; show(bs.find(b => b.dataset.lab === k).dataset.fig); };
    let picked = '';
    bs.forEach(b => b.addEventListener('click', () => pick(b.dataset.lab)));
    // Mulai dibangun saat panelnya terlihat.
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); if (!picked) pick(bs[0].dataset.lab); } }, { threshold: .35 });
    watch.observe(box);
  }

  /* ---------- Percakapan contoh yang mengetik sendiri ---------- */
  if ($('#say')) {
    const q = $('#say-q'), a = $('#say-a');
    let i = 0, run = 0;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const play = async () => {
      const me = ++run;
      while (me === run) {
        const [ask, ans] = CHAT[i];
        q.textContent = ''; a.className = 'wait'; a.textContent = '';
        for (const ch of ask) { q.textContent += ch; await wait(38); if (me !== run) return; }
        a.className = 'wait on'; await wait(900); if (me !== run) return;
        a.className = 'on';
        for (const w of ans.split(' ')) { a.textContent += (a.textContent ? ' ' : '') + w; await wait(55); if (me !== run) return; }
        await wait(3200); if (me !== run) return;
        i = (i + 1) % CHAT.length;
      }
    };
    q.textContent = CHAT[0][0]; a.textContent = CHAT[0][1]; a.className = 'on';
    whileVisible($('#say'), play, () => { run++; q.textContent = CHAT[i][0]; a.textContent = CHAT[i][1]; a.className = 'on'; });
    $('#say-open').addEventListener('click', () => window.askAilo(i));
  }

  /* ---------- Tim: gugus wajah ---------- */
  if (TEAM.length) {
    const box = $('#faces'), card = $('#who'), q = $('#team-q');
    const groups = ['All', ...new Set(TEAM.map(t => t[4]))];
    const url = t => teamUrl(t[0]);
    $('#team-tabs').innerHTML = groups.map(g => `<button type="button" data-g="${esc(g)}">${esc(g)}<small>${g === 'All' ? TEAM.length : TEAM.filter(t => t[4] === g).length}</small></button>`).join('');
    box.innerHTML = TEAM.map((t, i) => `<a href="${url(t)}" data-i="${i}" tabindex="-1" aria-label="${esc(t[2])}, ${esc(t[3])}"><img src="${pic(t[1], 256)}" alt="" draggable="false"></a>`).join('');
    const els = $$('a', box);
    const nodes = TEAM.map((t, i) => { const a = i * 2.4, r = 14 * Math.sqrt(i); return { x: Math.cos(a) * r * 1.5, y: Math.sin(a) * r, r: 1, base: t[4] === groups[1] ? 1.75 : t[4] === groups[2] ? 1.28 : 1, ok: true }; });
    let W = 0, H = 0, group = 'All', hot = 0, ready = false;
    function settle(steps) {
      if (!W) return;
      const shown = nodes.filter(n => n.ok).length;
      let area = 0;
      nodes.forEach((n, i) => { n.w = (n.ok ? n.base : shown < 12 ? .5 : .42) * (i === hot ? 1.45 : 1); area += n.w ** 2 * Math.PI; });
      const unit = Math.min(Math.sqrt(W * H * .6 / area), Math.min(W, H) * .15 / .9);
      nodes.forEach(n => { n.r = Math.min(n.w * unit, Math.min(W, H) * .2); });
      for (let s = 0; s < steps; s++) {
        nodes.forEach(n => { const f = n.ok ? .022 : .006; n.x -= n.x * f * H / W; n.y -= n.y * f * 1.3; });
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j], dx = b.x - a.x || .01, dy = b.y - a.y || .01, d = Math.hypot(dx, dy), gap = a.r + b.r + 5 - d;
          if (gap > 0) { const m = b.r / (a.r + b.r), ux = dx / d * gap, uy = dy / d * gap; a.x -= ux * m; a.y -= uy * m; b.x += ux * (1 - m); b.y += uy * (1 - m); }
        }
        nodes.forEach(n => { const X = W / 2 - n.r * 1.1 - 2, Y = H / 2 - n.r * 1.1 - 2; n.x = Math.max(-X, Math.min(X, n.x)); n.y = Math.max(-Y, Math.min(Y, n.y)); });
      }
      paint();
    }
    function paint() {
      els.forEach((el, i) => {
        const n = nodes[i];
        el.style.transform = ready ? `translate(${(W / 2 + n.x - 80).toFixed(1)}px,${(H / 2 + n.y - 80).toFixed(1)}px) scale(${(n.r / 80).toFixed(3)})` : `translate(${W / 2 - 80}px,${H / 2 - 80}px) scale(0)`;
        el.classList.toggle('off', !n.ok); el.classList.toggle('hot', i === hot); el.tabIndex = i === hot ? 0 : -1;
      });
    }
    function spot(i, quiet) {
      if (i === hot && quiet) return;
      hot = i; const t = TEAM[i];
      card.innerHTML = `<h3>${esc(t[2])}</h3><p>${esc(t[3])}</p><a class="btn dark" href="${url(t)}">Open profile</a>`;
      settle(150);
    }
    function filter() {
      const s = q.value.trim().toLowerCase();
      TEAM.forEach((t, i) => { nodes[i].ok = (group === 'All' || t[4] === group) && t[2].toLowerCase().includes(s); });
      $$('#team-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === group));
      const first = nodes.findIndex(n => n.ok), count = nodes.filter(n => n.ok).length;
      $('#team-count').textContent = count ? `${count} people` : 'No one by that name in this group. Try All, or a shorter spelling.';
      if (first >= 0 && !nodes[hot].ok) spot(first);
      settle(260);
    }
    const stop = every(box, 2600, () => {
      const ok = nodes.flatMap((n, i) => n.ok ? [i] : []);
      if (ok.length > 1) spot(ok[(ok.indexOf(hot) + 7) % ok.length]);
    });
    $('#team-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { group = b.dataset.g; filter(); } });
    q.addEventListener('input', () => { stop(); filter(); });
    const over = e => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') { stop(); spot(+a.dataset.i, true); } };
    box.addEventListener('pointerover', over);
    // Layar sentuh: ketukan pertama memilih, ketukan kedua membuka profil.
    let touch = false;
    box.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    box.addEventListener('click', e => { const a = e.target.closest('a'); if (a && touch && +a.dataset.i !== hot) { e.preventDefault(); stop(); spot(+a.dataset.i); } });
    box.addEventListener('focusin', stop);
    box.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const ok = nodes.flatMap((n, i) => n.ok ? [i] : []), i = ok[(ok.indexOf(hot) + d + ok.length) % ok.length];
      if (i !== undefined) { spot(i); els[i].focus({ preventScroll: true }); }
    });
    const size = new ResizeObserver(() => { W = box.clientWidth; H = box.clientHeight; settle(400); }); size.observe(box);
    const enter = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ready = true; els.forEach((el, i) => el.style.transitionDelay = `${i * 9}ms`); paint(); setTimeout(() => els.forEach(el => el.style.transitionDelay = ''), 1300); enter.disconnect(); } }, { threshold: .15 });
    enter.observe(box);
    spot(0); filter();
  }
}
