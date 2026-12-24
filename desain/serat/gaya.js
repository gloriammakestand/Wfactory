// Kaca pembesar: mengikuti kursor atau jari, dan menyusuri foto sendiri saat tidak disentuh
(function () {
  const BESAR = 2.3; let sudah = false, gerak = '';
  function pasang(L) {
    let k = L.querySelector('.kaca'); if (!k) { k = document.createElement('span'); k.className = 'kaca'; k.setAttribute('aria-hidden', 'true'); L.append(k); }
    const g = L.querySelector(':scope>.g').cloneNode(true); g.removeAttribute('data-foto'); g.querySelectorAll('[id]').forEach(x => { x.id += 'k'; }); g.innerHTML = g.innerHTML.replace(/url\(#(\w+?)k?\)/g, 'url(#$1)'); k.replaceChildren(g);
  }
  function taruh(L, x, y) {
    const w = L.clientWidth, h = L.clientHeight, k = L.querySelector('.kaca'), g = k.firstElementChild, r = k.clientWidth / 2; x = Math.max(0, Math.min(w, x)); y = Math.max(0, Math.min(h, y));
    k.style.setProperty('--x', x + 'px'); k.style.setProperty('--y', y + 'px'); g.style.width = w + 'px'; g.style.height = h + 'px'; g.style.transform = `translate(${r - x * BESAR}px,${r - y * BESAR}px) scale(${BESAR})`;
  }
  window.Desain = (C, u) => {
    gerak = u.gerak; const l = u.$$('[data-lup]'); l.forEach(L => { pasang(L); taruh(L, L.clientWidth * .62, L.clientHeight * .42); }); if (sudah) return; sudah = true;
    l.forEach((L, n) => {
      let pakai = false, X = .62, Y = .42, lihat = false; const o = new IntersectionObserver(m => { lihat = m[0].isIntersecting; if (lihat) requestAnimationFrame(jalan); }); o.observe(L);
      L.addEventListener('pointermove', e => { const r = L.getBoundingClientRect(); pakai = true; X = (e.clientX - r.left) / r.width; Y = (e.clientY - r.top) / r.height; taruh(L, X * r.width, Y * r.height); }); L.addEventListener('pointerleave', () => { pakai = false; });
      const jalan = t => { if (!lihat) return; if (!pakai && gerak === 'penuh') { const a = t / 4200 + n * 2; X += (.5 + .3 * Math.cos(a) - X) * .03; Y += (.46 + .24 * Math.sin(a * 1.3) - Y) * .03; taruh(L, X * L.clientWidth, Y * L.clientHeight); } requestAnimationFrame(jalan); };
    });
    addEventListener('resize', () => l.forEach(L => taruh(L, L.clientWidth * .62, L.clientHeight * .42)));
  };
})();
