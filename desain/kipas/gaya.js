(function () {
  const G = window.Gerak; let sudah = false, S = {}, maju = 0, buka = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rupa } = u, L = C.produk.slice(0, 13), n = L.length, D = $('#genggam'), T = $('#tangan'), mati = u.gerak === 'mati'; D.hidden = !n; D.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (!n) return; if (mati) return G.diam(T, L, u);
    T.innerHTML = L.map((p, i) => `<button class="lembar" data-produk="${i}" aria-label="${aman(p.nama)}"><span class="g">${rupa(p).replace(' loading="lazy"', '')}</span></button>`).join(''); const E = $$('.lembar'), pilih = G.keterangan($('#ket'), L, u); L.forEach((p, i) => G.nada(p).then(w => E[i].classList.toggle('tembus', w.tembus)));
    const ukur = () => { const hp = innerWidth < 821, w = Math.round(Math.min(innerWidth * (hp ? .5 : .23), innerHeight * (hp ? .3 : .36))); S = { hp, w, r: w * (hp ? 2.7 : 3.1), sudut: hp ? 17 : 14.5 }; D.style.setProperty('--w', w + 'px'); D.style.setProperty('--r', S.r + 'px'); D.style.setProperty('--y', (hp ? 54 : 62) + 'svh'); }; ukur(); window.kipas = { ukur };
    G.babak('genggam', D, p => { maju = p; $('#kata').style.setProperty('--m', G.antara(p, .03, .13).toFixed(3)); }, { diam: 0, lama: 150 });
    const mulai = performance.now(); G.tiap('kipas', (dt, t) => {
      if (!G.tampak(D)) return; buka = G.kejar(buka, t - mulai > 500 ? 1 : 0, dt, 520); const naik = G.antara(maju, .02, .14), m = G.jepit((maju - .12) / .84), pos = G.campur((n - 1) / 2, m * (n - 1), naik), rapat = G.campur(Math.min(S.sudut * .72, 84 / n), S.sudut, naik) * buka, kini = Math.round(pos); pilih(naik > .6 ? kini : -1);
      E.forEach((e, i) => {
        const d = i - pos, dekat = Math.max(0, 1 - Math.abs(d)) * naik, a = d * rapat + Math.sin(t / 1400 + i) * .5 * buka; if (Math.abs(a) > 100) { e.style.visibility = 'hidden'; return; }
        e.style.visibility = ''; e.style.zIndex = naik > .5 ? 50 - Math.round(Math.abs(d) * 2) : i; e.style.transform = `translateY(${G.campur(S.w * .1, -S.w * (S.hp ? .12 : .24), naik)}px) rotate(${a.toFixed(3)}deg) translateY(${-dekat * S.w * .13}px) scale(${(1 + dekat * .16).toFixed(4)})`;
      });
    });
    if (sudah) return; sudah = true; addEventListener('resize', () => window.kipas.ukur()); let v = 0; G.seret($('#meja'), { mulai: () => { v = 0; }, gerak: dx => scrollBy({ top: -dx * 1.5, behavior: 'instant' }), lepas: x => { v = -x * 1.5; } }); G.tiap('sisa', dt => { if (Math.abs(v) < .02) return; scrollBy({ top: v * dt, behavior: 'instant' }); v *= Math.exp(-dt / 240); });
  };
})();
