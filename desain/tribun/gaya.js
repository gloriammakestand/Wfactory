(function () {
  let sudah = false;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u;
    const j = $('#raksasa');
    j.innerHTML = `<div>${[...C.nama].map((h, i) => h === ' ' ? ' ' : `<span style="--i:${i}">${aman(h)}</span>`).join('')}</div>`;
    const paskan = () => { j.style.fontSize = '100px'; const l = j.firstChild.offsetWidth; if (l) j.style.fontSize = Math.min(innerHeight * .5, 94 * innerWidth / l) + 'px'; };
    paskan();
    $('#bintang').innerHTML = C.produk[0] ? `<div>${rupa(C.produk[0])}</div>` : '';
    // Latar kartu bergantian, tapi tidak pernah sewarna dengan bajunya
    const latar = ['kedua', 'aksen', 'teks'], beda = (a, b) => [1, 3, 5].reduce((t, i) => t + Math.abs(parseInt(a.substr(i, 2), 16) - parseInt((b || '#ffffff').substr(i, 2), 16)), 0);
    const pilihLatar = (p, i) => [0, 1, 2].map(k => latar[(i + k) % 3]).find(k => beda(C.warna[k], p.warna) > 110) || latar[i % 3];
    $('#stiker').innerHTML = C.produk.map((p, i) => { const n = pilihLatar(p, i); return `<button class="kartu" data-produk="${i}" data-muncul style="--w:var(--${n});--dw:var(--di-${n});--m:${i % 2 ? 9 : -8}deg;--t:${i % 3}"><span class="no" aria-hidden="true">${i + 1}</span><span class="g">${rupa(p)}</span>${p.habis || p.label ? `<span class="cap">${aman(p.habis ? 'Habis' : p.label)}</span>` : ''}<span class="ket"><strong>${aman(p.nama)}</strong><span>${rp(p.harga)}</span></span></button>`; }).join('');
    $('#yel').innerHTML = String(C.tentang.teks || '').split(/\s+/).filter(Boolean).map(k => `<span>${aman(k)} </span>`).join('');
    const gulir = () => {
      const y = scrollY; $('.atas').classList.toggle('padat', y > innerHeight * .82);
      if (document.documentElement.dataset.gerak === 'penuh' && y < innerHeight * 1.3) $('.hero').style.setProperty('--g', y.toFixed(0));
      const e = $('#yel'), r = e.getBoundingClientRect(), s = $$('span', e), n = (innerHeight * .82 - r.top) / (r.height + innerHeight * .3) * s.length;
      s.forEach((x, i) => x.classList.toggle('nyala', i < n));
    };
    gulir();
    if (!sudah) { sudah = true; addEventListener('scroll', () => window.gulirTribun(), { passive: true }); addEventListener('resize', () => window.paskanTribun()); addEventListener('huruf-siap', () => window.paskanTribun()); }
    window.gulirTribun = gulir; window.paskanTribun = paskan;
  };
})();
