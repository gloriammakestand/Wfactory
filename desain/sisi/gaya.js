// Dua foto pembuka bergerak berlawanan arah saat halaman digulir
(function () {
  let sudah = false, gerak = '';
  const geser = () => { const e = document.querySelector('.pasangan'); if (gerak === 'penuh' && scrollY < innerHeight * 1.2) e.style.setProperty('--y', Math.min(1, scrollY / innerHeight).toFixed(3)); };
  window.Desain = (C, u) => { gerak = u.gerak; geser(); if (sudah) return; sudah = true; addEventListener('scroll', geser, { passive: true }); };
})();
