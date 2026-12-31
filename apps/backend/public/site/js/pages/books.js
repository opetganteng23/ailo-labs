// Halaman Books: rak lengkap, pencarian saat bukunya sudah banyak, dan gambar titik yang berganti di panggung.
{
  // Belum ada buku: satu panel penuh, tanpa rak kosong.
  const bare = !BOOKS.length; $('#k1').classList.toggle('bare', bare); $('#k2').hidden = bare;
  if (bare) $('#k1 p').innerHTML = 'New titles by our lecturers and researchers will appear here.</p><p class="acts"><a class="btn" href="/team">Meet the team</a>';
  const FEW = 8, q = $('#k-q'), want = BOOKS.findIndex(b => b.id === new URLSearchParams(location.search).get('id'));
  const text = b => [b.title, b.sub, b.year, b.find, ...b.by.map(x => TEAM.find(t => t[0] === x)?.[2])].join(' ').toLowerCase();
  const shelf = bare ? null : bookshelf($('#shelf'), { books: BOOKS, at: Math.max(0, want), onpick: b => history.replaceState(null, '', `?id=${b.id}`) });
  $('#k-tools').hidden = BOOKS.length <= FEW;
  q.addEventListener('input', () => { const w = q.value.toLowerCase().trim().split(/\s+/); shelf.set(BOOKS.filter(b => w.every(x => text(b).includes(x)))); });

  const art = bookDots($('#k-art')), FIG = ['open', 'stack', 'idea'];
  let i = 0; art(FIG[0]);
  every($('#k-art'), 6500, () => art(FIG[i = (i + 1) % FIG.length]));
}
