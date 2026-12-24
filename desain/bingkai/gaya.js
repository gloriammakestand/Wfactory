// Bingkai foto melebar mengikuti guliran
(function () {
  let sudah = false, gerak = '';
  const geser = () => { const e = document.getElementById('buka'), r = e.getBoundingClientRect(), x = gerak === 'mati' ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight) * 1.25)); e.style.setProperty('--m', (x * x * (3 - 2 * x)).toFixed(4)); };
  window.Desain = (C, u) => { gerak = u.gerak; geser(); if (sudah) return; sudah = true; addEventListener('scroll', geser, { passive: true }); addEventListener('resize', geser); };
})();
