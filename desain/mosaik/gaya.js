(function () {
  const G = window.Gerak; let sudah = false, S = {}, kini = -1, maju = 0, tunjuk = null;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, mati = u.gerak === 'mati', B = $('#bidang'), H = $('#petak'), Q = $('#panel'), L = P.slice(0, 5), akhir = P[P.length - 1], hero = C.hero.foto || (akhir ? G.alamat(akhir, rupa) : '');
    const babakan = [{ foto: hero }, ...L.map((p, n) => ({ p, n, foto: G.alamat(p, rupa) }))]; $('#ubinan').style.setProperty('--n', babakan.length); let F = babakan.map(() => null), T = [], ukuran = {};
    Q.innerHTML = babakan.map(b => b.p ? `<div><h2>${aman(b.p.nama)}</h2><div class="b"><span class="h">${b.p.habis ? 'Habis' : rp(b.p.harga)}</span><button class="taut" data-produk="${b.n}">${b.p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div></div>` : `<div><h1>${aman(C.hero.judul || C.nama)}</h1><div><p>${aman(C.hero.teks || '')}</p><a class="taut" href="#koleksi">${aman(C.hero.tombol || 'Lihat koleksi')}</a></div></div>`).join('');
    const pilih = n => { if (n === kini && $('.kini', Q)) return; [...Q.children].forEach((e, i) => { e.classList.toggle('lalu', i === kini && kini !== n); e.classList.toggle('kini', i === n); }); kini = n; }; pilih(G.jepit(kini, 0, babakan.length - 1));
    // Ukuran ubin dibulatkan ke piksel supaya tidak ada celah di antara ubin
    const susun = () => {
      const W = B.clientWidth, T0 = B.clientHeight, hp = W < 821, k = hp ? 4 : 8, b = hp ? Math.max(5, Math.round(T0 / (W / 4))) : Math.max(4, Math.round(T0 / (W / 8))), x = i => Math.round(i * W / k), y = j => Math.round(j * T0 / b); ukuran = { W, T: T0, k, b };
      H.innerHTML = Array.from({ length: k * b }, () => '<span class="ubinku"><i></i><i></i></span>').join(''); T = [...H.children].map((e, n) => { const i = n % k, j = Math.floor(n / k), o = { e, i, j, x: x(i), y: y(j), a: e.children[0], b: e.children[1], isi: [-1, -1], s: 0 }; e.style.setProperty('--u', x(i + 1) - x(i) + 'px'); e.style.setProperty('--v', y(j + 1) - y(j) + 'px'); return o; });
      Q.style.setProperty('--pl', (hp ? W : x(3)) + 'px'); Q.style.setProperty('--pt', T0 - y(b - 2) + 'px'); gambar(true);
    };
    const tempel = (muka, o, n) => { const f = F[n], st = muka.style; if (!f) { st.backgroundImage = 'none'; return; } const { W, T: t } = ukuran, m = f.tembus ? Math.min(W * (W < 821 ? .92 : .6) / f.w, t * .94 / f.h) : Math.max(W / f.w, t / f.h), w = f.w * m, h = f.h * m, geserX = f.tembus && W > 820 ? W * .12 : 0; st.backgroundColor = f.latar; st.backgroundImage = `url("${f.src}")`; st.backgroundSize = `${w}px ${h}px`; st.backgroundPosition = `${(W - w) / 2 + geserX - o.x}px ${(t - h) * (f.tembus ? .5 : .32) - o.y}px`; };
    const gambar = paksa => {
      const n = Math.min(babakan.length - 1, Math.floor(maju)), q = G.jepit((maju - n - .28) / .6), arah = n % 4, { k, b } = ukuran; if (!k) return;
      for (const o of T) {
        const jarak = arah === 0 ? (o.i + o.j) / (k + b - 2) : arah === 1 ? Math.hypot(o.i - (k - 1) / 2, o.j - (b - 1) / 2) / Math.hypot(k / 2, b / 2) : arah === 2 ? (k - 1 - o.i + o.j) / (k + b - 2) : ((o.i * 7 + o.j * 13) % 11) / 10, t = G.antara(q, jarak * .62, jarak * .62 + .38), tegak = arah % 2; // tiap pergantian memakai gelombang yang berbeda
        if (paksa || o.isi[0] !== n) { tempel(o.a, o, n); tempel(o.b, o, Math.min(n + 1, babakan.length - 1)); o.isi[0] = n; o.b.style.transform = tegak ? 'rotateX(180deg)' : 'rotateY(180deg)'; }
        const d = t * 180, z = Math.sin(t * Math.PI) * 90 + o.s * 46; o.e.style.transform = `translate3d(${o.x}px,${o.y}px,${z}px) ${tegak ? `rotateX(${d}deg)` : `rotateY(${d}deg)`} rotateX(${o.s * 16}deg)`; o.e.style.zIndex = z > .5 ? 2 : 1; o.e.style.setProperty('--g', (Math.sin(t * Math.PI) * .32).toFixed(3));
      }
    };
    babakan.forEach((b, n) => { const pakai = x => { F[n] = x; if (n <= Math.floor(maju) + 1) gambar(true); }; const w = b.p || (akhir && !C.hero.foto) ? G.nada(b.p || akhir) : Promise.resolve({ latar: 'var(--kedua)', tembus: false }); w.then(w => { if (!b.foto) return pakai({ latar: w.latar, src: '', w: 1, h: 1, tembus: true }); G.periksa(b.foto).then(x => x.img && pakai({ src: b.foto, w: x.img.naturalWidth, h: x.img.naturalHeight, tembus: x.tembus, latar: w.latar })); }); });
    S = { susun, gambar }; susun(); G.babak('ubinan', $('#ubinan'), p => { maju = p * (babakan.length - 1); pilih(Math.round(maju)); gambar(); }, { diam: 0 }); G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    if (!mati) G.tiap('ubinan', dt => { if (!G.tampak(B)) return; let ubah = false; for (const o of T) { const tuju = tunjuk ? Math.max(0, 1 - Math.hypot(tunjuk[0] - o.x - ukuran.W / ukuran.k / 2, tunjuk[1] - o.y - ukuran.T / ukuran.b / 2) / (ukuran.W / ukuran.k * 1.5)) : 0; if (Math.abs(o.s - tuju) > .002) { o.s = G.kejar(o.s, tuju, dt, 240); ubah = true; } } if (ubah) gambar(); });
    if (sudah) return; sudah = true; let j = 0, lebar = innerWidth; addEventListener('resize', () => { clearTimeout(j); j = setTimeout(() => { if (innerWidth !== lebar || innerWidth > 820) { lebar = innerWidth; S.susun(); } }, 120); });
    B.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = B.getBoundingClientRect(); tunjuk = [e.clientX - r.left, e.clientY - r.top]; } }); B.addEventListener('pointerleave', () => { tunjuk = null; });
  };
})();
