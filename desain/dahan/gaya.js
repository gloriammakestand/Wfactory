// Tiga lajur foto bergerak dengan kecepatan berbeda
(function () {
  let sudah = false, gerak = ''; const $ = s => document.querySelector(s), LAJU = [-.05, .09, -.12];
  function geser() { if (gerak !== 'penuh') return; const T = $('#tangga'), r = T.getBoundingClientRect(), d = (r.top + r.height / 2 - innerHeight / 2); if (r.bottom > -200 && r.top < innerHeight + 200) [...T.children].forEach((e, i) => e.style.setProperty('--ty', (d * LAJU[i] * (innerWidth < 821 ? .5 : 1)).toFixed(1) + 'px')); $('.buka .g').style.setProperty('--geser', Math.min(1, Math.max(0, scrollY / innerHeight)).toFixed(3)); }
  window.Desain = (C, u) => {
    gerak = u.gerak; const l = C.produk.slice(0, 9), k = [[], [], []]; l.forEach((p, i) => k[i % 3].push(u.kartu(p, i, i % 3))); $('#tangga').innerHTML = k.filter(x => x.length).map(x => `<div>${x.join('')}</div>`).join(''); geser(); if (sudah) return; sudah = true; addEventListener('scroll', geser, { passive: true }); addEventListener('resize', geser);
  };
})();
