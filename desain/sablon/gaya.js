(function () {
  const G = window.Gerak; let sudah = false, maju = 0, umur = 0, versi = 0;
  window.Desain = (C, u) => {
    const { $, $$ } = u, P = C.produk, n = Math.min(6, P.length), L = P.slice(0, n), M = $('#meja'), k = $('#kanvas'), x = k.getContext('2d'), mati = u.gerak === 'mati'; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi');
    const daftar = [G.awal(C), ...L], W0 = 640, H0 = 800, no = ++versi, T = {}, pilih = G.keterangan($('#ket'), L, u), warna = [...G.gelapDulu(C.warna.kedua, C.warna.aksen).reverse(), G.gelapDulu(C.warna.teks, C.warna.latar)[0]], I = $$('#tinta i'); I.forEach((e, i) => e.style.setProperty('--c', warna[i]));
    // Pisahkan foto menjadi tiga pelat tinta menurut gelap terangnya. Kalau browser melarang fotonya dibaca, langsung pakai fotonya
    const siapkan = async i => {
      if (T[i] || !daftar[i]) return; T[i] = {}; const f = await G.lukisan(daftar[i], u, W0, H0, f0(daftar[i])).catch(() => null); if (!f || no !== versi) return; const pelat = [];
      try { const d = f.getContext('2d').getImageData(0, 0, W0, H0).data, l = new Float32Array(W0 * H0), hg = new Uint32Array(256); for (let q = 0; q < l.length; q++) { l[q] = (d[q * 4] * .3 + d[q * 4 + 1] * .59 + d[q * 4 + 2] * .11); hg[l[q] | 0]++; } const batas = b => { let s = 0; for (let v = 0; v < 256; v++) { s += hg[v]; if (s > l.length * b) return v; } return 255; }, A = [.72, .44, .2].map(b => Math.min(232, Math.max(18, batas(b))));
        A.forEach((a, j) => { const c = document.createElement('canvas'); c.width = W0; c.height = H0; const y = c.getContext('2d'), D = y.createImageData(W0, H0), [r, g, b] = G.warna(warna[j]).map(v => v * 255); for (let q = 0; q < l.length; q++) { D.data[q * 4] = r; D.data[q * 4 + 1] = g; D.data[q * 4 + 2] = b; D.data[q * 4 + 3] = G.jepit((a + 7 - l[q]) / 14) * 255; } y.putImageData(D, 0, 0); pelat.push(c); }); } catch (e) { /* tanpa pelat */ } T[i] = { f, pelat };
    }, f0 = () => '#fffdf8';
    G.babak('meja', M, p => { maju = p; }, { diam: 0, lama: 150 });
    G.tiap('sablon', (dt, t) => {
      if (!G.tampak(M)) return; umur += dt; const W = k.clientWidth, H = k.clientHeight, d = Math.min(1.75, devicePixelRatio || 1), hp = W < 821; if (k.width !== Math.round(W * d) || k.height !== Math.round(H * d)) { k.width = Math.round(W * d); k.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      const N = n + 1, m = Math.min(N - .001, maju * (N - .3)), i = Math.floor(m), f = m - i, h = hp ? Math.min(H * .44, W * .98) : H * .74, w = h * .8, cx = hp ? W / 2 : W * .69, cy = hp ? 60 + (H - 60) * .345 : 34 + H / 2; siapkan(i); siapkan(i + 1); document.documentElement.classList.toggle('sudah', m > .82); pilih(i > 0 && f < .88 ? i - 1 : f >= .9 && i < n ? i : -1);
      // Pembuka mencetak sendiri mengikuti waktu, barang lain mengikuti guliran
      const s = i ? f / .74 : umur / 5200, ganti = i < n ? G.antara(f, .84, 1) : 0, tahap = j => G.jepit((s - .03 - j * .23) / .17); I.forEach((e, j) => e.style.setProperty('--p', tahap(j).toFixed(3)));
      const kertas = (z, X, Y, r, maju) => {
        x.save(); x.translate(X, Y); x.rotate(r); x.shadowColor = '#0002'; x.shadowBlur = 34; x.shadowOffsetY = 14; x.fillStyle = '#fffdf8'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent'; const { f: F, pelat: Q } = z || {}, l = w * .06, a = w - l * 2, b = a * H0 / W0, atas = -h / 2 + (h - b) / 2; if (!F) { x.restore(); return; } x.beginPath(); x.rect(-w / 2, -h / 2, w, h); x.clip();
        const geser = [[0, 0], [w * .012, -w * .008], [-w * .009, w * .01]]; x.globalCompositeOperation = 'multiply'; let alat = null; if (Q.length) for (let j = 0; j < 3; j++) { const p = maju ? tahap(j) : 1; if (!p) continue; x.save(); x.beginPath(); x.rect(-w / 2, atas - 20, w, 20 + (b + 20) * p); x.clip(); x.drawImage(Q[j], -a / 2 + geser[j][0], atas + geser[j][1], a, b); x.restore(); if (p < 1) alat = [atas + b * p, warna[j]]; }
        x.globalCompositeOperation = 'source-over'; const p = maju ? tahap(3) : 1; if (p) { x.save(); x.beginPath(); x.rect(-w / 2, atas, w, b * p); x.clip(); x.drawImage(F, -a / 2, atas, a, b); x.restore(); if (p < 1) alat = [atas + b * p, warna[2]]; }
        // Rakel kayu beserta tintanya
        if (alat) { const [y, c] = alat; x.fillStyle = c; x.fillRect(-a / 2 - 4, y - 5, a + 8, 9); x.fillStyle = '#d9b88a'; x.fillRect(-w / 2 + 6, y - 40, w - 12, 32); x.fillStyle = '#0001'; x.fillRect(-w / 2 + 6, y - 17, w - 12, 9); x.fillStyle = '#3a3a3a'; x.fillRect(-w / 2 + 18, y - 9, w - 36, 7); } x.restore();
      };
      const goyang = Math.sin(t / 2100) * .006; if (ganti) kertas(T[i + 1], cx + (1 - ganti) * W * .7, cy, .05 * (1 - ganti) + goyang, true) || 0; kertas(T[i], cx - ganti * (hp ? W * 1.1 : W * 1.15), cy + ganti * 60, goyang - ganti * .24, ganti === 0 || i === 0);
    });
    if (sudah) return; sudah = true;
  };
})();
