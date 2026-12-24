(function () {
  const G = window.Gerak; let sudah = false, tuju = null, x = null, y = null, r = 0, maju = 0, tahan = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, L = P.slice(0, 6), mati = u.gerak === 'mati', K = $('#kaca'), M = $('#meja'), T = $('#tumpukan'), akar = document.documentElement; T.hidden = !L.length; T.style.setProperty('--n', L.length);
    $('#lapisan').innerHTML = L.map((p, i) => `<article class="lapis" style="--muat:${u.susut(p.nama, 24)}"><span class="g">${rupa(p)}</span><i class="r"></i><div class="t"><h2>${aman(p.nama)}</h2><div class="d"><p>${aman(p.ket || '')}</p><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${i}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div></div></article>`).join('');
    const hero = C.hero.foto || (P.find(p => p.foto) || {}).foto; $('#lensa .isi').innerHTML = hero ? `<img class="foto" src="${aman(hero)}" alt="" fetchpriority="high">` : P[0] ? rupa(P[0]) : '';
    const E = $$('.lapis'), W = L.map(() => ({ teks: '#ffffff' })); L.forEach((p, i) => G.nada(p).then(w => { if (!w.tembus) return; W[i] = w; E[i].classList.add('utuh'); E[i].style.setProperty('--w', w.latar); E[i].style.setProperty('--c', w.teks); }));
    const titik = [[.5, .5], [.78, .3], [.24, .62], [.62, .74], [.3, .26], [.7, .5]], jangkau = (a, b) => Math.hypot(Math.max(a, 1 - a) * innerWidth, Math.max(b, 1 - b) * innerHeight) + 4; let kini = 0;
    G.babak('kaca', K, p => { maju = G.antara(p, .06, .92); }, { diam: 1 });
    G.babak('tumpukan', T, p => {
      if (mati) { akar.style.setProperty('--kt', W[0] ? W[0].teks : '#fff'); return; }
      const m = p * (L.length - 1 || 1) * 1.02; kini = 0; E.forEach((e, i) => { if (!i) { e.style.setProperty('--s', (1 + G.jepit(m) * .1).toFixed(4)); return; } const t = G.jepit((m - i + .74) / .7), [a, b] = titik[i % titik.length], q = t * t * (3 - 2 * t); e.style.setProperty('--x', a * innerWidth + 'px'); e.style.setProperty('--y', b * innerHeight + 'px'); e.style.setProperty('--r', jangkau(a, b) * q * q + 'px'); e.style.setProperty('--s', (1.22 - q * .22 + G.jepit(m - i) * .1).toFixed(4)); e.style.visibility = t ? '' : 'hidden'; if (t > .62) kini = i; });
      if (E[kini]) akar.style.setProperty('--kt', W[kini].teks);
    }, { diam: 0 });
    G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    if (mati) { akar.style.setProperty('--k', '#fff'); return; }
    G.tiap('lensa', (dt, t) => {
      const a = T.getBoundingClientRect(); akar.classList.toggle('pudar', a.bottom < 70); akar.style.setProperty('--k', a.top < 34 ? 'var(--kt,#fff)' : maju > .82 ? '#fff' : 'var(--teks)'); if (!G.tampak(M)) return; const w = innerWidth, h = innerHeight, hp = w < 821; tahan -= dt;
      const T0 = tuju && tahan > 0 ? tuju : [w * (.5 + .27 * Math.sin(t / 2600)), h * (.5 + .17 * Math.cos(t / 1900))], g = G.jepit(maju * 2.2), Tx = G.campur(T0[0], w / 2, g), Ty = G.campur(T0[1], h / 2, g); x = x == null ? w / 2 : G.kejar(x, Tx, dt, 190); y = y == null ? h / 2 : G.kejar(y, Ty, dt, 190);
      const dasar = Math.min(w, h) * (hp ? .3 : .235) + Math.sin(t / 900) * 5; r = G.kejar(r, dasar, dt, 420); const jadi = G.campur(r, Math.hypot(w, h) * .56, maju * maju); for (const [k, v] of [['--x', x + 'px'], ['--y', y + 'px'], ['--r', jadi + 'px'], ['--b', maju.toFixed(3)]]) M.style.setProperty(k, v);
    });
    if (sudah) return; sudah = true; const ikut = e => { const k = M.getBoundingClientRect(); tuju = [e.clientX - k.left, e.clientY - k.top]; tahan = e.pointerType === 'mouse' ? 4000 : 1800; }; M.addEventListener('pointermove', ikut, { passive: true }); M.addEventListener('pointerdown', ikut, { passive: true });
  };
})();
