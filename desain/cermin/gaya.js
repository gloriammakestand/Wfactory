(function () {
  const G = window.Gerak; let sudah = false, maju = 0, lewat = 0, umur = 0, versi = 0, putar = 0, dorong = 0;
  // Matriks 2D [a, b, c, d, e, f] seperti di kanvas
  const kali = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const geser = (x, y) => [1, 0, 0, 1, x, y], kelok = a => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0], SISI = [30, 150, 270].map(d => d * Math.PI / 180).map(a => [Math.cos(a), Math.sin(a)]), UJUNG = SISI.map(([x, y]) => [-x, -y]);
  // Segitiga sama sisi di tengah dipantulkan ke ketiga sisinya, lalu pantulannya dipantulkan lagi sampai memenuhi bidang. Urutannya dari tengah ke tepi
  const UBIN = (() => { const lihat = new Set(['0,0']), L = [{ m: [1, 0, 0, 1, 0, 0], j: 0 }]; for (let i = 0; i < L.length; i++) for (const [x, y] of SISI) { const m = kali(L[i].m, [1 - 2 * x * x, -2 * x * y, -2 * x * y, 1 - 2 * y * y, x, y]), k = Math.round(m[4] * 20) + ',' + Math.round(m[5] * 20); if (Math.hypot(m[4], m[5]) > 9.5 || lihat.has(k)) continue; lihat.add(k); L.push({ m, j: L[i].j + 1 }); } return L; })();
  /* Gambar satu bingkai kaleidoskop. S panggung, A pola sekarang, B pola berikutnya, t bagian ubin yang sudah berganti, R besar cermin, s sudut cermin, z sudut isi, rapat 0 terbuka sampai 1 */
  function lukis(x, S, A, B, t, R, s, z, rapat, alun) {
    // Selama cerminnya merapat, potongan foto yang dipantulkan pelan-pelan berpindah di sekitar badan, bukan wajah
    const fx = S.fx + Math.cos(alun * 1.9) * S.fl * .2 * rapat, fy = S.fy + (Math.sin(alun * 2.6) * .07 - .14) * S.ft * rapat, alas = [S.d, 0, 0, S.d, 0, 0], pusat = kali(kali(alas, geser(S.cx, S.cy)), kelok(s)), isi = kali(kelok(z - s), geser(fx - S.cx, fy - S.cy)), balik = kali(geser(S.cx - fx, S.cy - fy), kelok(s - z)), r = R + 1.1;
    x.setTransform(...alas); x.fillStyle = S.latar; x.fillRect(0, 0, S.W, S.H); const L = [];
    for (const { m, j } of UBIN) { const q = kali(pusat, [m[0], m[1], m[2], m[3], m[4] * R, m[5] * R]), a = q[4] / S.d, b = q[5] / S.d; if (a > -R && a < S.W + R && b > -R && b < S.H + R) L.push({ q, j, c: B ? G.jepit(t * 2.2 - j * .16) : 0 }); }
    // Segitiganya ditulis dalam ukuran foto, jadi satu bentuk yang sama dipakai semua ubin. Pola lama dulu, pola baru di atasnya
    const segitiga = (m, k) => { x.beginPath(); for (const [a, b] of UJUNG) x.lineTo((m[0] * a * r + m[2] * b * r + m[4]) * k, (m[1] * a * r + m[3] * b * r + m[5]) * k); x.closePath(); };
    for (const [p, terang] of [[A, e => e.c < 1 ? 1 : 0], [B, e => e.c]]) { if (!p) continue; x.fillStyle = p.pola; for (const e of L) { const o = terang(e); if (o <= 0) continue; const w = kali(e.q, isi), k = 1 / p.skala; x.globalAlpha = o; x.setTransform(w[0] * k, w[1] * k, w[2] * k, w[3] * k, w[4], w[5]); segitiga(balik, p.skala); x.fill(); } }
    // Setiap pantulan kehilangan sedikit cahaya
    x.fillStyle = S.latar; if (rapat > .02) for (const e of L) { x.globalAlpha = rapat * Math.min(.42, e.j * .035 + (e.j % 2 ? .1 : 0)); if (x.globalAlpha > .005) { x.setTransform(...e.q); segitiga([1, 0, 0, 1, 0, 0], 1); x.fill(); } } x.globalAlpha = 1;
  }
  window.Desain = (C, u) => {
    const { $ } = u, P = C.produk, n = Math.min(6, P.length), L = P.slice(0, n), M = $('#tabung'), k = $('#kanvas'), x = k.getContext('2d'), I = $('#pita'), kp = $('canvas', I), xp = kp.getContext('2d'), mati = u.gerak === 'mati'; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi');
    const daftar = [G.awal(C), ...L], no = ++versi, pilih = G.keterangan($('#ket'), L, u); let T = {}, S = {}, Q = {}, rapatan = 1.6, berat = 0;
    const ukur = () => {
      const W = k.clientWidth, H = k.clientHeight, hp = W < 821, d = Math.min(rapatan, devicePixelRatio || 1), ft = hp ? Math.max(H * .8, W * 1.25) : H, fl = ft * .8, cx = W / 2, cy = hp ? H * .36 : H * .44, jauh = Math.max(Math.hypot(cx, H - cy), Math.hypot(cx, cy)); S = { W, H, hp, d, cx, cy, fl, ft, fx: (W - fl) / 2, fy: 0, latar: C.warna.latar, buka: jauh * 2.06, rapat: hp ? W * .29 : Math.min(W * .115, H * .2) }; k.width = Math.round(W * d); k.height = Math.round(H * d);
      const a = kp.clientWidth || W, b = kp.clientHeight || H * .38; Q = { ...S, W: a, H: b, cx: a / 2, cy: b / 2, fx: a / 2 - fl / 2, fy: b / 2 - ft * .42 }; kp.width = Math.round(a * d); kp.height = Math.round(b * d); T = {};
    }; ukur(); window.cermin = { ukur };
    // Foto dan cerminannya menjadi satu ubin yang bisa diulang tanpa sambungan
    const siap = i => { if (T[i] || !daftar[i]) return; T[i] = 1; const z = T, skala = Math.min(S.d, 1100 / S.ft), a = Math.round(S.fl * skala), b = Math.round(S.ft * skala); G.lukisan(daftar[i], u, a, b).then(f => { if (no !== versi || z !== T) return; const c = document.createElement('canvas'), y = c.getContext('2d'); c.width = a * 2; c.height = b * 2; for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { y.setTransform(p, 0, 0, q, p < 0 ? a * 2 : 0, q < 0 ? b * 2 : 0); y.drawImage(f, 0, 0); } T[i] = { pola: x.createPattern(c, 'repeat'), skala }; }); }, isi = i => T[i] && T[i] !== 1 ? T[i] : null;
    G.babak('tabung', M, p => { maju = p; }, { diam: 0, lama: 170 }); G.babak('pita', I, p => { lewat = p; }, { jenis: 'lewat', lama: 170 });
    const turun = (a, b, t) => Math.exp(G.campur(Math.log(a), Math.log(b), t)), bulat = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    G.tiap('cermin', (dt, t) => {
      umur += dt; dorong *= Math.exp(-dt / 600); putar += dorong * dt; const alun = umur * .00007 + putar;
      if (G.tampak(I) && isi(0)) lukis(xp, Q, isi(0), null, 0, S.rapat * .8, alun * .6 + lewat * 1.5, bulat(alun + lewat * 2.4), 1, alun + lewat);
      if (!G.tampak(M)) return; // HP yang kewalahan memakai kanvas yang lebih kecil
      berat = dt > 34 ? berat + 1 : Math.max(0, berat - .5); if (berat > 45 && rapatan > 1) { rapatan = 1; berat = 0; ukur(); } if (k.clientWidth !== S.W || Math.abs(k.clientHeight - S.H) > 90) ukur(); const N = n + 1, m = Math.min(N - 1, maju * (N - .55)), i = Math.min(N - 1, Math.floor(m)), f = m - i; siap(i); siap(i + 1); const A = isi(i), B = isi(i + 1); if (!A) return;
      // Pembuka berhenti sebagai motif. Setelah itu tiap barang berhenti sebagai foto utuh, dan merapat lagi sebelum berganti
      const q = i < N - 1 && B ? G.jepit((f - .3) / .7) : 0, awal = i === 0, tutup = awal ? 1 : G.antara(q, 0, .46), lepas = G.antara(q, .54, 1), rapat = awal ? 1 - lepas : q < .5 ? tutup : 1 - lepas, lebar = awal ? S.rapat * 1.25 : S.buka, R = q < .5 ? turun(lebar, S.rapat, awal ? G.antara(q, 0, .46) : tutup) : turun(S.rapat, S.buka, lepas);
      lukis(x, S, A, B, G.jepit((q - .36) / .28), R, alun * .5 + (i + G.antara(q, 0, 1)) * Math.PI / 3 + .2, bulat(alun * 1.7 + q * 1.2) * rapat, rapat, alun); document.documentElement.classList.toggle('sudah', m > .52); pilih(q > .74 ? i : i > 0 && q < .2 ? i - 1 : -1);
    }); G.kepala(M);
    if (sudah) return; sudah = true; addEventListener('resize', () => window.cermin.ukur()); G.seret(k, { gerak: dx => { putar += dx * .004; }, lepas: vx => { dorong = G.jepit(vx * .003, -.004, .004); } });
  };
})();
