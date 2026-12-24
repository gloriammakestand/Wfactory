// Tiap kategori menjadi satu panel yang menumpuk di atas panel sebelumnya
window.Desain = (C, u) => {
  const { $, aman, rupa, kategori } = u, K = [...new Set(C.produk.map(kategori).filter(Boolean))].slice(0, 4), T = $('#tumpuk'); T.hidden = K.length < 2;
  T.innerHTML = K.map((k, i) => { const l = C.produk.filter(p => kategori(p) === k); return `<a class="panel" href="#koleksi" data-saring="${aman(k)}" style="--p:color-mix(in srgb,var(--kedua) ${18 + i * 22}%,var(--latar))"><span class="kata"><h2>${aman(k)}</h2><span>${l.length} barang</span></span><span class="g">${l.slice(0, 2).map(p => `<span>${rupa(p)}</span>`).join('')}</span></a>`; }).join('');
};
