/* Mesin gerak untuk desain beranimasi penuh: satu putaran bingkai untuk seluruh halaman, bagian yang melekat saat digulir,
   pemecah kata, seret berkelembaman, dan pembaca warna foto. Berhenti sendiri saat tab ditutup atau pengunjung meminta gerak dikurangi. */
(function () {
  'use strict';
  const akar = document.documentElement, jepit = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, campur = (a, b, t) => a + (b - a) * t;
  const tiap = new Map(), bagian = new Map(), lihat = new WeakMap(); let lalu = 0, nomor = 0, tadi = 0;
  const amat = new IntersectionObserver(l => l.forEach(x => lihat.set(x.target, x.isIntersecting)), { rootMargin: '20% 0px' });
  const aman = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = window.Gerak = {
    jepit, campur, laju: 0, mati: () => akar.dataset.gerak === 'mati', penuh: () => akar.dataset.gerak === 'penuh',
    // Maju 0 sampai 1 di antara a dan b, pelan di kedua ujungnya
    antara: (p, a, b) => { const t = jepit((p - a) / (b - a)); return t * t * (3 - 2 * t); },
    kejar: (kini, tuju, dt, lama = 110) => campur(kini, tuju, 1 - Math.exp(-dt / lama)),
    tampak: e => { if (!lihat.has(e)) { const r = e.getBoundingClientRect(); lihat.set(e, r.bottom > 0 && r.top < innerHeight); amat.observe(e); } return lihat.get(e); },
    // fn(dt, t) dipanggil tiap bingkai. Kunci yang sama menggantikan yang lama, karena editor memasang isi berulang kali
    tiap(kunci, fn) { tiap.set(kunci, fn); jalan(); },
    /* fn(p, el) menerima maju gulirannya. jenis 'lekat' untuk bagian tinggi berisi panggung yang melekat, 'lewat' untuk benda yang melintasi layar */
    babak(kunci, el, fn, { jenis = 'lekat', diam = 1, lama = 120 } = {}) { if (!el) return; bagian.set(kunci, { el, fn, jenis, lama, p: -1 }); if (G.mati()) fn(diam, el); else jalan(); },
    pecah(el, teks) { el.innerHTML = String(teks || '').split(/\s+/).filter(Boolean).map((k, i) => `<span class="kt" style="--i:${i}"><span>${aman(k)}</span></span>`).join(' '); return [...el.children]; },
    huruf(el, teks) { el.setAttribute('aria-label', teks); el.innerHTML = [...String(teks || '')].map((h, i) => `<span aria-hidden="true" class="hr" style="--i:${i}">${h === ' ' ? '&nbsp;' : aman(h)}</span>`).join(''); return [...el.children]; },
    // Kalimat yang menjadi jelas kata demi kata saat digulir
    terbaca(kunci, el, teks) { const k = G.pecah(el, teks), n = k.length; el.classList.add('terbaca'); G.babak(kunci, el, p => { const m = jepit((p - .16) / .42) * (n + 5); k.forEach((e, i) => e.style.setProperty('--k', jepit((m - i) / 5).toFixed(3))); }, { jenis: 'lewat', diam: 1 }); },
    // Besarkan huruf sampai tulisannya selebar wadahnya, dengan tepi kanan sama dengan tepi kirinya
    pas(el, bagian = 1, maks = 1e4) { const ukur = () => { if (!el.isConnected) return; el.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(el); const l = r.getBoundingClientRect().width || 1; el.style.fontSize = Math.min(maks, 100 * (el.parentElement.clientWidth - 2 * Math.max(0, el.offsetLeft)) * bagian / l) + 'px'; }; ukur(); if (!el.dataset.pas) { el.dataset.pas = '1'; addEventListener('resize', ukur); addEventListener('huruf-siap', ukur); } },
    /* Seret dengan jari atau tetikus. gerak(dx, dy), lepas(vx, vy) dalam piksel per milidetik. Klik sesudah menyeret dibatalkan */
    seret(el, { mulai = () => {}, gerak = () => {}, lepas = () => {}, sumbu = 'x' }) {
      if (el.dataset.seret) return; el.dataset.seret = '1'; el.style.touchAction = sumbu === 'x' ? 'pan-y' : 'none'; let a = null, jauh = 0;
      el.addEventListener('pointerdown', e => { if (e.button) return; a = { x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0, id: e.pointerId }; jauh = 0; mulai(e); });
      el.addEventListener('pointermove', e => { if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y, dt = Math.max(1, e.timeStamp - a.t); jauh += Math.abs(dx) + Math.abs(dy); if (jauh > 6 && !el.hasPointerCapture(a.id)) { el.setPointerCapture(a.id); el.classList.add('diseret'); } a.vx = campur(a.vx, dx / dt, .4); a.vy = campur(a.vy, dy / dt, .4); a.x = e.clientX; a.y = e.clientY; a.t = e.timeStamp; gerak(dx, dy, e); });
      const usai = e => { if (!a || e.pointerId !== a.id) return; const d = a; a = null; el.classList.remove('diseret'); const basi = e.timeStamp - d.t > 80; lepas(basi ? 0 : d.vx, basi ? 0 : d.vy, e); }; el.addEventListener('pointerup', usai); el.addEventListener('pointercancel', usai);
      el.addEventListener('click', e => { if (jauh > 6) { e.preventDefault(); e.stopPropagation(); jauh = 0; } }, true); el.addEventListener('dragstart', e => e.preventDefault());
    },
    muat: src => new Promise((ok, gagal) => { const i = new Image(); if (/^https:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = gagal; i.src = src; }),
    // Alamat gambar sebuah produk: fotonya, atau gambar bajunya yang diubah menjadi berkas gambar
    alamat: (p, rupa) => p.foto || 'data:image/svg+xml,' + encodeURIComponent(rupa(p).replace(/<svg([^>]*)>/, (_, a) => `<svg xmlns="http://www.w3.org/2000/svg"${/ width=/.test(a) ? '' : ` width="800" height="${Math.round(800 * (([, , w, h]) => h / w)((a.match(/viewBox="([^"]+)"/) || [0, '0 0 4 5'])[1].split(/[\s,]+/).map(Number)))}"`}${a}>`)),
    /* Baca foto kecil-kecilan: apakah latarnya tembus pandang, seberapa jauh barangnya dari tepi atas, dan warna yang paling menonjol.
       Kalau index.html dibuka langsung dari folder, browser melarang foto dibaca. Pakai catatan yang ikut di config.js */
    periksa(src) {
      if (!ingat.has(src)) ingat.set(src, G.muat(src).then(img => {
        const L = 36, T = 45, k = document.createElement('canvas'), x = k.getContext('2d', { willReadFrequently: true }); k.width = L; k.height = T; x.drawImage(img, 0, 0, L, T); let d; try { d = x.getImageData(0, 0, L, T).data; } catch (e) { return { img, ...catatan(src) }; } const a = (i, j) => d[(j * L + i) * 4 + 3];
        const tembus = [a(0, 0), a(L - 1, 0), a(0, T - 1), a(L - 1, T - 1), a(0, T >> 1), a(L - 1, T >> 1)].filter(v => v < 30).length > 2, H = Array.from({ length: 24 }, () => [0, 0, 0, 0]), R = [0, 0, 0, 0]; let atas = 0; while (tembus && atas < T >> 1 && ![...Array(L).keys()].some(i => a(i, atas) > 14)) atas++;
        for (let j = 0; j < T; j++) for (let i = 0; i < L; i++) { const n = (j * L + i) * 4; if (d[n + 3] < 160) continue; const [r, g, b] = [d[n], d[n + 1], d[n + 2]], mx = Math.max(r, g, b), c = mx - Math.min(r, g, b), pusat = tembus ? 1 : Math.exp(-(((i / L - .5) * 3.4) ** 2 + ((j / T - .5) * 2.6) ** 2)); R[0] += r * pusat; R[1] += g * pusat; R[2] += b * pusat; R[3] += pusat; if (c < 22) continue; const h = (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) * 4 | 0, w = pusat * c / 255; const o = H[h % 24]; o[0] += r * w; o[1] += g * w; o[2] += b * w; o[3] += w; }
        const P = H.reduce((p, o) => o[3] > p[3] ? o : p), pilih = P[3] > R[3] * .035 ? P : R, z = pilih[3] || 1; return { img, tembus, atas: atas / T, rgb: [pilih[0] / z, pilih[1] / z, pilih[2] / z], netral: pilih === R };
      }).catch(() => ({ img: null, ...catatan() }))); return ingat.get(src);
    },
    // Warna penuh dari barangnya: { tembus, latar, teks, balik }. Rona mengikuti barang, terangnya dijaga supaya tulisan di atasnya terbaca
    async nada(p) {
      const h = /^#[0-9a-f]{6}$/i.test(p.warna || '') ? parseInt(p.warna.slice(1), 16) : 0xd9d5cd, x = p.foto ? await G.periksa(p.foto) : { tembus: true, rgb: [h >> 16, h >> 8 & 255, h & 255] };
      const [r, g, b] = x.rgb.map(v => v / 255), M = Math.max(r, g, b), c = M - Math.min(r, g, b), l = M - c / 2, polos = c < .09, rona = c ? (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60 : 40;
      const s = polos ? Math.min(.14, c * 2) : jepit(c / (1 - Math.abs(2 * l - 1)) * 1.05, .22, .66), t = polos ? jepit(l * .92, .2, .8) : jepit(l * 1.15, .34, .64), q = s * Math.min(t, 1 - t), k = n => { const m = (n + rona / 30) % 12; return t - q * Math.max(-1, Math.min(m - 3, 9 - m, 1)); }, terang = .2126 * k(0) ** 2.2 + .7152 * k(8) ** 2.2 + .0722 * k(4) ** 2.2;
      return { tembus: x.tembus, latar: `rgb(${[0, 8, 4].map(n => Math.round(k(n) * 255)).join(' ')})`, teks: terang > .3 ? '#15161a' : '#ffffff', balik: terang > .3 ? '#ffffff' : '#15161a' };
    },
    // Foto pembuka sebagai benda yang bisa digambar seperti produk. Tanpa foto pembuka, pakai barang pertama
    awal: C => C.hero.foto ? { nama: '', foto: C.hero.foto } : C.produk[0] || { nama: '', jenis: 'kaos', warna: C.warna.kedua },
    // Kanvas w x h berisi foto produk: foto biasa memenuhi bidang, potongan baju tampil utuh di atas warnanya
    async lukisan(p, u, w, h, latar) {
      const k = document.createElement('canvas'), x = k.getContext('2d'), [n, { img: i }] = await Promise.all([G.nada(p), G.periksa(G.alamat(p, u.rupa))]); k.width = Math.round(w); k.height = Math.round(h); k.nada = n; x.fillStyle = latar || n.latar; x.fillRect(0, 0, w, h);
      if (i) { const a = i.naturalWidth || 800, b = i.naturalHeight || 900, q = n.tembus ? Math.min(w / a, h / b) * .84 : Math.max(w / a, h / b); x.drawImage(i, (w - a * q) / 2, (h - b * q) * (n.tembus ? .5 : .3), a * q, b * q); } return k;
    },
    // Keterangan tiap barang yang bergiliran tampil. Mengembalikan pilih(n)
    keterangan(el, L, { rp, susut }) {
      el.classList.add('gilir'); let kini = null; el.innerHTML = L.map((p, i) => `<div style="--muat:${susut(p.nama, 22)}"><h2>${aman(p.nama)}</h2><p>${aman(p.ket)}</p><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${i}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div>`).join('');
      return n => { if (n !== kini) { kini = n; [...el.children].forEach((e, i) => e.classList.toggle('kini', i === n)); } };
    },
    // Tanpa animasi, panggungnya menjadi deretan barang biasa yang bisa digeser
    diam(el, L, u) { el.classList.add('diam-isi'); el.innerHTML = `<div class="rel">${L.map((p, i) => u.kartu(p, i)).join('')}</div>`; akar.classList.add('pudar'); },
    // Kepala halaman tembus pandang selama bagian pembuka masih terlihat
    kepala(el) { G.tiap('kepala', () => akar.classList.toggle('pudar', el.getBoundingClientRect().bottom < 70)); },
    /* Deretan foto selebar kanvas yang digambar satu shader: foto a, foto b, dan nilai t di antaranya.
       Kalau WebGL tidak bisa dipakai, foto di dalam wadah cadangan bergantian memudar */
    pentas(kanvas, cadangan, daftar, u, warna, seragam = {}, alas) {
      const A = kanvas.gl2 || (kanvas.gl2 = G.gl(kanvas, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}', 'precision mediump float;varying vec2 v;uniform sampler2D uA,uB;uniform vec2 uUkur;uniform float uT,uWaktu;' + warna)); let T = {}, bentuk = 0, rusak = !A, lama = -1;
      cadangan.innerHTML = daftar.map(p => `<span>${u.rupa(p)}</span>`).join('');
      const pakai = i => { if (rusak || T[i] || !daftar[i]) return; T[i] = 'antre'; const b = bentuk, s = 1024 / Math.max(1, bentuk); G.lukisan(daftar[i], u, bentuk > 1 ? 1024 : 1024 * bentuk, bentuk > 1 ? s : 1024, alas).then(k => { if (b === bentuk) T[i] = A.tekstur(k); }).catch(() => { rusak = true; kanvas.hidden = true; }); };
      if (A && !kanvas.siap) { kanvas.siap = 1; const { gl } = A, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(A.P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); }
      return (i, t, waktu, nilai = {}) => {
        const n = t > .5 ? i + 1 : i; if (n !== lama) { lama = n; [...cadangan.children].forEach((e, j) => e.classList.toggle('kini', j === n)); } if (rusak) return; const r = Math.round(kanvas.clientWidth / Math.max(1, kanvas.clientHeight) * 20) / 20; if (r !== bentuk) { bentuk = r; T = {}; } pakai(i); pakai(i + 1);
        const a = T[i], b = T[i + 1], siap = x => x && x !== 'antre'; if (!siap(a) && !siap(b)) return; const { gl } = A, [w, h] = A.ukuran(1.75); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, siap(a) ? a : b); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, siap(b) ? b : a); gl.activeTexture(gl.TEXTURE2);
        gl.uniform1i(A.u('uA'), 0); gl.uniform1i(A.u('uB'), 1); gl.uniform2f(A.u('uUkur'), w, h); gl.uniform1f(A.u('uT'), t); gl.uniform1f(A.u('uWaktu'), waktu / 1000); for (const [k, v] of Object.entries({ ...seragam, ...nilai })) { if (Array.isArray(v)) gl['uniform' + v.length + 'f'](A.u(k), ...v); else gl.uniform1f(A.u(k), v); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    },
    // Warna CSS menjadi [r, g, b] 0 sampai 1
    warna: s => { const x = G.kotakWarna || (G.kotakWarna = document.createElement('canvas').getContext('2d', { willReadFrequently: true })); x.fillStyle = s; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255); },
    // Urutkan warna dari yang paling gelap. Dipakai desain yang butuh tinta dan kertas, juga pada palet bernuansa malam
    gelapDulu: (...w) => w.map(s => { const [r, g, b] = G.warna(s); return [.2126 * r + .7152 * g + .0722 * b, s]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]),
    /* WebGL seperlunya. Mengembalikan null kalau HP-nya tidak mendukung, supaya desain memakai foto biasa */
    gl(kanvas, verteks, warna) {
      const gl = kanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null; const P = gl.createProgram();
      for (const [j, s] of [[gl.VERTEX_SHADER, verteks], [gl.FRAGMENT_SHADER, warna]]) { const o = gl.createShader(j); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(P, o); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(P)); return null; } gl.useProgram(P); const U = {};
      return { gl, P, u: n => n in U ? U[n] : (U[n] = gl.getUniformLocation(P, n)), tekstur(img) { const t = gl.createTexture(), m = 1024, s = Math.min(1, m / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)), k = document.createElement('canvas'); k.width = Math.max(1, Math.round((img.naturalWidth || img.width) * s)); k.height = Math.max(1, Math.round((img.naturalHeight || img.height) * s)); k.getContext('2d').drawImage(img, 0, 0, k.width, k.height); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); t.rasio = k.width / k.height; return t; },
        ukuran(maks = 1.75) { const d = Math.min(maks, devicePixelRatio || 1), w = Math.round(kanvas.clientWidth * d), h = Math.round(kanvas.clientHeight * d); if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; } gl.viewport(0, 0, w, h); return [w, h]; } };
    }
  };
  const ingat = new Map(), catatan = src => { const c = String(((window.TOKO || {}).catatanFoto || {})[src] || '0 0 120 120 120 1').split(' ').map(Number); return { tembus: !!c[0], atas: c[1], rgb: c.slice(2, 5), netral: !!c[5] }; };
  function jalan() { if (!nomor && !document.hidden && !G.mati()) { lalu = performance.now(); tadi = scrollY; nomor = requestAnimationFrame(bingkai); } }
  function bingkai(t) {
    if (document.hidden || G.mati()) { nomor = 0; return; } nomor = requestAnimationFrame(bingkai); const dt = jepit(t - lalu, 1, 60), T = innerHeight; lalu = t;
    G.laju = G.kejar(G.laju, jepit((scrollY - tadi) / dt / 3, -1, 1), dt, 140); tadi = scrollY;
    for (const b of bagian.values()) {
      const r = b.el.getBoundingClientRect(); if ((r.bottom < -T * .6 || r.top > T * 1.6) && b.p >= 0) continue;
      const tuju = jepit(b.jenis === 'lekat' ? -r.top / Math.max(1, r.height - T) : (T - r.top) / (T + r.height)), p = b.p < 0 ? tuju : Math.abs(tuju - b.p) < .0004 ? tuju : G.kejar(b.p, tuju, dt, b.lama); if (p !== b.p) { b.p = p; b.fn(p, b.el); }
    }
    for (const f of tiap.values()) f(dt, t);
  }
  document.addEventListener('visibilitychange', jalan);
})();
