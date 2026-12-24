// Nama toko dibuat selebar sampul, dan empat produk pertama tampil sebagai halaman majalah
(function () {
  let sudah = false; const $ = s => document.querySelector(s);
  function kop() { const K = $('#kop'), l = K.clientWidth; if (!l) return; const r = document.createRange(); r.selectNodeContents(K); K.style.fontSize = '100px'; const w = r.getBoundingClientRect().width || 1; K.style.fontSize = Math.min(innerHeight * .46, 100 * l / w * .985) + 'px'; }
  window.Desain = (C, u) => {
    $('#halaman').innerHTML = C.produk.slice(0, 4).map((p, i) => `<article class="hal"><button class="g" data-produk="${i}" data-muncul aria-label="Lihat ${u.aman(p.nama)}">${u.rupa(p)}</button><div class="kata"><h2>${u.aman(p.nama)}</h2>${p.ket ? `<p>${u.aman(p.ket)}</p>` : ''}<span>${p.habis ? 'Habis' : u.rp(p.harga)}</span><button class="taut" data-produk="${i}">Pilih ukuran</button></div></article>`).join(''); kop(); if (sudah) return; sudah = true; addEventListener('resize', kop); addEventListener('huruf-siap', kop);
  };
})();
