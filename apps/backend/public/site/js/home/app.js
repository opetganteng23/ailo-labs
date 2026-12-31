{
  /* ---------- Isi halaman ---------- */
  $('#news-list').innerHTML = NEWS.slice(0, 9).map(n => `<li><a href="${newsUrl(n.slug)}"><figure><img src="${pic(n.img, 640)}" alt="" loading="lazy"></figure>
    <p class="meta">${n.date} · ${esc(n.tag)}</p><h3>${esc(n.title)}</h3></a></li>`).join('');

  /* ---------- Chat ---------- */
  // Robot AILO: matanya berkedip dan mengikuti kursor.
  function mountChat(el, onClose) {
    el.innerHTML = `<header><span class="bot">${BOT}</span><p><b>Ask AILO</b>Answers from AILO's own pages</p>
      <button class="icon" type="button" aria-label="Close chatbot"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
      <div class="log" role="log" lang="id" tabindex="0" aria-label="Conversation"><div></div></div>
      <div class="asks" lang="id"></div>
      <form class="say"><label><span class="sr">Your question</span><input type="text" maxlength="500" placeholder="Tanyakan sesuatu tentang AILO" autocomplete="off" lang="id"></label><button class="btn">Send</button></form>`;
    const log = $('.log', el), asks = $('.asks', el), form = $('.say', el), box = $('input', form);
    $('div', log).textContent = CHAT_HELLO;
    const wait = ms => new Promise(r => setTimeout(r, isStill() ? 0 : ms));
    const say = (html, cls = '') => {
      const d = document.createElement('div');
      d.className = cls; d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight;
      return d;
    };
    const offer = list => { asks.innerHTML = list.map(t => `<button type="button">${esc(t)}</button>`).join(''); asks.hidden = !list.length; };
    // Tautan jawaban hanya ke halaman situs ini atau alamat http(s).
    const safe = u => /^(\/(?!\/)|https?:\/\/)/i.test(u || '');
    let busy = false;
    const ask = async q => {
      q = q.trim(); if (!q || busy) return;
      busy = true; box.value = ''; $$('button', asks).forEach(x => x.disabled = true);
      say(esc(q), 'me');
      const typing = say('<span class="dots"><i></i><i></i><i></i></span>'), r = await send('/api/chatbot/ask', { message: q });
      typing.remove();
      const d = r.data, text = r.ok && d ? d.answer : 'Maaf, jawabannya belum bisa diambil sekarang. Coba lagi sebentar lagi.', out = say('');
      const words = text.split(' '), pace = Math.min(38, 1800 / words.length);
      if (isStill()) out.textContent = text;
      else for (const word of words) { out.textContent += (out.textContent ? ' ' : '') + word; log.scrollTop = log.scrollHeight; await wait(pace); }
      const links = (r.ok && d?.links || []).filter(l => safe(l.href));
      if (links.length) out.insertAdjacentHTML('beforeend', links.map(l => `<br><a class="more" href="${esc(l.href)}">${esc(l.label)}</a>`).join(''));
      log.scrollTop = log.scrollHeight;
      offer(r.ok && d?.suggestions?.length ? d.suggestions.slice(0, 4) : []);
      busy = false; box.focus({ preventScroll: true });
    };
    offer(CHAT.map(c => c[0]));
    $('header button', el).addEventListener('click', onClose);
    asks.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
    form.addEventListener('submit', e => { e.preventDefault(); ask(box.value); });
    return ask;
  }
  if ($('#fab')) {
    const panel = $('#chat-float'), fab = $('#fab'); let ask;
    $('.bot', fab).innerHTML = BOT;
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || isStill()) return; const b = fab.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height * .3, d = Math.hypot(x, y) || 1; fab.style.setProperty('--ex', `${(x / d * 3).toFixed(2)}px`); fab.style.setProperty('--ey', `${(y / d * 2.4).toFixed(2)}px`); }, { passive: true });
    const toggle = show => {
      if (show && !panel.innerHTML) ask = mountChat(panel, () => toggle(false));
      panel.hidden = !show; fab.setAttribute('aria-expanded', show);
      fab.setAttribute('aria-label', show ? 'Close AILO chatbot' : 'Open AILO chatbot');
      show ? $('.say input', panel).focus() : fab.focus();
    };
    fab.addEventListener('click', () => toggle(panel.hidden));
    window.askAilo = i => { toggle(true); ask(CHAT[i][0]); };
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  }

  /* ---------- Baris geser ---------- */
  $$('.arrows').forEach(box => {
    const rail = $('#' + box.dataset.for), [prev, nxt] = $$('button', box);
    const sync = () => {
      prev.disabled = rail.scrollLeft < 8;
      nxt.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) rail.scrollBy({ left: b.dataset.dir * rail.clientWidth * 0.8, behavior: isStill() ? 'auto' : 'smooth' });
    });
    rail.addEventListener('scroll', sync, { passive: true });
    addEventListener('rails', sync);
    const railWatch = new ResizeObserver(sync); railWatch.observe(rail);
  });

  /* ---------- Dialog dan pencarian ---------- */
  const menu = $('#menu'), search = $('#search'), roadmap = $('#roadmap');
  for (const d of [menu, search, roadmap].filter(Boolean)) d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close], a')) d.close();
  });
  $('#open-menu').addEventListener('click', () => menu.showModal());
  $('#open-roadmap')?.addEventListener('click', () => roadmap.showModal());
  {
    const index = [
      ...PAGES.map(([kind, title, href, words]) => ({ kind, title, href, words })),
      ...PROJECTS.map(p => ({ kind: 'Project', title: p.name, href: projectUrl(p.slug), words: p.text })),
      ...TEAM.map(t => ({ kind: 'Person', title: t[2], href: teamUrl(t[0]), words: t[3] })),
      ...BOOKS.map(b => ({ kind: 'Book', title: b.title, href: bookUrl(b.id), words: `${b.by.map(x => TEAM.find(t => t[0] === x)?.[2] || '').join(' ')} ${b.sub || ''} ${b.find || ''} buku` })),
      ...SERVICES.map(s => ({ kind: 'Service', title: s.name, href: serviceUrl(s.id), words: `${s.need} ${s.find || ''} layanan` })),
      ...NEWS.map(n => ({ kind: 'News', title: n.title, href: newsUrl(n.slug), words: n.tag })),
    ].map(x => ({ ...x, key: `${x.title} ${x.words} ${x.kind}`.toLowerCase() }));
    const start = ['Ajukan peminjaman', 'Become a member', 'Contact form', ...PROJECTS.slice(0, 2).map(p => p.name)];
    const q = $('#q'), list = $('#results');
    const render = () => {
      const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      const inTitle = x => terms.every(t => x.title.toLowerCase().includes(t));
      const hits = terms.length
        ? index.filter(x => terms.every(t => x.key.includes(t))).sort((a, b) => inTitle(b) - inTitle(a)).slice(0, 12)
        : start.map(s => index.find(x => x.title === s)).filter(Boolean);
      list.innerHTML = hits.map(x => `<li><a href="${esc(x.href)}">${esc(x.title)}<small>${x.kind}</small></a></li>`).join('')
        || '<li><p>Nothing found. Try a shorter word, or a person’s first name.</p></li>';
      $('#s-count').textContent = terms.length ? `${hits.length} results` : '';
    };
    const show = () => { if (search.open || menu.open || roadmap?.open) return; q.value = ''; render(); search.showModal(); q.focus(); };
    $('#open-search').addEventListener('click', show);
    q.addEventListener('input', render);
    search.addEventListener('keydown', e => {
      const links = $$('a', list), at = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); links[Math.min(at + 1, links.length - 1)]?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); at <= 0 ? q.focus() : links[at - 1].focus(); }
      if (e.key === 'Enter' && document.activeElement === q) links[0]?.click();
    });
    addEventListener('keydown', e => {
      const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); show(); }
    });
  }

  /* ---------- Kartu member ---------- */
  {
    const card = $('#card'), scene = $('#scene');
    $('#f-name').addEventListener('input', e => { $('#c-name').textContent = e.target.value.trim() || 'Nama Kamu'; });
    $('#f-role').addEventListener('change', e => { $('#c-role').textContent = e.target.value; });
    $('#card-form').addEventListener('submit', e => e.preventDefault());
    const tilt = (x, y) => { card.style.setProperty('--x', x); card.style.setProperty('--y', y); };
    scene.addEventListener('pointermove', e => {
      if (isStill() || e.pointerType === 'touch') return;
      const b = scene.getBoundingClientRect();
      tilt(((e.clientX - b.left) / b.width * 2 - 1).toFixed(3), ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3));
    });
    scene.addEventListener('pointerleave', () => tilt(0, 0));
  }

  // Setelah memilih menu, fokus pindah ke panel tujuan supaya pengguna papan ketik mulai dari sana.
  addEventListener('click', e => {
    const a = e.target.closest('#top-bar a[href^="#"], #menu a[href^="#"]'), to = a && a.hash.length > 1 && $(a.hash);
    if (!to) return;
    // Research berada di panel peta: di desktop panelnya ditampilkan utuh, lalu ketiga areanya disorot.
    if (a.hash === '#threads') { to.classList.remove('hint-on'); void to.offsetWidth; to.classList.add('hint-on'); if (innerWidth > 900) { e.preventDefault(); setTimeout(() => $('#about').scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }), 30); } }
    if (!to.hasAttribute('tabindex')) to.tabIndex = -1;
    setTimeout(() => to.focus({ preventScroll: true }));
  });

  /* ---------- Navigasi ---------- */
  {
    const bar = $('#top-bar'), mark = $('#nav-mark');
    const links = $$('#top-bar nav > a[data-in]');
    // Satu menu mewakili beberapa panel.
    const secs = links.flatMap(a => a.dataset.in.split(' ').map(id => [$('#' + id), a])).filter(([s]) => s);
    let current;
    const move = a => { mark.style.transform = a ? `translateX(${a.offsetLeft + 10}px) scaleX(${(a.offsetWidth - 20) / 100})` : 'scaleX(0)'; };
    const update = () => {
      bar.classList.toggle('solid', scrollY > 40);
      const line = innerHeight * 0.35;
      const now = secs.find(([s]) => { const b = s.getBoundingClientRect(); return b.top <= line && b.bottom > line; })?.[1];
      if (now === current) return;
      current = now;
      links.forEach(a => a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      move(current);
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', () => move(current));
    update();
  }

  /* ---------- Gerak ---------- */
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => reveal.observe(el));

  const field = createField($('#field'));
  const setStill = v => {
    root.classList.toggle('still', v);
    field.pause(v);
    dispatchEvent(new Event('stillchange'));
    $$('.motion').forEach(b => b.textContent = v ? 'Play motion' : 'Pause motion');
  };
  let saved = null;
  try { saved = localStorage.getItem('ailo-still'); } catch {}
  setStill(saved === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : saved === '1');
  $$('.motion').forEach(b => b.addEventListener('click', () => {
    const v = !isStill(); setStill(v);
    try { localStorage.setItem('ailo-still', v ? '1' : '0'); } catch {}
  }));

  if (!isStill()) $$('[data-n]').forEach(el => {
    const end = +el.dataset.n, text = el.textContent, t0 = performance.now() + 600;
    const tick = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / 1300));
      el.textContent = k < 1 ? Math.round(end * (1 - (1 - k) ** 3)) : text;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { el.textContent = text; }, 2600);
  });
}
