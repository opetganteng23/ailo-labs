// Halaman Services (daftar) dan /services/… (rincian).
const press = (list, on) => list.forEach((b, i) => b.setAttribute('aria-pressed', i === on));
const askUrl = s => `/contact?topic=Services&about=${encodeURIComponent(s.name)}`;
const arrive = el => { el.classList.remove('arrive'); void el.offsetWidth; el.classList.add('arrive'); [...el.querySelectorAll('[data-i]')].forEach((x, i) => x.style.setProperty('--i', i)); };

if ($('#s2')) {
  const PER = 8, goals = $('#goals'), show = serviceDots($('#s-art'), 'dark');
  let at = Math.max(0, SERVICES.findIndex(s => s.id === new URLSearchParams(location.search).get('id'))), all = at >= PER;
  const list = () => {
    goals.innerHTML = SERVICES.slice(0, all ? undefined : PER).map((s, i) => `<button type="button" data-s="${i}" aria-pressed="${i === at}">${esc(s.need || s.name)}</button>`).join('')
      + (SERVICES.length > PER && !all ? `<button type="button" class="new" data-all>${SERVICES.length - PER} more</button>` : '');
  };
  const pick = i => {
    const s = SERVICES[at = i];
    press($$('[data-s]', goals), i); show(s.fig);
    $('#s-one').innerHTML = `<div><h2>${esc(s.name)}</h2><p lang="id">${esc(s.text)}</p><p class="acts"><a class="btn dark" href="${serviceUrl(s.id)}">See details</a><a class="btn line" href="${askUrl(s)}">Ask about this service</a></p></div>
      <ul lang="id">${s.groups.map((g, k) => `<li data-i><a href="${serviceUrl(s.id, k + 1)}"><b>${esc(g.name)}</b><span>${esc(g.text)}</span></a></li>`).join('')}</ul>`;
    arrive($('#s-one'));
    history.replaceState(null, '', `?id=${s.id}`);
  };
  goals.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-all')) { all = true; list(); $$('button', goals)[PER].focus(); } else pick(+b.dataset.s); });
  if (SERVICES.length) { list(); pick(at); } else { $('#ask').hidden = $('#s2').hidden = true; show(); }
}

if ($('#d1')) {
  const q = new URLSearchParams(location.search), s = SERVICES.find(x => x.id === CURRENT);
  const rows = l => l.map(([t, d]) => `<li data-i><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('');
  $('#d1 .wrap').innerHTML = `<div class="d-top"><div><a class="back" href="/services?id=${encodeURIComponent(s.id)}">All services</a><h1>${esc(s.name)}</h1><p lang="id">${esc(s.head)}</p><a class="btn" lang="id" href="${askUrl(s)}">${esc(s.cta)}</a></div><canvas id="s-art" aria-hidden="true"></canvas></div>
    <dl lang="id">${s.facts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
  serviceDots($('#s-art'), 'dark')(s.fig);

  // Kelompok layanan
  $('#d2 .wrap').innerHTML = `<div><h2 lang="id">Yang bisa kami kerjakan</h2><div class="opts" id="g-tabs" role="group" aria-label="Kelompok layanan">${s.groups.map(g => `<button type="button">${esc(g.name)}</button>`).join('')}</div><div id="g-side" lang="id"></div></div><ul class="cells" id="g-items" lang="id"></ul>`;
  const gt = $$('#g-tabs button'), group = i => { const g = s.groups[i]; press(gt, i); $('#g-side').innerHTML = `<p>${esc(g.text)}</p><p class="out"><b>${esc(g.out[0])}</b>${esc(g.out[1])}</p>`; $('#g-items').innerHTML = rows(g.items); arrive($('#g-items')); };
  gt.forEach((b, i) => b.addEventListener('click', () => group(i)));
  const g0 = Math.min(s.groups.length, Math.max(1, +q.get('g') || 1)) - 1; group(g0);
  if (q.get('g')) requestAnimationFrame(() => $('#d2').scrollIntoView());

  // Bentuk kerja sama dan alasan memilih AILO, satu panel
  $('#d3 .wrap').innerHTML = `<div class="opts" id="f-tabs" role="group" aria-label="Info layanan" lang="id"><button type="button">${esc(s.forms[0])}</button><button type="button">${esc(s.why[0])}</button></div><div id="f-body" lang="id"></div>`;
  const ft = $$('#f-tabs button'), info = i => {
    press(ft, i);
    $('#f-body').innerHTML = i ? `<ul class="cells">${rows(s.why[1])}</ul>` : `<ul class="modes">${s.forms[1].map(([a, b, c]) => `<li data-i><strong>${esc(a)}</strong><b>${esc(b)}</b><span>${esc(c)}</span></li>`).join('')}</ul>`;
    arrive($('#f-body'));
  };
  ft.forEach((b, i) => b.addEventListener('click', () => info(i))); info(0);

  // Alur kerja: titik oranye berjalan dari langkah ke langkah
  $('#d4 .wrap').innerHTML = `<div class="d-end" lang="id"><h2>${esc(s.end[0])}</h2><p>${esc(s.end[1])}</p><p class="acts"><a class="btn" href="${askUrl(s)}">${esc(s.cta)}</a><a class="wa" href="${esc(CONTACT.wa)}">WhatsApp</a></p></div>
    <ol class="way" lang="id">${s.steps.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>`;
  const li = $$('.way li'); let step = 0;
  const go = i => { step = i; li.forEach((x, k) => { x.classList.toggle('on', k === i); x.classList.toggle('past', k < i); }); };
  go(0); every($('.way'), 2400, () => { if (!$('.way').matches(':hover')) go((step + 1) % li.length); });
  li.forEach((x, i) => x.addEventListener('pointerenter', () => go(i)));
}
