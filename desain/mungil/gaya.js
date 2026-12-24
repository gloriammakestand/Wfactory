// Petak pembuka: produk, pilihan kategori, dan kabar toko
window.Desain = (C, u) => {
  const K = [...new Set(C.produk.map(u.kategori).filter(Boolean))].slice(0, 4), P = (C.pengumuman || []).filter(Boolean).slice(0, 3), B = document.getElementById('kotak'); [...B.children].slice(2).forEach(e => e.remove());
  const k = i => C.produk[i] ? u.kartu(C.produk[i], i, i) : ''; B.insertAdjacentHTML('beforeend', k(0) + k(1) + (K.length > 1 ? `<div class="petak jenis">${K.map(x => `<a href="#koleksi" data-saring="${u.aman(x)}">${u.aman(x)}</a>`).join('')}</div>` : '') + k(2) + k(3) + (P.length ? `<div class="petak kabarku">${P.map(x => `<span>${u.aman(x)}</span>`).join('')}</div>` : ''));
};
