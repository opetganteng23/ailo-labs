// Panel buku di beranda: sepuluh buku terbaru. Semua buku ada di /books. Tanpa buku, panelnya tidak ada.
if (BOOKS.length) bookshelf($('#shelf'), { books: BOOKS.slice(0, 10), auto: innerWidth > 900 });
