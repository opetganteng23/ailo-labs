// Panel layanan di beranda. Isinya dari Admin > Services.
if (SERVICES.length) {
  const box = $('#services'), list = $('#offer'), pager = $('#offer-pager'), PER = 4, pages = Math.ceil(SERVICES.length / PER);
  list.innerHTML = SERVICES.map((s, i) => `<li><button type="button" aria-controls="offer-${i}">${esc(s.name)}</button><div class="fold" id="offer-${i}"><div><p lang="id">${esc(s.short)}</p><a class="see" href="${serviceUrl(s.id)}" aria-label="See details: ${esc(s.name)}">See details</a></div></div></li>`).join('');
  const items = $$('li', list);
  let at = -1, page = 0, show;
  const pick = i => {
    at = i; page = Math.floor(i / PER);
    items.forEach((li, k) => { const on = k === i; li.hidden = Math.floor(k / PER) !== page; li.classList.toggle('on', on); $('button', li).setAttribute('aria-expanded', on); $('.fold', li).inert = !on; });
    show?.(SERVICES[i].fig);
    if (pages > 1) { $('span', pager).textContent = `${page * PER + 1}–${Math.min(items.length, page * PER + PER)} of ${items.length}`; const [p, n] = $$('button', pager); p.disabled = !page; n.disabled = page === pages - 1; }
  };
  const stop = every(box, 5200, () => { if (!list.matches(':hover,:focus-within')) pick((at + 1) % items.length); });
  pager.hidden = pages < 2;
  $$('button', pager).forEach((b, i) => b.addEventListener('click', () => { stop(); pick((page + (i ? 1 : -1)) * PER); }));
  pick(0);
  items.forEach((li, i) => $('button', li).addEventListener('click', () => { stop(); pick(i); }));
  const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); show = serviceDots($('#offer-art')); show(SERVICES[at].fig); }, { rootMargin: '-20% 0px' });
  seen.observe(box);
}
