// Menu yang turun dari atas ditutup saat tautannya dipilih, saat area di luarnya ditekan, atau dengan Escape
(() => {
  const menu = () => document.querySelector('.turun');
  document.addEventListener('click', e => { const m = menu(); if (m.open && (!m.contains(e.target) || e.target.closest('.daftar a'))) m.open = false; });
  document.addEventListener('keydown', e => { const m = menu(); if (e.key === 'Escape' && m.open) { m.open = false; m.firstElementChild.focus(); } });
  window.Desain = () => {};
})();
