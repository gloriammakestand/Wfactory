(function () {
  const G = window.Gerak, DASAR = '#2b120b', TINTA = '#ffb27a'; let sudah = false, maju = 0, versi = 0, letak = -.6;
  // Foto dibalik menjadi negatif, lalu diberi warna jingga lapisan filmnya
  const negatif = f => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = f.width; c.height = f.height; x.drawImage(f, 0, 0); for (const [cara, warna] of [['difference', '#fff'], ['multiply', TINTA], ['lighten', DASAR]]) { x.globalCompositeOperation = cara; x.fillStyle = warna; x.fillRect(0, 0, c.width, c.height); } return c; };
  const kotak = (x, a, b, w, h, r) => { x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  window.Desain = (C, u) => {
    const { $ } = u, P = C.produk, n = Math.min(7, P.length), L = P.slice(0, n), M = $('#ruang'), k = $('#kanvas'), x = k.getContext('2d'), mati = u.gerak === 'mati'; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi');
    const daftar = [G.awal(C), ...L], N = n + 1, no = ++versi, pilih = G.keterangan($('#ket'), L, u), nama = C.nama.toUpperCase(); let T = {}, S = {}; letak = -.6;
    const ukur = () => { const W = k.clientWidth, H = k.clientHeight, hp = W < 821, d = Math.min(1.6, devicePixelRatio || 1), w = hp ? Math.min(W * .74, H * .42) : Math.min(W * .3, H * .56), h = w * 1.22, tepi = w * .135; S = { W, H, hp, d, w, h, tepi, sela: w * .07, cx: hp ? W / 2 : W * .6, cy: hp ? 60 + (H * .7 - 60) / 2 : H * .53, miring: hp ? -.045 : -.06, huruf: getComputedStyle($('.kata h1')).fontFamily }; k.width = Math.round(W * d); k.height = Math.round(H * d); T = {}; }; ukur(); window.klise = { ukur };
    const siap = i => { if (T[i] || !daftar[i]) return; T[i] = 1; const z = T, d = Math.min(S.d, 1000 / S.h); G.lukisan(daftar[i], u, S.w * d, S.h * d).then(f => { if (no === versi && z === T) T[i] = { f, g: negatif(f) }; }); }, isi = i => T[i] && T[i] !== 1 ? T[i] : null;
    /* Satu gulungan film. o.m bingkai yang sedang di tengah, o.cuci(j) seberapa jauh bingkai j sudah dicuci */
    const film = (o, t) => {
      const { w, h, tepi, sela } = S, s = o.s, jarak = h + sela, lebar = w + tepi * 2, jauh = Math.hypot(S.W, S.H) / s / 2 + jarak; x.setTransform(S.d, 0, 0, S.d, 0, 0); x.translate(o.x, S.cy); x.rotate(o.a); x.scale(s, s); x.globalAlpha = o.terang; x.fillStyle = DASAR; x.fillRect(-lebar / 2, -jauh, lebar, jauh * 2);
      // Lubang gigi di kedua tepi, delapan untuk setiap bingkai
      const jl = jarak / 8, geser = -((o.m * jarak) % jl); x.beginPath(); for (let y = -Math.ceil(jauh / jl) * jl + geser + jl / 2; y < jauh; y += jl) for (const p of [-1, 1]) kotak(x, p * (w / 2 + tepi * .6) - tepi * .2, y - jl * .24, tepi * .4, jl * .48, tepi * .09); x.fillStyle = C.warna.latar; x.fill();
      for (let j = Math.floor(o.m - jauh / jarak); j <= o.m + jauh / jarak + 1; j++) {
        const y = (j - o.m) * jarak; if (Math.abs(y) - h / 2 > jauh) continue; const I = isi((j % N + N) % N), p = o.cuci(j); if (I) {
          x.drawImage(I.g, -w / 2, y - h / 2, w, h); if (p > 0) { x.save(); x.beginPath(); const air = y + h / 2 - h * p * 1.06; x.moveTo(-w / 2, y + h / 2); x.lineTo(w / 2, y + h / 2); for (let i = 12; i >= 0; i--) { const a = i / 12; x.lineTo(-w / 2 + w * a, Math.max(y - h / 2, air + Math.sin(a * 7 + t / 420) * h * .012 * (1 - p) + Math.sin(a * 3 - t / 700) * h * .016 * (1 - p))); } x.closePath(); x.clip(); x.drawImage(I.f, -w / 2, y - h / 2, w, h); x.restore(); }
        } else { x.fillStyle = '#5a2a18'; x.fillRect(-w / 2, y - h / 2, w, h); }
        // Tulisan pinggir film: nama toko dan nomor bingkainya
        x.save(); x.fillStyle = C.warna.aksen; x.font = `500 ${tepi * .27}px ${S.huruf}`; x.textBaseline = 'middle'; x.translate(w / 2 + tepi * .2, y - h * .42); x.rotate(Math.PI / 2); x.fillText(nama, 0, 0); x.fillText(String(((j % 36) + 36) % 36 + 1), h * .62, 0); x.restore();
      } x.globalAlpha = 1;
    };
    G.babak('ruang', M, p => { maju = p; }, { diam: 0, lama: 150 });
    G.tiap('klise', (dt, t) => {
      if (!G.tampak(M)) return; if (k.clientWidth !== S.W || Math.abs(k.clientHeight - S.H) > 90) ukur(); const m = Math.min(N - 1, maju * (N - .6)), i = Math.min(N - 1, Math.floor(m)), f = m - i; for (let j = i; j <= i + 2; j++) siap(j % N); siap(i ? i - 1 : N - 1); if (!S.hp && letak >= 0) { const j = daftar.findIndex((_, j) => !T[j]); if (j > 0 && !Object.values(T).includes(1)) siap(j); }
      // Berhenti di bingkai i, gulung ke bingkai berikutnya, lalu cuci. Saat halaman dibuka, filmnya bergulung masuk lebih dulu
      const tuju = i + (i < N - 1 ? G.antara(f, .26, .66) : 0), awal = G.antara(letak, -.6, -.02); letak = Math.min(0, letak + dt / 2600); const pos = tuju - (1 - awal) * .9, ayun = Math.sin(t / 3100) * .006;
      const cuci = j => j < 0 ? 0 : j === 0 ? G.antara(letak, -.3, 0) : j <= i ? 1 : j === i + 1 ? G.antara(f, .56, .98) : 0; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = C.warna.latar; x.fillRect(0, 0, k.width, k.height);
      if (!S.hp) film({ x: S.W * .93, s: .56, a: .05 - ayun, m: 40 - pos * .8 - t / 60000, terang: .8, cuci: () => 0 }, t); film({ x: S.cx, s: 1, a: S.miring + ayun, m: pos, terang: 1, cuci }, t);
      // Sudut bingkai seperti di jendela bidik
      const a = S.w / 2 + 7, b = S.h / 2 + 7, c = S.w * .07; x.beginPath(); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(p * a, q * (b - c)); x.lineTo(p * a, q * b); x.lineTo(p * (a - c), q * b); } x.strokeStyle = C.warna.aksen; x.lineWidth = 2; x.stroke();
      document.documentElement.classList.toggle('sudah', m > .4); pilih(f > .5 && i < N - 1 ? i : i > 0 && f < .26 || i === N - 1 ? i - 1 : -1);
    }); G.kepala(M);
    if (sudah) return; sudah = true; for (const s of ['resize', 'huruf-siap']) addEventListener(s, () => window.klise.ukur());
  };
})();
