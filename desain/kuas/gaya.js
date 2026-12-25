(function () {
  const G = window.Gerak; let sudah = false, maju = 0, umur = 0, versi = 0;
  const acak = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const BULU = 46, SAPU = 6;
  /* Satu gambar terdiri dari enam sapuan bolak-balik, dan tiap sapuan dari puluhan helai bulu kuas.
     Ujung helainya tidak sama panjang, dan sebagian kehabisan cat sebelum selesai */
  function sapuan(benih, a, b) {
    const r = acak(benih * 7919 + 13), L = []; for (let s = 0; s < SAPU; s++) {
      const tebal = b / SAPU * 1.62, y = (s + .5) / SAPU * b, miring = -(.035 + r() * .035) * a, tepi = s === 0 || s === SAPU - 1 ? .09 : 0, kiri = (tepi + r() * .035) * a, kanan = (1 - tepi * r() - r() * .035) * a, lengkung = (r() - .5) * tebal * .22, balik = s % 2;
      for (let i = 0; i < BULU; i++) { const o = (i + r()) / BULU - .5, pinggir = o * o * 4, h = { s, y: y + o * tebal, m: miring, l: lengkung, kelas: r() * 3 | 0, tipis: tebal / BULU, balik, a: kiri + (r() * .03 + pinggir * .045 * r()) * a, b: kanan - (r() ** 3 * .13 + pinggir * .05 * r()) * a, putus: 0 }; if (r() < .16) h.putus = .74 + r() * .16; if (balik) [h.a, h.b] = [a - h.b, a - h.a]; L.push(h); }
    } return L;
  }
  // Goreskan helai sampai kemajuan p. lebih memperpanjang ujungnya sedikit, dipakai lapisan cat supaya warnanya mengintip di tepi foto
  function gores(x, L, p, warna, lebih, a) {
    for (let k = 0; k < 3; k++) {
      x.beginPath(); for (const h of L) {
        if (h.kelas !== k) continue; const q = G.jepit((p - h.s / SAPU * .7) / .3), j = 1 - (1 - q) ** 2; if (j <= 0) continue; const dari = h.balik ? h.b + lebih : h.a - lebih, ke = h.balik ? h.a - lebih : h.b + lebih, titik = z => [dari + (ke - dari) * z, h.y + h.m * ((dari + (ke - dari) * z) / a - .5) + h.l * Math.sin(Math.PI * z)];
        const garis = (m, n) => { for (let i = 0; i <= 5; i++) x[i ? 'lineTo' : 'moveTo'](...titik(m + (n - m) * i / 5)); }; if (h.putus && !lebih) { garis(0, Math.min(j, h.putus)); if (j > h.putus + .05) garis(h.putus + .05, j); } else garis(0, j);
      } x.strokeStyle = Array.isArray(warna) ? warna[k] : warna; x.lineWidth = (L[0] || { tipis: 1 }).tipis * (1.75 + k * .5); x.lineCap = 'round'; x.stroke();
    }
  }
  const gelas = (rgb, z) => `rgb(${(rgb.match(/\d+/g) || [120, 120, 120]).slice(0, 3).map(v => Math.round(z > 0 ? +v + (255 - v) * z : +v * (1 + z))).join(' ')})`;
  window.Desain = (C, u) => {
    const { $ } = u, P = C.produk, n = Math.min(7, P.length), L = P.slice(0, n), M = $('#kertas'), k = $('#kanvas'), x = k.getContext('2d'), mati = u.gerak === 'mati'; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi');
    const daftar = [G.awal(C), ...L], no = ++versi, pilih = G.keterangan($('#ket'), L, u), lapis = document.createElement('canvas'), y = lapis.getContext('2d'); let T = {}, S = {}, jadi = { i: -1 }, tadi = '', cat = -1;
    const ukur = () => { const W = k.clientWidth, H = k.clientHeight, hp = W < 821, d = Math.min(hp ? 1.75 : 1.5, devicePixelRatio || 1), a = hp ? W * .93 : Math.min(W * .5, H * .7), b = hp ? Math.min(W * 1.2, H * .55) : H * .8, X = hp ? (W - a) / 2 : W - a - W * .05, Y = hp ? Math.max(76, 76 + (H * .65 - 76 - b) / 2) : (H - b) / 2 + 14, r = Math.round(Math.min(a, b) * .06); S = { W, H, hp, d, a, b, X, Y, r }; k.width = lapis.width = Math.round(W * d); k.height = lapis.height = Math.round(H * d); T = {}; jadi = { i: -1 }; tadi = ''; };
    ukur(); window.kuas = { ukur };
    const siap = i => { if (T[i] || !daftar[i]) return; T[i] = 1; const z = T; G.lukisan(daftar[i], u, (S.a + S.r * 2) * S.d, (S.b + S.r * 2) * S.d).then(f => { if (no !== versi || z !== T) return; const w = f.nada.latar; T[i] = { foto: f, L: sapuan(i + 3, S.a, S.b), w, cat: [gelas(w, -.1), w, gelas(w, .14)] }; }); }, isi = i => T[i] && T[i] !== 1 ? T[i] : null;
    // Lapisan cat lebih dulu, lalu foto yang hanya tampak di bekas sapuan
    const cetak = (z, I, p, q) => {
      z.setTransform(S.d, 0, 0, S.d, S.X * S.d, S.Y * S.d); if (p > 0) gores(z, I.L, p, I.cat, S.r * .55, S.a); if (q <= 0) return;
      y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, lapis.width, lapis.height); y.setTransform(S.d, 0, 0, S.d, S.X * S.d, S.Y * S.d); gores(y, I.L, q, '#000', 0, S.a); y.globalCompositeOperation = 'source-in'; y.drawImage(I.foto, -S.r, -S.r, S.a + S.r * 2, S.b + S.r * 2); z.setTransform(1, 0, 0, 1, 0, 0); z.drawImage(lapis, 0, 0);
    };
    const tuntas = i => { if (jadi.i !== i) { const c = document.createElement('canvas'); c.width = k.width; c.height = k.height; cetak(c.getContext('2d'), isi(i), 1, 1); jadi = { i, c }; } return jadi.c; };
    G.babak('kertas', M, p => { maju = p; }, { diam: 0, lama: 170 });
    G.tiap('kuas', dt => {
      if (!G.tampak(M)) return; if (k.clientWidth !== S.W || Math.abs(k.clientHeight - S.H) > 90) ukur(); const N = n + 1, m = Math.min(N - 1, maju * (N - .6)), i = Math.min(N - 1, Math.floor(m)), f = m - i; siap(i); siap(i + 1); const A = isi(i), B = isi(i + 1); if (!A) return;
      if (i === 0) umur = Math.min(2600, umur + dt); else umur = 2600; const q = i < N - 1 && B ? G.jepit((f - .28) / .72) : 0, buka = umur / 2600, kini = [i, q.toFixed(4), buka.toFixed(3), S.W, !!B].join();
      const c = q > .3 ? i + 1 : i; if (c !== cat || !tadi) { cat = c; M.style.setProperty('--cat', isi(c).w); } pilih(q > .56 ? i : i > 0 && q < .3 ? i - 1 : -1); document.documentElement.classList.toggle('sudah', m > .46); if (kini === tadi) return; tadi = kini;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, k.width, k.height); if (i === 0 && buka < 1) return cetak(x, A, G.jepit(buka / .72), G.jepit((buka - .26) / .74));
      x.globalAlpha = 1 - G.antara(q, .6, .95); if (x.globalAlpha > 0) x.drawImage(tuntas(i), 0, 0); x.globalAlpha = 1; if (q > 0) cetak(x, B, G.jepit(q / .7), G.jepit((q - .24) / .72));
    }); G.kepala(M);
    if (sudah) return; sudah = true; addEventListener('resize', () => window.kuas.ukur());
  };
})();
