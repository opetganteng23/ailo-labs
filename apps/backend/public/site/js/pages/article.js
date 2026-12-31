// Halaman isi (berita, riset, proyek, layanan). Isinya sudah ditulis server; di sini hanya alat bacanya.
{
    const el = $('article'), body = $('.text, .rte-bleed', el), wide = body.classList.contains('rte-bleed');
    // Yang dibacakan: paragraf, judul, dan butir daftar. Isi yang bersarang tidak dibaca dua kali.
    const READ = 'p,h1,h2,h3,h4,li,blockquote,td,th';
    const blocks = $$(READ, body).filter(x => x.textContent.trim() && !x.closest('figure,[hidden],svg') && !$(READ, x));
    if (wide) $('.a-read [role=group]', el).hidden = true;

    // Ukuran huruf: lima tingkat, diingat untuk berita berikutnya.
    const SIZE = [.88, 1, 1.15, 1.3, 1.5]; let z = 1;
    try { z = +(localStorage.getItem('ailo-text') ?? 1); } catch {}
    if (!SIZE[z]) z = 1;
    const zoomText = () => { body.style.setProperty('--z', SIZE[z]); $$('[data-z]', el).forEach(b => b.disabled = !SIZE[z + +b.dataset.z]); };
    $$('[data-z]', el).forEach(b => b.addEventListener('click', () => { z += +b.dataset.z; zoomText(); $('.a-say', el).textContent = `Ukuran huruf ${Math.round(SIZE[z] * 100)}%`; try { localStorage.setItem('ailo-text', z); } catch {} }));
    zoomText();

    // Dengarkan: suara dari perangkat pembaca, per kalimat, paragraf yang dibaca ditandai. Klik lagi untuk jeda.
    const hear = $('#hear'), synth = window.speechSynthesis;
    if (!synth || !blocks.length) hear.hidden = true;
    else {
      const parts = [[$('h1', el), $('h1', el).textContent]];
      for (const p of blocks) {
        const list = [];
        for (const x of p.textContent.trim().match(/[^.!?]+(?:[.!?]+["”’)]*|$)/g) || []) { if (list.length && list.at(-1).length + x.length < 190) list[list.length - 1] += x; else list.push(x); }
        list.forEach(x => parts.push([p, x.trim()]));
      }
      let at = 0, on = false, turn = 0;
      const show = t => { hear.setAttribute('aria-pressed', on); $('span', hear).textContent = on ? 'Jeda' : at ? 'Lanjutkan' : 'Dengarkan'; $('.a-say', el).textContent = t; };
      const mark = p => [$('h1', el), ...blocks].forEach(x => x.classList.toggle('reading', x === p));
      const next = () => {
        if (!parts[at]) { on = false; at = 0; mark(); show('Selesai dibacakan.'); return; }
        const my = ++turn, [p, t] = parts[at], u = new SpeechSynthesisUtterance(t), v = synth.getVoices().find(v => /^(id|in)\b/i.test(v.lang));
        u.lang = 'id-ID'; if (v) u.voice = v;
        mark(p);
        if (at) { const r = p.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight * .75) p.scrollIntoView({ block: 'center', behavior: isStill() ? 'auto' : 'smooth' }); }
        u.onend = () => { if (my === turn && on) { at++; next(); } };
        u.onerror = e => { if (my !== turn || /interrupted|canceled/.test(e.error)) return; on = false; mark(); show('Suara tidak tersedia di perangkat ini.'); };
        synth.speak(u);
      };
      hear.addEventListener('click', () => { on = !on; synth.cancel(); if (on) { show(''); next(); } else { turn++; show('Dijeda.'); } });
      addEventListener('pagehide', () => synth.cancel()); synth.getVoices();
    }

    // Penunjuk sejauh mana berita sudah dibaca.
    const bar = $('#read');
    const track = () => { const r = body.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)) * (scrollY > 20 ? 1 : 0)})`; };
    addEventListener('scroll', track, { passive: true }); track();

    // Satu reaksi per pembaca untuk tiap halaman, diingat di peramban.
    const react = $('.react', el);
    if (react) {
      const key = `engagement:${react.dataset.kind}:${react.dataset.slug}`; let mine = '';
      try { mine = localStorage.getItem(key) || ''; } catch {}
      const paint = () => $$('button', react).forEach(b => { b.setAttribute('aria-pressed', b.dataset.r === mine); b.disabled = !!mine && b.dataset.r !== mine; });
      react.addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b || mine) return;
        mine = b.dataset.r; paint(); const n = $('small', b), was = n.textContent; n.textContent = +was + 1;
        const r = await send('/api/engagement/react', { kind: react.dataset.kind, slug: react.dataset.slug, reaction: mine });
        if (!r.ok) { mine = ''; n.textContent = was; paint(); return; }
        try { localStorage.setItem(key, mine); } catch {}
        $$('button', react).forEach(x => { $('small', x).textContent = r.data?.reactions?.[x.dataset.r] || ''; });
      });
      paint();
    }

    const live = location.origin + location.pathname, title = $('h1', el).textContent;
    $$('[data-to]', el).forEach(a => { const wa = a.dataset.to.includes('wa.me'); a.href = a.dataset.to + encodeURIComponent(wa ? `${title} ${live}` : live) + (wa ? '' : `&text=${encodeURIComponent(title)}`); a.target = '_blank'; a.rel = 'noopener'; });
    $('#copy').addEventListener('click', async e => { const b = e.target; try { await navigator.clipboard.writeText(live); b.textContent = 'Tersalin'; } catch { b.textContent = 'Gagal menyalin'; } setTimeout(() => { b.textContent = 'Salin tautan'; }, 1800); });

    const zoom = $('#zoom');
    if (!wide) {
    $$('figure img', body).forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); });
    const show = i => { $('img', zoom).src = i.src; $('img', zoom).alt = i.alt; zoom.showModal(); };
    body.addEventListener('click', e => e.target.matches('figure img') && show(e.target));
    body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('figure img')) show(e.target); });
    zoom.addEventListener('click', () => zoom.close());
    }
}
