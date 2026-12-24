// Foto spanduk bergeser sedikit lebih pelan daripada halamannya
(function () {
  let sudah = false, gerak = '';
  const geser = () => { if (gerak !== 'penuh') return; document.querySelectorAll('.banner').forEach(e => { const r = e.getBoundingClientRect(); e.style.setProperty('--geser', Math.min(1, Math.max(0, 1 - r.bottom / (innerHeight + r.height))).toFixed(3)); }); };
  window.Desain = (C, u) => { gerak = u.gerak; geser(); if (sudah) return; sudah = true; addEventListener('scroll', geser, { passive: true }); };
})();
