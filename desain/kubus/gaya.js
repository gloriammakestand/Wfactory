(function () {
  const G = window.Gerak; let sudah = false, S = {}, maju = 0, tarik = 0, laju = 0, lama = 0;
  // Arah pandang supaya sisi ke-i menghadap ke depan, dan letak engsel tiap sisi
  const ARAH = [[0, 0], [0, -90], [0, -180], [0, -270], [-90, -360], [90, -360]], NAMA = ['depan', 'kanan', 'belakang', 'kiri', 'atap', 'alas'];
  window.Desain = (C, u) => {
    const { $, aman, rupa } = u, P = C.produk, n = Math.min(6, P.length), L = P.slice(0, n), M = $('#meja'), R = $('#ruang'), mati = u.gerak === 'mati'; M.hidden = !n; M.style.setProperty('--n', n); if (!n) return;
    G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam(R, L, u); const sisi = (i, isi = '') => { const p = P[i % n]; return `<div class="sisi ${NAMA[i]}"><button data-produk="${i % n}" aria-label="${aman(p.nama)}">${rupa(p).replace(' loading="lazy"', '')}</button>${isi}</div>`; };
    R.innerHTML = `<i class="bayang"></i><div class="kubus" id="kubus">${sisi(0, sisi(1, sisi(2)) + sisi(3) + sisi(4) + sisi(5))}</div>`; const K = $('#kubus'), E = NAMA.map(x => K.querySelector('.' + x)), pilih = G.keterangan($('#ket'), L, u);
    E.forEach((e, i) => G.nada(P[i % n]).then(w => { e.style.setProperty('--w', w.latar); e.classList.toggle('tembus', w.tembus); }));
    const ukur = () => { const hp = innerWidth < 821, s = Math.round(Math.min(innerWidth * (hp ? .56 : .33), innerHeight * (hp ? .33 : .5))); S = { hp, s }; M.style.setProperty('--s', s + 'px'); }; ukur(); window.kubus = { ukur };
    G.babak('meja', M, p => { maju = p; $('#kata').style.setProperty('--m', G.antara(p, .02, .1).toFixed(3)); }, { diam: 0, lama: 170 });
    G.tiap('kubus', (dt, t) => {
      if (!G.tampak(M)) return; const m = (maju - .1) / .72 * n - .5, buka = G.antara(maju, .84, .97), i = G.jepit(Math.floor(m), 0, n - 1), j = Math.min(n - 1, i + 1), f = m < 0 ? 0 : G.antara(m - i, .3, 1), a = ARAH[i], b = ARAH[j]; pilih(maju > .09 && maju < .83 ? (f > .5 ? j : i) : -1);
      lama += dt * (maju < .08 ? 1 : 0) * .012; if (maju > .08) lama = G.kejar(lama, Math.round(lama / 360) * 360, dt, 260); tarik += laju * dt; laju *= Math.exp(-dt / 260); if (Math.abs(laju) < .02) tarik = G.kejar(tarik, 0, dt, 700);
      const g = 1 - buka, rx = (G.campur(a[0], b[0], f) - 15 + Math.sin(t / 1700) * 3) * g, ry = (G.campur(a[1], b[1], f) + 24 + Math.sin(t / 2300) * 5 + lama + tarik) * g + (g < 1 ? Math.round((G.campur(a[1], b[1], f)) / 360) * 360 * buka : 0), k = G.campur(1, Math.min(innerWidth * .92 / (S.s * 4), innerHeight * .74 / (S.s * 3)), buka), x = (S.hp ? 0 : -innerWidth * .12 * buka) - S.s * .5 * k * buka, y = (S.hp ? innerHeight * .08 : 0) * buka;
      M.style.setProperty('--a', g.toFixed(4)); K.style.transform = `translate3d(${x}px,${y}px,0) scale(${k}) rotateX(${rx}deg) rotateY(${ry}deg)`;
      // Sisi yang membelakangi cahaya sedikit gelap
      E.forEach((e, q) => { const [ax, ay] = ARAH[q], s = q > 3 ? (q === 4 ? .02 : .3) : .26 * (1 - Math.cos((ry - ay) * Math.PI / 180)) / 2 + Math.abs(Math.sin((ry - ay) * Math.PI / 180)) * .14; e.style.setProperty('--g', (s * g).toFixed(3)); });
    });
    if (sudah) return; sudah = true; G.seret(R, { mulai: () => { laju = 0; }, gerak: dx => { tarik += dx * .34; }, lepas: v => { laju = v * .34; } }); addEventListener('resize', () => window.kubus.ukur());
  };
})();
