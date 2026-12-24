// Sampul bergantian dan rel untuk tiap kategori
(function () {
  let jam = 0, kini = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, kartu, ikon } = u, ada = C.banner.judul || C.banner.foto, I = $$('#slide .isi'), K = $$('#slide .kata'), n = ada ? 2 : 1;
    const ke = i => { kini = i % n; [I, K].forEach(l => l.forEach((e, k) => { e.classList.toggle('aktif', k === kini); e.inert = k !== kini; })); $$('#titik button').forEach((b, k) => b.setAttribute('aria-current', k === kini)); };
    $('#titik').innerHTML = ada ? [0, 1].map(i => `<button type="button" aria-label="Foto ${i + 1}"><i></i></button>`).join('') : ''; ke(kini);
    const putar = () => { clearInterval(jam); if (ada && u.gerak !== 'mati') jam = setInterval(() => { if (!document.hidden && scrollY < innerHeight) ke(kini + 1); }, 6500); }; putar();
    $$('#titik button').forEach((b, i) => b.addEventListener('click', () => { ke(i); putar(); }));
    const jenis = [...new Set(C.produk.map(u.kategori).filter(Boolean))].map(k => [k, C.produk.map((p, i) => ({ p, i })).filter(x => u.kategori(x.p) === k)]).filter(x => x[1].length > 3).slice(0, 3);
    $('#jalur').innerHTML = jenis.map(([k, l]) => `<section class="lajur"><div class="judul"><h2>${aman(k)}</h2><div class="panah"><button type="button" data-geser="-1" aria-label="Sebelumnya">${ikon('panah')}</button><button type="button" data-geser="1" aria-label="Berikutnya">${ikon('panah')}</button></div></div><div class="rel">${l.map((x, n) => kartu(x.p, x.i, n)).join('')}</div></section>`).join('');
  };
})();
