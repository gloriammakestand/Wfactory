(function () {
  const G = window.Gerak; let sudah = false, S = {}, maju = 0, jalan = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rupa } = u, P = C.produk, n = P.length, D = $('#tembok'), F = $('#bidang'), mati = u.gerak === 'mati'; D.hidden = !n; if (!n) return; G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam(F, P.slice(0, 8), u);
    const susun = () => {
      const hp = innerWidth < 821, k = hp ? 3 : 5, b = 4, j = hp ? 10 : 18, w = Math.round(innerWidth * (hp ? .46 : .235)); S = { hp, k, tinggi: b * (w * 1.25 + j) }; D.style.setProperty('--w', w + 'px'); D.style.setProperty('--j', j + 'px');
      F.innerHTML = Array.from({ length: k }, (_, x) => { const s = Array.from({ length: b }, (_, y) => { const i = (x * 3 + y * (n > 4 ? 2 : 1) + (x > 2 ? 1 : 0)) % n; return `<button data-produk="${i}" aria-label="${aman(P[i].nama)}"${y ? '' : ''}>${rupa(P[i]).replace(' loading="lazy"', '')}</button>`; }).join(''); return `<div class="lajur">${s}<div aria-hidden="true">${s.replace(/<button/g, '<button tabindex="-1"')}</div></div>`; }).join(''); S.L = $$('.lajur');
    }; susun(); window.dinding = { susun };
    G.babak('tembok', D, p => { maju = p; $('#kata').style.setProperty('--m', G.antara(p, .5, .86).toFixed(3)); }, { diam: 0, lama: 160 });
    G.tiap('dinding', dt => {
      if (!G.tampak(D)) return; jalan += dt * .034 + Math.abs(G.laju) * dt * .8; const m = 1 - G.antara(maju, .04, .8), T = S.tinggi, H = innerHeight;
      F.style.transform = `translate(-50%,-50%) perspective(1900px) rotateX(${50 * m}deg) rotateZ(${-30 * m}deg) scale(${G.campur(S.hp ? 1.02 : 1, S.hp ? 1.25 : 1.12, m)})`;
      S.L.forEach((e, i) => { const y = (jalan * (1 + (i % 3) * .22) + i * 170) % T; e.style.transform = `translateY(${i % 2 ? y - T : -y}px)`; });
    });
    if (sudah) return; sudah = true; let j = 0, w = innerWidth; addEventListener('resize', () => { clearTimeout(j); j = setTimeout(() => { if (w !== innerWidth) { w = innerWidth; window.dinding.susun(); } }, 160); });
  };
})();
