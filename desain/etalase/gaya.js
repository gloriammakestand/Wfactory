(function () {
  let sudah = false, gulir = () => {};
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, n = u.gerak === 'mati' ? 1 : Math.max(1, Math.min(P.length, 5));
    const tampil = P.slice(0, n), G = $('#panggung'); G.style.setProperty('--n', n);
    $('#benda').innerHTML = tampil.map(p => `<div>${rupa(p)}</div>`).join('');
    $('#kata').innerHTML = `<div class="panel"><h1>${aman(C.hero.judul || C.nama)}</h1>${C.hero.teks ? `<p>${aman(C.hero.teks)}</p>` : ''}<a class="taut" href="#koleksi">${aman(C.hero.tombol || 'Lihat koleksi')}</a></div>` + tampil.slice(1).map((p, i) => `<div class="panel"><h2>${aman(p.nama)}</h2>${p.ket ? `<p>${aman(p.ket)}</p>` : ''}<span class="h">${rp(p.harga)}</span><button class="taut" data-produk="${i + 1}">${p.habis ? 'Stok habis' : 'Pilih ukuran'}</button></div>`).join('');
    $('#titik').innerHTML = n > 1 ? tampil.map(() => '<i></i>').join('') : '';
    $('#rak').innerHTML = P.map((p, i) => `<button class="barang" data-produk="${i}" data-muncul style="--t:${i % 3}"><span class="g">${rupa(p)}</span><span class="n"><span>${aman(p.nama)}</span><span>${p.habis ? 'Habis' : rp(p.harga)}</span></span></button>`).join('');

    // Latar mengambil sedikit warna dari baju yang sedang tampil
    const angka = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), sah = h => /^#[0-9a-f]{6}$/i.test(h || ''), L = angka(sah(C.warna.latar) ? C.warna.latar : '#ffffff'), K = angka(sah(C.warna.kedua) ? C.warna.kedua : '#dddddd');
    const nada = tampil.map(p => { const w = sah(p.warna) && !p.foto ? angka(p.warna) : K, t = Math.min(...w) > 215 ? K : w, b = t === K ? .55 : .2; return L.map((v, i) => v + (t[i] - v) * b); });
    const B = $$('#benda>*'), T = $$('.panel'), I = $$('#titik i');
    gulir = () => {
      $('.atas').classList.toggle('padat', scrollY > G.offsetHeight - 80);
      const x = Math.min(n - 1, Math.max(0, -G.getBoundingClientRect().top / innerHeight)), a = Math.floor(x), f = Math.min(1, Math.max(0, (x - a - .3) / .4)), h = f * f * (3 - 2 * f), m = a + h, k = Math.round(x), s = nada[Math.min(n - 1, a + 1)] || L;
      if (nada.length) G.style.setProperty('--nada', `rgb(${nada[a].map((v, i) => Math.round(v + (s[i] - v) * h)).join(' ')})`);
      B.forEach((e, i) => { const d = i - m, j = Math.abs(d); e.style.opacity = Math.max(0, 1 - j * 1.9).toFixed(3); e.style.transform = `translate(-50%,calc(-50% + ${(d * 16).toFixed(2)}vh)) scale(${(1 - Math.min(1, j) * .07).toFixed(4)})`; });
      T.forEach((e, i) => e.classList.toggle('aktif', i === k)); I.forEach((e, i) => e.classList.toggle('aktif', i === k));
    };
    gulir(); if (sudah) return; sudah = true;
    addEventListener('scroll', () => gulir(), { passive: true }); addEventListener('resize', () => gulir());
  };
})();
