// Research, Labs, Join, Contact. Setiap bagian hanya jalan di halamannya.
const param = new URLSearchParams(location.search);
const seq = el => [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
const press = (list, on) => list.forEach((b, i) => b.setAttribute('aria-pressed', i === on));
const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';

/* ========== Research ========== */
if ($('#r1') && AREAS.length) {
  const shape = makeCloud($('#cloud'), $('#r1')), YEARS = ['2025–26', '2027', '2029', '2032'];
  const ICON = ['<circle pathLength="1" cx="12" cy="12" r="9"/><circle pathLength="1" cx="12" cy="12" r="5"/><path pathLength="1" class="o" d="M12 12 21 3M17 3h4v4"/>',
    '<circle pathLength="1" cx="5" cy="19" r="2.4"/><circle pathLength="1" cx="19" cy="5" r="2.4"/><path pathLength="1" class="o" d="M7.4 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8.6"/>',
    '<circle pathLength="1" cx="12" cy="12" r="2.4"/><path pathLength="1" d="M7 17a7 7 0 0 1 0-10M17 7a7 7 0 0 1 0 10"/><path pathLength="1" class="o" d="M4 20A11.300 11.300 0 0 1 4 4M20 4a11.300 11.300 0 0 1 0 16"/>'];
  $('#pick').innerHTML = AREAS.map(a => `<button type="button">${esc(a.name)}</button>`).join('');
  const MAP = AREAS.filter(a => a.road); $('#r4').hidden = !MAP.length;
  $('#map').innerHTML = `<colgroup><col></colgroup><thead><tr><th><span class="sr">Area</span></th>${YEARS.map(y => `<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${MAP.map(a => `<tr><th scope="row"><button type="button">${esc(a.name)}</button></th>${a.road.map((r, i) => r ? `<td data-y="${r[0]}">${esc(r[1])}${r[2] ? ` <b>Target: ${esc(r[2])}</b>` : ''}</td>` : '<td class="none2"><span class="sr">Tidak ada target</span></td>').join('')}</tr>`).join('')}</tbody>`;
  const btns = $$('#pick button'), rows = $$('#map tbody tr');
  const go = (i, save) => {
    const a = AREAS[i], t = TEAM.find(x => x[0] === a.lead);
    const m = MAP.indexOf(a);
    press(btns, i); press(rows.map(r => $('button', r)), m); rows.forEach((r, k) => r.classList.toggle('on', k === m)); shape(i % 3);
    $('#r2 .wrap').innerHTML = `<div class="duo2"><div class="sw"><h2>${esc(a.name)}</h2><p class="lede2">${esc(a.lede)}</p>${a.intro ? `<p class="in2">${esc(a.intro)}</p>` : ''}${t ? `<a class="boss" href="${teamUrl(t[0])}"><img src="${pic(t[1], 256)}" alt=""><span><small>Research Lead</small>${esc(t[2])}</span></a>` : ''}<p class="full"><a class="more" href="/research/${encodeURIComponent(a.slug)}">Baca halaman risetnya</a></p></div>
      ${a.focus.length ? `<div><h2 class="sr">Fokus riset</h2><ul class="focus sw">${a.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}</div>`;
    $('#r3').hidden = !a.way;
    if (a.way) $('#r3 .wrap').innerHTML = `<ul class="way sw">${['Tujuan', 'Pendekatan', 'Dampak'].map((h, k) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><h2>${h}</h2><p>${esc(a.way[k])}</p></li>`).join('')}</ul>`;
    $$('.sw').forEach(seq);
    if (save) history.replaceState(null, '', `?area=${a.slug}`);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i, true)));
  rows.forEach((r, i) => r.addEventListener('click', () => go(AREAS.indexOf(MAP[i]), true)));
  go(Math.max(0, AREAS.findIndex(a => a.slug === param.get('area'))));
}

/* ========== Isian bersama ========== */
const fl = (k, label, o = {}) => { const at = `name="${k}" placeholder="${o.ph || ' '}" ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.req ? 'required' : ''} ${o.pat ? `pattern="${o.pat}"` : ''} maxlength="${o.max || 200}"`; return `<label class="fl ${o.cls || ''}">${o.area ? `<textarea ${at} rows="2">${esc(o.val || '')}</textarea>` : `<input type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} value="${esc(o.val || '')}" ${at}>`}<span>${label}${o.opt ? ` <small>(${o.opt === true ? 'optional' : o.opt})</small>` : ''}</span></label>`; };
const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M4 16v3h16v-3"/></svg>';
const fileIn = f => `<b>${esc(f.name)}</b>${f.size < 1048576 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1048576).toFixed(1)} MB`} <em>Replace</em>`;
const dropBox = (k, title, text, accept, file, cls = '') => `<label class="drop ${cls} ${file ? 'has' : ''}" data-k="${k}">${UP}<span>${file ? fileIn(file) : `<b>${title}</b>${text}`}</span><input class="sr" type="file" name="${k}" accept="${accept}"></label>`;
const MAIL = '[^@\\s]+@[^@\\s]+\\.[^@\\s]+', PHONE = '\\+?[0-9 \\-]{9,18}';

/* ========== Labs ========== */
if ($('#l1') && LABS.length) {
  const bk = $('#bk'), HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16], pad = n => String(n).padStart(2, '0');
  const now = new Date(); let lab = Math.max(0, LABS.findIndex(l => l.key === param.get('lab') || l.fig === param.get('lab')));
  let view = new Date(now.getFullYear(), now.getMonth(), 1), day = null, picked = [], busy = [], known = false, ask = 0, dev = '', sent = false;
  const taken = (d, h) => { const a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h), b = new Date(+a + 36e5); return busy.some(x => x.status === 'approved' && (!dev || !x.device || x.device === dev) && new Date(x.startDateTime) < b && new Date(x.endDateTime) > a); };
  const past = (d, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h) <= new Date();

  const long = d => d.toLocaleDateString(window.SITE_LANG === 'id' ? 'id-ID' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const sessions = () => picked.reduce((r, h) => { const l = r.at(-1); l && l[1] === h ? l[1] = h + 1 : r.push([h, h + 1]); return r; }, []);
  const hours = () => {
    $('#day').textContent = day ? long(day) : 'Pick a day first';
    $('#hint').textContent = known === null ? 'Availability could not be loaded. The lab admin will check your slot before approving it.' : !known ? 'Checking availability.' : day ? 'Tap several slots for a longer session.' : 'Greyed-out days have passed. Striped days are fully booked.';
    $('#hrs').innerHTML = HOURS.map(h => { const off = !day || taken(day, h) || past(day, h); return `<button type="button" class="${h < 12 ? 'am' : h < 15 ? 'mid' : 'pm'}" data-h="${h}" aria-pressed="${picked.includes(h)}" ${off ? 'disabled' : ''}>${pad(h)}:00</button>`; }).join('');
    // Jam yang tidak berurutan ditulis sebagai beberapa sesi.
    const runs = sessions();
    $('#p-lab').textContent = LABS[lab].name; $('#send').textContent = bk.hidden ? 'Continue' : 'Send booking request'; $('#p-date').textContent = day ? day.toLocaleDateString(window.SITE_LANG === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not chosen';
    $('#p-time').textContent = runs.map(([a, b]) => `${pad(a)}:00–${pad(b)}:00`).join(', ') || 'Not chosen'; $('#p-dur').textContent = picked.length ? `${picked.length} ${picked.length > 1 ? 'hours' : 'hour'}` : 'Not chosen';
    $('#send').disabled = !(day && picked.length);
  };
  const month = () => {
    const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (view.getDay() + 6) % 7;
    $('#month').textContent = view.toLocaleDateString(window.SITE_LANG === 'id' ? 'id-ID' : 'en-GB', { month: 'long', year: 'numeric' });
    $('#mprev').disabled = y === now.getFullYear() && m === now.getMonth();
    $('#cal').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<small>${d}</small>`).join('') + '<i></i>'.repeat(lead) + Array.from({ length: n }, (_, i) => {
      const d = new Date(y, m, i + 1), full = HOURS.every(h => taken(d, h));
      return `<button type="button" data-d="${i + 1}" class="${full ? 'full' : ''} ${d.getDay() % 6 ? '' : 'we'} ${d.toDateString() === now.toDateString() ? 'today' : ''}" aria-pressed="${!!day && +d === +day}" aria-label="${long(d)}${full ? ', fully booked' : ''}" ${full || past(d, 16) ? 'disabled' : ''}>${i + 1}</button>`;
    }).join('');
  };
  // Hari pertama yang masih bisa dipesan langsung terpilih, jadi jamnya siap diklik.
  const firstDay = () => { const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(), ds = Array.from({ length: n }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1)).filter(d => !past(d, 15)); return ds.find(d => d.getDay() % 6) || ds[0] || null; };
  const load = async () => {
    const me = ++ask; busy = []; known = false; month(); hours();
    let r = null; try { r = await (await fetch(`/api/labs/${encodeURIComponent(LABS[lab].slug)}/availability?month=${view.getFullYear()}-${pad(view.getMonth() + 1)}`)).json(); } catch {}
    if (me !== ask) return;
    if (r?.success) { busy = r.data; known = true; picked = picked.filter(h => !taken(day, h)); } else known = null;
    month(); hours();
  };
  $('#campus').innerHTML = LABS.map(l => `<button type="button"><b>${esc(l.city)}</b><span>${esc(l.place)}</span></button>`).join('');
  const showLab = campusDots($('#campus-art'));
  const setLab = i => { lab = i; press($$('#campus button'), i); showLab(LABS[i].fig); picked = []; dev = ''; devices(); back(); load(); };
  // Pinjam seluruh lab, atau satu alat yang sedang tersedia.
  const devices = () => { const l = LABS[lab].devices.filter(d => d.status === 'available'), s = $('#p-dev'); s.hidden = !l.length; s.innerHTML = '<option value="">Whole lab</option>' + l.map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join(''); };
  $('#p-dev').addEventListener('change', e => { dev = e.target.value; picked = day ? picked.filter(h => !taken(day, h)) : []; month(); hours(); });
  $$('#campus button').forEach((b, i) => b.addEventListener('click', () => { setLab(i); history.replaceState(null, '', `?lab=${encodeURIComponent(LABS[i].key)}`); }));
  const turn = d => { view = new Date(view.getFullYear(), view.getMonth() + d, 1); day = firstDay(); picked = []; load(); };
  $('#mprev').addEventListener('click', () => turn(-1)); $('#mnext').addEventListener('click', () => turn(1));
  $('#cal').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = b.dataset.d; day = new Date(view.getFullYear(), view.getMonth(), +n); picked = []; month(); hours(); $(`#cal [data-d="${n}"]`).focus({ preventScroll: true }); });
  $('#hrs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const h = +b.dataset.h; picked = picked.includes(h) ? picked.filter(x => x !== h) : [...picked, h].sort((a, c) => a - c); hours(); $(`#hrs [data-h="${h}"]`).focus({ preventScroll: true }); });

  // Langkah kedua: data diri, di panel yang sama. Tiket di kanan ikut terisi.
  const pass = $('.pass'), v = { people: 1 };
  const err = t => { $('.err', bk).textContent = t; };
  const who = () => { $('#p-who').innerHTML = v.name?.trim() ? `<b>${esc(v.name.trim())}</b>${esc([v.card, `${v.people} ${v.people > 1 ? 'people' : 'person'}`].filter(Boolean).join(' · '))}` : ''; };
  const form = () => {
    bk.innerHTML = `<div class="bk-h"><h2>Your details</h2><button type="button" id="bk-back">Change time</button></div><div class="g3 slide-in">
      ${fl('name', 'Full name', { req: 1, auto: 'name', val: v.name })}${fl('card', 'Member card number', { req: 1, ph: 'AILO-2026-0001', pat: 'AILO-[0-9]{4}-[0-9]{4,6}', val: v.card, max: 17 })}${fl('email', 'Email on your member card', { req: 1, type: 'email', pat: MAIL, auto: 'email', val: v.email })}
      ${fl('phone', 'WhatsApp', { req: 1, type: 'tel', pat: PHONE, ph: '+62 8…', auto: 'tel', val: v.phone })}<div class="step1" role="group" aria-label="Number of people">People<div><button type="button" data-p="-1" aria-label="Fewer people">−</button><output>${v.people}</output><button type="button" data-p="1" aria-label="More people">+</button></div></div>${dropBox('letter', 'Request letter', 'Optional. PDF, JPG or PNG', 'image/png,image/jpeg,application/pdf', v.letter)}
      ${fl('why', 'What will you use the lab for?', { req: 1, area: 1, cls: 'w3', ph: 'e.g. Training a vision model for my thesis', val: v.why, max: 600 })}</div>
      <div class="ends"><label class="chk"><input type="checkbox" name="rules" ${v.rules ? 'checked' : ''}>I've read the lab rules.</label><p class="err" role="alert"></p></div>`;
    seq($('.slide-in', bk)); people(0);
  };
  const people = d => { v.people = Math.min(40, Math.max(1, v.people + d)); $('output', bk).textContent = v.people; $('[data-p="-1"]', bk).disabled = v.people === 1; who(); };
  const stepTo = two => { $('#slot').hidden = two; bk.hidden = !two; $('#send').textContent = two ? 'Send booking request' : 'Continue'; $('.stamp', pass)?.remove(); $('#send').hidden = false; $('#p-dev').disabled = false; };
  function back() { if (sent) { sent = false; delete v.why; delete v.rules; } if (!bk.hidden) stepTo(false); }
  $('#send').addEventListener('click', () => {
    if (bk.hidden) { form(); stepTo(true); $('[name=name]', bk).focus({ preventScroll: true }); if (innerWidth < 901) bk.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }); return; }
    const SAY = { name: 'Enter your full name.', card: 'Enter the card number as printed, like AILO-2026-0001.', email: 'Enter the email on your member card.', phone: 'Enter a WhatsApp number we can reach.', why: 'Tell the lab admin what you will use the lab for.' };
    const bad = Object.keys(SAY).map(k => $(`[name=${k}]`, bk)).find(x => !x.value.trim() || !x.checkValidity() || (x.name === 'why' && x.value.trim().length < 5));
    if (bad) { bad.setAttribute('aria-invalid', 'true'); err(SAY[bad.name]); bad.focus(); return; }
    if (!v.rules) { err('Tick the lab rules to continue.'); $('[name=rules]', bk).focus(); return; }
    submit();
  });
  let sending = false;
  const submit = async () => {
    if (sending) return;
    const go = $('#send'), stop = t => { sending = false; go.disabled = false; go.textContent = 'Send booking request'; err(t); };
    sending = true; go.disabled = true; go.textContent = 'Sending'; err('');
    let letterUrl = '';
    if (v.letter) { const r = await upload(v.letter); if (!r.ok) return stop(`The request letter did not upload. ${r.error}`); letterUrl = r.data.url; }
    // Jam yang tidak berurutan dikirim sebagai beberapa permintaan, supaya jam di antaranya tidak ikut terpesan.
    const at = h => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h).toISOString(), all = sessions();
    const purpose = `${v.why.trim()}${v.people > 1 ? ` (${v.people} people)` : ''}${letterUrl ? `\nRequest letter: ${location.origin}${letterUrl}` : ''}`;
    for (const [i, [a, b]] of all.entries()) {
      const r = await send('/api/bookings', { borrowerName: v.name.trim(), borrowerEmail: v.email.trim(), borrowerPhone: v.phone.trim(), memberCardId: v.card.trim(), lab: LABS[lab].id, device: dev || undefined, purpose, startDateTime: at(a), endDateTime: at(b) });
      if (!r.ok) {
        // Sesi yang sudah terkirim dilepas dari pilihan, jadi mencoba lagi tidak menggandakannya.
        const done = all.slice(0, i); picked = picked.filter(h => !done.some(([x, y]) => h >= x && h < y)); hours();
        return stop(`${done.length ? `${done.map(([x, y]) => `${pad(x)}:00–${pad(y)}:00`).join(', ')} was sent. ${pad(a)}:00–${pad(b)}:00 was not. ` : ''}${r.error}`);
      }
    }
    sending = false; sent = true; go.disabled = false; $('#p-dev').disabled = true;
    bk.innerHTML = `<div class="done" role="status" tabindex="-1">${TICK}<h2>Request sent.</h2><p>The lab admin will review it. Once it is approved, an email with your access QR goes to ${esc(v.email.trim())}. The QR only works during the time you booked.</p><p class="acts"><button type="button" class="btn dark" id="bk-more">Book another slot</button><a class="btn line" href="/">Back to home</a></p></div>`;
    pass.insertAdjacentHTML('beforeend', '<b class="stamp">Sent</b>'); go.hidden = true; $('.done', bk).focus({ preventScroll: true });
  };
  bk.addEventListener('submit', e => { e.preventDefault(); $('#send').click(); });
  bk.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (sending) return; if (b.id === 'bk-more') { picked = []; back(); load(); } else if (b.id === 'bk-back') { stepTo(false); $('#send').focus({ preventScroll: true }); } else if (b.dataset.p) people(+b.dataset.p); });
  bk.addEventListener('input', e => {
    const x = e.target; x.removeAttribute('aria-invalid'); err(''); if (x.type === 'file') return;
    // Nomor kartu ditata sendiri: AILO-2026-0001.
    if (x.name === 'card' && e.inputType !== 'deleteContentBackward') { const n = x.value.replace(/\D/g, ''); if (n) x.value = `AILO-${n.slice(0, 4)}${n.length > 4 ? `-${n.slice(4, 10)}` : ''}`; }
    v[x.name] = x.type === 'checkbox' ? x.checked : x.value; who();
  });
  const letter = f => { if (!f) return; if (!/^(image\/(png|jpeg)|application\/pdf)$/.test(f.type)) return err('Use a PDF, JPG or PNG file.'); if (f.size > 5 * 2 ** 20) return err('That file is over 5 MB. Choose a smaller one.'); v.letter = f; $('.drop', bk).classList.add('has'); $('.drop span', bk).innerHTML = fileIn(f); };
  bk.addEventListener('change', e => { if (e.target.type === 'file') letter(e.target.files[0]); });
  for (const ev of ['dragover', 'dragleave', 'drop']) bk.addEventListener(ev, e => { const d = e.target.closest('.drop'); if (!d) return; e.preventDefault(); d.classList.toggle('over', ev === 'dragover'); if (ev === 'drop') letter(e.dataTransfer.files[0]); });
  const STATE = { available: 'Available', booked: 'In use', maintenance: 'Under maintenance' };
  $('#sites').innerHTML = LABS.map(l => `<li>${l.photo ? `<img class="site-p" src="${pic(l.photo, 1080)}" alt="" loading="lazy">` : ''}<h2>${esc(l.city)}</h2><address lang="id">${esc(l.address || l.name)}</address>${l.description ? `<p lang="id">${esc(l.description)}</p>` : ''}${l.capacity ? `<p>Room for ${l.capacity} people</p>` : ''}${l.facilities ? `<p lang="id" class="fac">${esc(l.facilities)}</p>` : ''}
    ${l.devices.length ? `<ul class="gear">${l.devices.map(d => `<li>${d.photo ? `<img src="${pic(d.photo, 128)}" alt="" loading="lazy">` : ''}<span><b>${esc(d.name)}</b>${d.spec ? `<small>${esc(d.spec)}</small>` : ''}</span><em class="${d.status === 'available' ? 'ok' : ''}">${STATE[d.status] || esc(d.status)}</em></li>`).join('')}</ul>` : '<p>No devices listed yet.</p>'}<a class="more" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.q)}">Open in Maps</a></li>`).join('');
  day = firstDay(); if (!day) { view = new Date(now.getFullYear(), now.getMonth() + 1, 1); day = firstDay(); }
  setLab(lab);
  if (location.hash === '#l2') requestAnimationFrame(() => $('#l2').scrollIntoView());
}

/* ========== Join ========== */
if ($('#j1')) {
  const KINDS = [['Peneliti Mahasiswa', 'Student doing research with AILO'], ['Peneliti', 'Researcher or research staff'], ['Dosen', 'Lecturer at Telkom University or a partner campus'], ['Peneliti Alumni', 'Graduate who researched with AILO']];
  const FAC = FACULTIES;
  const TOPIC = TOPICS;
  const WORK = WORK_KINDS.map(k => k[1]);
  const v = { kind: 'Peneliti Mahasiswa', level: 'S1', institution: 'Telkom University' }, tags = [], works = [];
  let step = 0;
  const form = $('#reg'), val = k => esc(v[k] || '');
  const field = (k, label, o = {}) => fl(k, label, { ...o, val: v[k] }), drop = (k, title, text, accept, cls) => dropBox(k, title, text, accept, v[k], cls);
  // Kotak foto berbentuk potret, sama seperti di kartu. Foto terpilih langsung tampil di dalamnya.
  let faceUrl = '';
  const faceIn = () => faceUrl ? `<img src="${faceUrl}" alt=""><span>Change</span>` : `${UP}<span>Photo 3x4</span>`;
  const face = () => `<label class="drop face" data-k="photo"><i>${faceIn()}</i><input class="sr" type="file" name="photo" accept="image/png,image/jpeg" aria-label="Your photo" aria-describedby="face-hint"></label>`;
  const student = () => v.kind === 'Peneliti Mahasiswa', telu = () => /telkom/i.test(v.institution || '');
  const affil = () => [v.institution, v.program, v.nim && `NIM/NIP ${v.nim}`, v.year && `Angkatan ${v.year}`].filter(Boolean).join(' · ');
  const VIEWS = [
    () => `<h2>Your account</h2><p>We'll send your confirmation and member card to this email.</p><div class="g3 acc">${face()}<p class="hint" id="face-hint">3x4 portrait, plain background, face clearly visible. JPG or PNG.</p>
      ${field('name', 'Full name, with titles', { cls: 'w2', req: 1, ph: 'e.g. Nama Lengkap, S.Kom.', auto: 'name' })}${field('email', 'Email', { type: 'email', req: 1, pat: MAIL, ph: 'nama@student.telkomuniversity.ac.id', auto: 'email' })}${field('phone', 'WhatsApp', { type: 'tel', opt: true, pat: PHONE, ph: '+62 8…', auto: 'tel' })}</div>`,
    () => `<h2>Category & affiliation</h2><p>Pick the one that fits you today. Our team can adjust it during review.</p><fieldset class="kinds"><legend class="sr">Member category</legend>${KINDS.map(([n, h]) => `<label><input type="radio" name="kind" value="${n}" ${v.kind === n ? 'checked' : ''}><span><b>${n}</b>${h}</span></label>`).join('')}</fieldset>
      <div class="g3 g4">${student() ? `<div class="step1 lv" role="radiogroup" aria-label="Study level">Level<div class="opts">${['S1', 'S2', 'S3'].map(l => `<label><input type="radio" name="level" value="${l}" ${v.level === l ? 'checked' : ''}>${l}</label>`).join('')}</div></div>` : ''}${field('institution', 'Institution')}
      ${telu() ? `<label class="fl"><select name="faculty"><option value="">Not applicable</option>${FAC.map(f => `<option ${v.faculty === f ? 'selected' : ''}>${f}</option>`).join('')}</select><span>Faculty</span></label>` : ''}
      ${field('program', 'Study program / unit', { ph: 'e.g. S2 Informatika' })}${field('nim', 'NIM / NIP / NIDN')}${field('year', v.kind === 'Peneliti Alumni' ? 'Graduation year' : 'Entry year', { ph: '2025', mode: 'numeric', pat: '(19|20)[0-9]{2}', max: 4 })}
      ${v.kind === 'Dosen' ? '' : field('referee', 'Referee Dosen', { opt: true, ph: 'mis. Prof. Dr. Suyanto' })}</div>`,
    () => `<h2>Interests & proof</h2><p>Tap the topics you work on, then add one document that proves your affiliation.</p><div class="minat"><label class="topic-in"><span class="sr">Search or add a topic</span><input type="search" id="tag-in" maxlength="60" placeholder="Search topics, or type your own" autocomplete="off"></label><div class="opts" id="tags" role="group" aria-label="Research interests"></div>
      ${drop('proof', 'Proof of affiliation', 'KTM, ID Pegawai, surat tugas or ijazah. PDF, JPG or PNG, max 5 MB.', 'image/png,image/jpeg,application/pdf')}</div>
      <details class="xtra"><summary>Add profile links, a bio or your works (optional)</summary><div class="g3">${field('linkedin', 'LinkedIn', { ph: 'linkedin.com/in/…' })}${field('orcid', 'ORCID', { ph: '0000-0000-0000-0000', pat: '([0-9]{4}-){3}[0-9]{3}[0-9Xx]' })}${field('scholar', 'Google Scholar', { ph: 'scholar.google.com/citations?user=…' })}${field('sinta', 'SINTA', { ph: 'SINTA ID or profile URL' })}${field('scopus', 'Scopus', { ph: 'Scopus Author ID or URL' })}
      ${field('bio', 'Short bio', { area: 1, cls: 'w3', max: 800, opt: 'shown on your People profile' })}${field('why', 'Why do you want to join?', { area: 1, cls: 'w3', max: 800 })}
      <label class="fl"><select id="w-kind">${WORK.map(w => `<option>${w}</option>`).join('')}</select><span>Jenis karya</span></label><label class="fl"><input id="w-title" maxlength="200" placeholder=" "><span>Judul karya</span></label><label class="fl"><input id="w-year" inputmode="numeric" maxlength="4" placeholder=" "><span>Tahun</span></label><div class="addr w3"><label class="fl"><input id="w-url" placeholder="https://…"><span>Tautan <small>(opsional)</small></span></label><button type="button" class="btn dark" id="w-add">Tambah karya</button></div><div class="tags w3" id="works"></div></div></details>`,
    () => { const row = [['Name', v.name], ['Email', v.email], ['Category', v.kind + (student() ? ` · ${v.level}` : '')], ['Affiliation', affil()], ['WhatsApp', v.phone], ['Faculty', v.faculty], ['Referee Dosen', v.kind === 'Dosen' ? '' : v.referee], ['Interests', tags.join(', ')], ['Works', works.map(w => w.title).join(', ')], ['Profiles', [['linkedin', 'LinkedIn'], ['orcid', 'ORCID'], ['scholar', 'Google Scholar'], ['sinta', 'SINTA'], ['scopus', 'Scopus']].filter(([k]) => v[k]).map(x => x[1]).join(', ')], ['Proof', v.proof?.name]].filter(r => r[1]);
      return `<h2>Review & submit</h2><p>Check your details. You can't edit them while your request is under review.</p><dl class="sum">${row.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      <label class="chk"><input type="checkbox" name="agree" ${v.agree ? 'checked' : ''}>I confirm the information above is accurate and agree to AILO's member terms and privacy policy.</label><label class="chk"><input type="checkbox" name="show" ${v.show ? 'checked' : ''}>Show my name and profile links on the AILO website once approved (optional).</label>`; },
  ];
  const card = () => { $('#c-name').textContent = v.name?.trim() || 'Nama Kamu'; $('#c-role').textContent = v.kind + (student() ? ` · ${v.level}` : ''); $('#c-aff').textContent = [v.program, v.institution].filter(Boolean).join(' · '); };
  let more = false;
  const chips = () => { if ($('#tags')) {
    const w = $('#tag-in').value.trim().toLowerCase(), all = [...tags, ...TOPIC.filter(t => !tags.includes(t))];
    const near = w ? all.filter(t => t.toLowerCase().includes(w)).slice(0, 8) : more ? all : all.slice(0, Math.max(8, tags.length + 4)), rest = all.length - near.length;
    $('#tags').innerHTML = near.map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="${tags.includes(t)}">${esc(t)}</button>`).join('')
      + (w ? all.some(t => t.toLowerCase() === w) ? '' : `<button type="button" class="new" data-new>Add “${esc($('#tag-in').value.trim())}”</button>` : more || rest ? `<button type="button" class="new" data-more aria-expanded="${more}">${more ? 'Show fewer' : `${rest} more topics`}</button>` : '');
  } if ($('#works')) $('#works').innerHTML = works.map((w, i) => `<button type="button" data-w="${i}" aria-label="Hapus ${esc(w.title)}">${esc(w.title)}</button>`).join(''); };
  const draw = focus => {
    form.innerHTML = `<div class="sw">${VIEWS[step]()}</div><div class="ends">${step ? '<button type="button" class="btn line" id="back">Back</button>' : ''}<button class="btn">${step === 3 ? 'Submit registration' : 'Continue'}</button><p class="err" role="alert"></p></div>`;
    seq($('.sw', form)); chips();
    $$('#track li').forEach((l, i) => { l.className = i < step ? 'ok' : i === step ? 'now' : ''; i === step ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
    if (focus) { const h = $('h2', form); h.tabIndex = -1; h.focus({ preventScroll: true }); if ($('#j2').getBoundingClientRect().top < 0) $('#j2').scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }); }
  };
  const fail = (text, el) => { $('.err', form).textContent = text; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
  const addTag = () => { const w = $('#tag-in').value.trim().replace(/\s+/g, ' '), t = TOPIC.find(x => x.toLowerCase() === w.toLowerCase()) || w; if (t && !tags.some(x => x.toLowerCase() === t.toLowerCase()) && tags.length < 30) tags.push(t); $('#tag-in').value = ''; chips(); $('#tag-in').focus({ preventScroll: true }); };
  form.addEventListener('input', e => {
    const { name, type, value, checked, files } = e.target; e.target.removeAttribute('aria-invalid'); $('.err', form).textContent = '';
    if (e.target.id === 'tag-in') return chips();
    if (!name || type === 'file') return;
    const was = telu(); v[name] = type === 'checkbox' ? checked : value; card();
    if (name === 'institution' && was !== telu()) { if (!telu()) v.faculty = ''; const at = e.target.selectionStart; draw(); const x = $('[name=institution]'); x.focus({ preventScroll: true }); x.setSelectionRange(at, at); }
    if (name === 'kind') { draw(); $(`[name=kind][value="${value}"]`).focus({ preventScroll: true }); }
  });
  const take = (k, f) => {
    if (!f) return;
    const ok = k === 'photo' ? /^image\/(png|jpeg)$/ : /^(image\/(png|jpeg)|application\/pdf)$/;
    if (!ok.test(f.type)) return fail(k === 'photo' ? 'Use a JPG or PNG photo.' : 'Use a PDF, JPG or PNG file.');
    if (f.size > 5 * 2 ** 20) return fail('That file is over 5 MB. Choose a smaller one.');
    v[k] = f; $('.err', form).textContent = '';
    $(`.drop[data-k=${k}]`).classList.add('has');
    if (k !== 'photo') $(`.drop[data-k=${k}] span`).innerHTML = fileIn(f);
    if (k === 'photo') { const im = new Image(); im.alt = ''; if (faceUrl) URL.revokeObjectURL(faceUrl); im.src = faceUrl = URL.createObjectURL(f); $('.c-mid svg, .c-mid img').replaceWith(im); $('.face i').innerHTML = faceIn(); }
  };
  form.addEventListener('change', e => { if (e.target.type === 'file') take(e.target.name, e.target.files[0]); });
  for (const ev of ['dragover', 'dragleave', 'drop']) form.addEventListener(ev, e => { const d = e.target.closest('.drop'); if (!d) return; e.preventDefault(); d.classList.toggle('over', ev === 'dragover'); if (ev === 'drop') take(d.dataset.k, e.dataTransfer.files[0]); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'tag-in') { e.preventDefault(); addTag(); } });
  form.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'back') { step--; draw(true); } else if (b.dataset.t) { const t = b.dataset.t, i = tags.indexOf(t); i < 0 ? tags.push(t) : tags.splice(i, 1); if ($('#tag-in').value) { $('#tag-in').value = ''; chips(); } else b.setAttribute('aria-pressed', i < 0); $(`#tags [data-t="${CSS.escape(t)}"]`)?.focus({ preventScroll: true }); }
    else if (b.hasAttribute('data-new')) addTag(); else if (b.hasAttribute('data-more')) { more = !more; chips(); $('[data-more]', form).focus({ preventScroll: true }); } else if (b.dataset.w) { works.splice(b.dataset.w, 1); chips(); }
    else if (b.id === 'w-add') { const t = $('#w-title').value.trim(); if (!t) return fail('Tulis judul karyanya dulu.', $('#w-title')); works.push({ title: t, kind: $('#w-kind').value, year: $('#w-year').value, url: $('#w-url').value }); $('#w-title').value = $('#w-year').value = $('#w-url').value = ''; chips(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (step === 0) {
      if (!v.photo) return fail('Add a photo for your card.', $('[name=photo]'));
      if (!v.name?.trim()) return fail('Enter your full name.', $('[name=name]'));
      if (!v.email?.trim() || !$('[name=email]').checkValidity()) return fail('Enter an email address like nama@telkomuniversity.ac.id.', $('[name=email]'));
      if (!$('[name=phone]').checkValidity()) return fail('Check the WhatsApp number, or leave it empty.', $('[name=phone]'));
    }
    if (step === 1) { const bad = $$('input[pattern]', form).find(x => !x.checkValidity()); if (bad) return fail('Enter a four-digit year, like 2025.', bad); }
    if (step === 2 && $('#tag-in').value.trim()) addTag();
    if (step === 2 && !v.proof) return fail('Add your proof of affiliation.', $('[name=proof]'));
    if (step === 3) {
      if (!v.agree) return fail('Tick the confirmation to continue.', $('[name=agree]'));
      return register();
    }
    if (step === 0) {
      // Berhenti lebih awal bila orangnya sudah terdaftar (dicek lagi saat dikirim).
      const go = $('.ends .btn:not(.line)', form); if (go.disabled) return; go.disabled = true;
      send('/api/members/check', { name: v.name.trim(), email: v.email.trim() }).then(r => { go.disabled = false; if (step !== 0) return; if (!r.ok) return fail(r.error); step++; draw(true); });
      return;
    }
    step++; draw(true);
  });
  const register = async () => {
    const go = $('.ends .btn:not(.line)', form), was = go.textContent; if (go.disabled) return;
    const stop = t => { $$('.ends button', form).forEach(b => { b.disabled = false; }); go.textContent = was; fail(t); };
    $$('.ends button', form).forEach(b => { b.disabled = true; }); go.textContent = 'Sending'; fail('');
    // Berkas yang sudah terunggah tidak diunggah ulang saat mencoba lagi.
    for (const [k, what] of [['photo', 'photo'], ['proof', 'proof of affiliation']]) if (v[k].url === undefined) { const r = await upload(v[k]); if (!r.ok) return stop(`Your ${what} did not upload. ${r.error}`); v[k].url = r.data.url; }
    const t = k => v[k]?.trim() || undefined;
    const r = await send('/api/members/register', {
      name: v.name.trim(), email: v.email.trim(), phone: t('phone'), affiliation: affil() || 'Telkom University', requestedAs: v.kind, photo: v.photo.url, proofDocument: v.proof.url,
      studyLevel: student() ? v.level : undefined, faculty: t('faculty'), studyProgram: t('program'), bio: t('bio'), researchInterests: tags, motivation: t('why'), showProfilePublicly: !!v.show, referee: v.kind === 'Dosen' ? undefined : t('referee'),
      works: works.map(w => ({ ...w, kind: WORK_KINDS.find(k => k[1] === w.kind)?.[0] })), profiles: { linkedin: t('linkedin'), orcid: t('orcid'), googleScholar: t('scholar'), sinta: t('sinta'), scopus: t('scopus') },
    });
    if (!r.ok) return stop(r.error);
    form.innerHTML = `<div class="done" role="status" tabindex="-1">${TICK}<h2>Your request is in.</h2><p>Our team will review it. The result, and your member card once approved, will be sent to ${esc(v.email.trim())}.</p><p><a class="btn dark" href="/">Back to home</a></p></div>`;
    $$('#track li').forEach(l => { l.className = 'ok'; l.removeAttribute('aria-current'); }); $('.done', form).focus({ preventScroll: true });
  };
  const scene = $('#scene'), tilt = (x, y) => { $('#mcard').style.setProperty('--x', x); $('#mcard').style.setProperty('--y', y); };
  $('#j1').addEventListener('pointermove', e => { if (isStill() || e.pointerType === 'touch') return; const b = $('#j1').getBoundingClientRect(); tilt(((e.clientX - b.left) / b.width * 2 - 1).toFixed(3), ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3)); });
  $('#j1').addEventListener('pointerleave', () => tilt(0, 0));
  draw(); card();
}

/* ========== Contact ========== */
if ($('#c1')) {
  // Medan titik yang beriak dari kursor, seperti sinyal yang diterima.
  const waves = [], hits = [], sec = $('#c1'); for (let i = 0; i < 3; i++) waves.push([900 + i * 170, 120 + i * 90, -i * 1.1]);
  let gap = 0, lastX = 0, lastY = 0;
  animate($('#signal'), (c, w, h, t, dt) => {
    gap -= dt; if (gap < 0) { gap = 1.5; waves.push([w * (.62 + Math.random() * .3), h * (.25 + Math.random() * .5), t]); }
    for (const p of hits.splice(0)) waves.push([...p, t]);
    while (waves.length > 9) waves.shift();
    const s = 22;
    for (let x = s / 2; x < w; x += s) for (let y = s / 2; y < h; y += s) {
      const side = Math.min(1, Math.max(.08, (x / w - .3) * 1.9)); let k = 0;
      for (const [a, b, t0] of waves) { const age = t - t0, d = Math.hypot(x - a, y - b); k += Math.exp(-(((d - age * 170) / 42) ** 2)) * Math.max(0, 1 - age / 4.6); }
      k = Math.min(1, k); c.globalAlpha = (.2 + k * .8) * side; c.fillStyle = k > .45 ? '#f98a45' : '#8cc6d3';
      c.beginPath(); c.arc(x, y - k * 7, 1.5 + k * 3.4, 0, 6.3); c.fill();
    }
    c.globalAlpha = 1;
  });
  const drop = (e, min) => { const b = sec.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (Math.hypot(x - lastX, y - lastY) < min) return; lastX = x; lastY = y; hits.push([x, y]); };
  sec.addEventListener('pointermove', e => drop(e, 130)); sec.addEventListener('pointerdown', e => drop(e, 0));
  const form = $('#mail'), err = $('.err', form), TOP = ['Research collaboration', 'Services', 'Lab visit', 'Membership', 'Media', 'Other'];
  const HINT = ['What would you like to research together?', 'Which service do you need, and for how many people?', 'When would you like to visit, and with how many people?', 'What would you like to know about membership?', 'Which outlet, and when is your deadline?', 'How can we help?'];
  const topic = i => { press(tb, i); $('#sub').hidden = i !== TOP.length - 1; form.elements.subject.value = i === TOP.length - 1 ? '' : TOP[i]; form.elements.message.placeholder = HINT[i]; };
  $('#topics').innerHTML = TOP.map(t => `<button type="button" aria-pressed="false">${t}</button>`).join('');
  const tb = $$('#topics button');
  tb.forEach((b, i) => b.addEventListener('click', () => { topic(i); err.textContent = ''; form.elements[i === TOP.length - 1 ? 'subject' : form.elements.name.value ? 'message' : 'name'].focus({ preventScroll: true }); }));
  // Topik terpilih otomatis bila datang dari panel layanan.
  const from = TOP.indexOf(new URLSearchParams(location.search).get('topic'));
  topic(Math.max(0, from));
  // Datang dari halaman layanan: subjek langsung menyebut layanannya.
  const about = new URLSearchParams(location.search).get('about');
  if (about) { $('#sub').hidden = false; form.elements.subject.value = `Services: ${about.slice(0, 120)}`; }
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); err.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = ['name', 'email', 'subject', 'message'].map(k => form.elements[k]).find(x => !x.value.trim() || !x.checkValidity());
    if (bad) { bad.setAttribute('aria-invalid', 'true'); err.textContent = bad.name === 'email' ? 'Enter an email address we can reply to.' : `Fill in the ${bad.name} first.`; bad.focus(); return; }
    const f = k => form.elements[k].value.trim();
    if (f('message').length < 10) { form.elements.message.setAttribute('aria-invalid', 'true'); err.textContent = 'Write a little more, at least 10 characters.'; form.elements.message.focus(); return; }
    const go = $('.ends .btn', form); if (go.disabled) return; go.disabled = true; go.textContent = 'Sending'; err.textContent = '';
    const r = await send('/api/contact', { name: f('name'), email: f('email'), subject: f('subject'), message: f('message'), website: f('website') });
    go.disabled = false; go.textContent = 'Send message';
    if (!r.ok) { err.textContent = r.error; return; }
    form.elements.message.value = '';
    const n = document.createElement('div'); n.className = 'done'; n.setAttribute('role', 'status');
    n.innerHTML = `${TICK}<h2>Your message is sent.</h2><p>The AILO team will reply to ${esc(f('email'))}.</p><button type="button" class="btn dark">Send another message</button>`;
    form.hidden = true; form.after(n); $('button', n).addEventListener('click', () => { n.remove(); form.hidden = false; });
  });
}
