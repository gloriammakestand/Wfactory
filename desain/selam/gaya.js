(function () {
  const G = window.Gerak; let sudah = false, maju = 0, S = {};
  window.Desain = (C, u) => {
    const { $, $$, aman, rupa } = u, P = C.produk, n = Math.min(9, P.length), L = P.slice(0, n), M = $('#lorong'), X = $('#lapisan'), mati = u.gerak === 'mati'; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam(X, P.slice(0, 8), u); X.classList.remove('diam-isi');
    X.innerHTML = `<div class="dinding"><div aria-hidden="true"><strong>${aman(C.hero.judul || C.nama)}</strong><p>${aman(C.hero.teks)}</p></div>${n ? '<i class="pigura"></i>' : ''}</div>` + L.map((p, i) => `<div><button class="bingkai" data-produk="${i}" aria-label="${aman(p.nama)}">${rupa(p).replace(' loading="lazy"', '')}</button>${i < n - 1 ? '<i class="pigura"></i>' : ''}</div>`).join(''); const E = [...X.children], pilih = G.keterangan($('#ket'), L, u); L.forEach((p, i) => G.nada(p).then(w => { const b = E[i + 1].firstElementChild; b.style.setProperty('--w', w.latar); b.classList.toggle('tembus', w.tembus); }));
    // Foto dalam bingkai adalah lapisan berikutnya yang dikecilkan R kali. Titik c tidak bergerak selama menyelam
    const ukur = () => { const hp = innerWidth < 821, R = hp ? 2.7 : 3.9, f = hp ? [.67, .655] : [.76, .43], c = f.map(v => (v - .5 / R) / (1 - 1 / R)); S = { R }; for (const [k, v] of [['--R', R], ['--fx', f[0] * 100 + '%'], ['--fy', f[1] * 100 + '%'], ['--cx', c[0] * 100 + '%'], ['--cy', c[1] * 100 + '%']]) M.style.setProperty(k, v); }; ukur(); window.selam = { ukur };
    G.babak('lorong', M, p => { maju = p; }, { diam: 0, lama: 190 });
    G.tiap('selam', (dt, t) => {
      if (!G.tampak(M)) return; const m = Math.min(n, maju * (n + .35)), i = Math.floor(m), f = m - i, z = Math.min(n, i + (f < 1 ? G.antara(f, i ? .3 : .04, 1) : 0)) + (i === 0 && f < .05 ? Math.sin(t / 1600) * .006 + .006 : 0), dekat = Math.round(z);
      E.forEach((e, k) => { const d = z - k, tampak = d > -3.2 && d < 1.02; e.style.visibility = tampak ? 'visible' : 'hidden'; if (tampak) { e.style.zIndex = k + 1; e.style.transform = `scale(${Math.pow(S.R, d).toFixed(5)})`; } }); pilih(Math.abs(z - dekat) < .3 ? dekat - 1 : -1); M.classList.toggle('foto-main', z > .7);
    });
    if (sudah) return; sudah = true; addEventListener('resize', () => window.selam.ukur());
  };
})();
