/* Menyusun file situs pembeli di browser: dipakai untuk ZIP dan untuk penerbitan ke Cloudflare. */
window.Situs = (() => {
  const enc = new TextEncoder(), aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const biner = u => Uint8Array.from(atob(u.slice(u.indexOf(',') + 1)), c => c.charCodeAt(0)), EXT = { webp: 'webp', png: 'png', jpeg: 'jpg', jpg: 'jpg', gif: 'gif' };
  // d = { desain, berkas: {nama: isi}, isi: config, dasbor?: {nama: isi}, catat?: true }. Hasil: { 'index.html': Uint8Array, ... }
  async function susun(d) {
    const C = { desain: d.desain, ...JSON.parse(JSON.stringify(d.isi)) }, f = {}, bawaan = {}; let n = 0;
    // Foto unggahan menjadi file di folder foto. Foto contoh yang belum diganti ikut disalin dari demo
    const jalan = o => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') jalan(v); else if (typeof v === 'string') { const m = /^data:image\/(\w+);base64,/.exec(v); if (m) { if (!EXT[m[1]]) { o[k] = ''; continue; } const a = `foto/${++n}.${EXT[m[1]]}`; f[a] = biner(v); o[k] = a; } else if (/^foto\/[\w-]+\.webp$/.test(v)) bawaan[v] = `/demo/${d.desain}/${v}`; else { const l = /^\/demo\/(\w+)\/foto\/([\w-]+\.webp)$/.exec(v); if (l) { o[k] = `foto/${l[1]}-${l[2]}`; bawaan[o[k]] = v; } } } } };
    jalan(C); await Promise.all(Object.entries(bawaan).map(async ([v, u]) => { const r = await fetch(u); if (r.ok) f[v] = new Uint8Array(await r.arrayBuffer()); }));
    const judul = C.nama + (C.tagline ? ' | ' + C.tagline : ''), ket = (C.hero && C.hero.teks) || C.tagline || C.nama, meta = `<meta name="description" content="${aman(ket)}">\n<meta property="og:title" content="${aman(judul)}">\n<meta property="og:description" content="${aman(ket)}">\n<meta property="og:type" content="website">`;
    for (const k in d.berkas) f[k] = enc.encode(k === 'index.html' ? d.berkas[k].replace('<title>Toko</title>', () => `<title>${aman(judul)}</title>`).replace('<!--META-->', () => meta) : d.berkas[k]);
    for (const k in d.dasbor) f[k] = enc.encode(d.dasbor[k]);
    // Daftar daerah untuk formulir alamat dan cek ongkir
    { const r = await fetch('/wilayah.json'); if (!r.ok) throw new Error('Daftar daerah gagal dimuat. Coba lagi sebentar.'); f['wilayah.json'] = new Uint8Array(await r.arrayBuffer()); }
    if (d.catat && d.berkas['gerak.js']) C.catatanFoto = await catat(C, f, d.desain).catch(() => ({}));
    f['config.js'] = enc.encode('// Semua isi toko ada di sini. Ubah teks di antara tanda kutip, lalu simpan.\nwindow.TOKO = ' + JSON.stringify(C, null, 2).replace(/\u2028|\u2029/g, ' ') + ';\n');
    return f;
  }
  // Desain beranimasi membaca warna dan latar tiap foto produk. Itu tidak boleh kalau situsnya dibuka langsung dari folder, jadi hasilnya dicatat lebih dulu
  async function catat(C, f, desain) {
    if (!window.Gerak) await new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = `/demo/${desain}/gerak.js`; s.onload = ok; s.onerror = gagal; document.head.append(s); });
    const h = {}; await Promise.all([...new Set((C.produk || []).map(p => p.foto).filter(x => f[x]))].map(async x => { const u = URL.createObjectURL(new Blob([f[x]])), r = await window.Gerak.periksa(u); URL.revokeObjectURL(u); if (r.img) h[x] = [+r.tembus, +r.atas.toFixed(3), ...r.rgb.map(Math.round), +r.netral].join(' '); })); return h;
  }
  const BACA = `CARA MEMAKAI

1. Buka index.html dengan klik dua kali untuk melihat situsmu.
2. Isi toko (nama, warna, produk, harga, nomor WhatsApp) ada di config.js. Buka dengan Notepad atau aplikasi teks lain, ubah teks di antara tanda kutip, lalu simpan.
3. Untuk menerima QRIS, taruh gambar QRIS-mu di folder foto lalu tulis alamatnya di config.js bagian bayar, misalnya "qris": "foto/qris.png". Nomor rekening ditulis di bagian yang sama. Pembeli membayar, lalu mengirim bukti lewat WhatsApp.
4. Foto produk ada di folder foto. Untuk mengganti, taruh foto baru di folder itu dan tulis namanya di config.js, misalnya "foto/kaos-merah.jpg".
5. Satu produk bisa punya sampai lima foto. "foto" adalah foto utama yang tampil di daftar, foto lainnya ditulis di "galeri", misalnya "galeri": ["foto/kaos-merah-belakang.jpg", "foto/kaos-merah-dekat.jpg"]. Pembeli toko menggesernya saat produk dibuka.
6. Urutan foto yang disarankan: depan utuh, belakang, kain dari dekat, saat dipakai, lalu label atau ukuran. Foto tegak 4 banding 5, minimal 1000 x 1250 piksel. Saran untuk desain pilihanmu ada di halaman pengaturan, tombol "Foto seperti apa?".

MEMASANG DI INTERNET

Unggah semua file dan folder ini ke hosting mana pun yang menerima situs statis, misalnya Cloudflare Pages, Netlify, atau hosting biasa di folder public_html. Tidak perlu database.

Satu pembelian untuk satu toko.
`;
  const TABEL = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i; });
  const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = TABEL[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  function zip(f) {
    const bag = [], pusat = []; let pos = 0; const t = new Date(), jam = t.getHours() << 11 | t.getMinutes() << 5 | t.getSeconds() >> 1, tgl = (t.getFullYear() - 1980) << 9 | (t.getMonth() + 1) << 5 | t.getDate();
    const kepala = (sig, n, c, l, x) => { const p = sig === 0x02014b50, b = new DataView(new ArrayBuffer(p ? 46 : 30)); let o = 0; const w = v => { b.setUint16(o, v, true); o += 2; }, d = v => { b.setUint32(o, v, true); o += 4; }; d(sig); if (p) w(20); w(20); w(0x0800); w(0); w(jam); w(tgl); d(c); d(l); d(l); w(n); w(0); if (p) { w(0); w(0); w(0); d(0); d(x); } return new Uint8Array(b.buffer); };
    for (const k in f) { const n = enc.encode(k), c = crc(f[k]); bag.push(kepala(0x04034b50, n.length, c, f[k].length), n, f[k]); pusat.push(kepala(0x02014b50, n.length, c, f[k].length, pos), n); pos += 30 + n.length + f[k].length; }
    const u = pusat.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)), j = Object.keys(f).length; e.setUint32(0, 0x06054b50, true); e.setUint16(8, j, true); e.setUint16(10, j, true); e.setUint32(12, u, true); e.setUint32(16, pos, true);
    return new Blob([...bag, ...pusat, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  /* BLAKE3, dipakai Cloudflare Pages sebagai nama tiap file */
  const IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], ACAK = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
  function padat(cv, m, hit, len, tanda) {
    const s = new Uint32Array([...cv, ...IV.slice(0, 4), hit, 0, len, tanda]), r = (x, n) => x >>> n | x << (32 - n);
    const g = (a, b, c, d, x, y) => { s[a] = s[a] + s[b] + x; s[d] = r(s[d] ^ s[a], 16); s[c] = s[c] + s[d]; s[b] = r(s[b] ^ s[c], 12); s[a] = s[a] + s[b] + y; s[d] = r(s[d] ^ s[a], 8); s[c] = s[c] + s[d]; s[b] = r(s[b] ^ s[c], 7); };
    for (let i = 0; i < 7; i++) { g(0, 4, 8, 12, m[0], m[1]); g(1, 5, 9, 13, m[2], m[3]); g(2, 6, 10, 14, m[4], m[5]); g(3, 7, 11, 15, m[6], m[7]); g(0, 5, 10, 15, m[8], m[9]); g(1, 6, 11, 12, m[10], m[11]); g(2, 7, 8, 13, m[12], m[13]); g(3, 4, 9, 14, m[14], m[15]); m = ACAK.map(k => m[k]); }
    return s.slice(0, 8).map((x, i) => x ^ s[i + 8]);
  }
  function blake3(b) {
    const kata = (d, o, n) => { const t = new Uint8Array(64); t.set(d.subarray(o, o + n)); const v = new DataView(t.buffer); return Array.from({ length: 16 }, (_, i) => v.getUint32(i * 4, true)); };
    const bongkah = (d, no, akar) => { let cv = IV; const n = Math.max(1, Math.ceil(d.length / 64)); for (let i = 0; i < n; i++) { const l = Math.min(64, d.length - i * 64); cv = padat(cv, kata(d, i * 64, Math.max(0, l)), no, Math.max(0, l), (i ? 0 : 1) | (i === n - 1 ? 2 | (akar ? 8 : 0) : 0)); } return cv; };
    const pohon = (d, no, akar) => { if (d.length <= 1024) return bongkah(d, no, akar); let k = 1024; while (k * 2 < d.length) k *= 2; return padat(IV, [...pohon(d.subarray(0, k), no, false), ...pohon(d.subarray(k), no + k / 1024, false)], 0, 64, 4 | (akar ? 8 : 0)); };
    const h = pohon(b, 0, true), o = new DataView(new ArrayBuffer(32)); h.forEach((x, i) => o.setUint32(i * 4, x, true)); return [...new Uint8Array(o.buffer)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const keB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  const TIPE = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', json: 'application/json' };
  const siapUnggah = f => Object.entries(f).map(([k, b]) => { const e = k.split('.').pop(), v = keB64(b); return { jalur: '/' + k, key: blake3(enc.encode(v + e)).slice(0, 32), value: v, metadata: { contentType: TIPE[e] || 'application/octet-stream' }, base64: true }; });
  return { susun, zip, BACA, blake3, siapUnggah, enc };
})();
