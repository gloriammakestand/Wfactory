// Jendela melengkung terbuka sampai memenuhi layar saat digulir
(function () {
  let sudah = false, gerak = '';
  const buka = () => { const J = document.getElementById('jendela'), r = J.getBoundingClientRect(), t = Math.max(1, r.height - innerHeight); J.style.setProperty('--b', gerak === 'mati' ? 1 : Math.min(1, Math.max(0, (-r.top + innerHeight * .25) / (t * .8 + innerHeight * .25))).toFixed(3)); };
  window.Desain = (C, u) => { gerak = u.gerak; buka(); if (sudah) return; sudah = true; addEventListener('scroll', buka, { passive: true }); addEventListener('resize', buka); };
})();
