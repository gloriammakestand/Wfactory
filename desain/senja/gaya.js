// Warna latar mengikuti bagian yang sedang dibaca, dan baju di tengah rel membesar
(function () {
  let sudah = false, S = {};
  function geser() {
    const M = document.getElementById('warna'), t = innerHeight * .55, b = [...M.querySelectorAll('[data-nada]')].filter(e => e.getBoundingClientRect().top < t).pop(), n = b ? b.dataset.nada : 'latar';
    M.style.setProperty('--n-latar', `var(--${n})`); M.style.setProperty('--n-teks', n === 'latar' ? 'var(--teks)' : `var(--di-${n})`);
  }
  function putar() {
    const R = document.getElementById('putar'), m = R.getBoundingClientRect(), t = m.left + m.width / 2; let dekat = null, jauh = 1e9;
    [...R.children].forEach(e => { const r = e.offsetLeft + e.offsetWidth / 2 - R.scrollLeft - R.offsetLeft + m.left, d = Math.abs(r - t); e.style.setProperty('--d', Math.max(0, 1 - d / e.offsetWidth).toFixed(3)); if (d < jauh) { jauh = d; dekat = e; } });
    const p = dekat && S.C.produk[dekat.dataset.produk], N = document.getElementById('nama'); if (p && N.dataset.i !== dekat.dataset.produk + p.nama) { N.dataset.i = dekat.dataset.produk + p.nama; N.innerHTML = `${S.u.aman(p.nama)}<span>${p.habis ? 'Habis' : S.u.rp(p.harga)}</span>`; }
  }
  window.Desain = (C, u) => { S = { C, u }; document.getElementById('nama').dataset.i = ''; geser(); putar(); if (sudah) return; sudah = true; addEventListener('scroll', geser, { passive: true }); addEventListener('resize', putar); document.getElementById('putar').addEventListener('scroll', putar, { passive: true }); const R = document.getElementById('putar'), k = R.children[Math.min(2, R.children.length - 1)]; if (k) R.scrollLeft = k.offsetLeft - R.offsetLeft - (R.clientWidth - k.offsetWidth) / 2; };
})();
