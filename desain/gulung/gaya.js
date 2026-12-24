// Gulir ke bawah diterjemahkan menjadi gerak ke samping
(function () {
  let sudah = false, gerak = '', jarak = 0; const $ = s => document.querySelector(s);
  const biasa = () => innerWidth < 821 || gerak === 'mati';
  function ukur() { const G = $('#gulung'), J = $('#jalur'), b = biasa(); document.documentElement.classList.toggle('geser-biasa', b); jarak = b ? 0 : Math.max(0, J.scrollWidth - innerWidth); G.style.setProperty('--panjang', b ? 'auto' : jarak + innerHeight - 68 + 'px'); geser(); }
  function geser() { const G = $('#gulung'), m = jarak ? Math.min(1, Math.max(0, (68 - G.getBoundingClientRect().top) / jarak)) : 0; $('#jalur').style.transform = jarak ? `translate3d(${-m * jarak}px,0,0)` : ''; $('#maju').style.setProperty('--maju', m); }
  window.Desain = (C, u) => {
    gerak = u.gerak; const l = C.produk.map((p, i) => u.kartu(p, i, i)); $('#isi').innerHTML = l.slice(0, 4).join(''); $('#isi2').innerHTML = l.slice(4, 9).join(''); $('#isi2').hidden = l.length < 5; ukur(); if (sudah) return; sudah = true;
    addEventListener('scroll', geser, { passive: true }); addEventListener('resize', ukur); addEventListener('huruf-siap', ukur); addEventListener('load', ukur);
    // Pindah dengan tombol Tab tetap membawa kartunya ke layar
    $('#jalur').addEventListener('focusin', e => { if (!jarak || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(); $('.layar').scrollLeft = 0; if (r.left < 0 || r.right > innerWidth) scrollBy({ top: r.left - innerWidth * .3, behavior: 'instant' }); });
  };
})();
