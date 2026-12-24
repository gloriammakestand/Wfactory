/* Inti toko: tema, katalog, keranjang, dan pemesanan lewat WhatsApp.
   Isi toko ada di config.js. File ini tidak perlu diubah. */
(function () {
  'use strict';
  // Huruf judul, huruf isi, dan ketebalan judul
  const HURUF = {
    etalase: ['Tenor Sans', 'Instrument Sans:wght@400;500;600'],
    lembar: ['Italiana', 'Figtree:wght@400;500;600'],
    gantungan: ['Urbanist:wght@300;400;500;600', 'Urbanist:wght@300;400;500;600', 300],
    rilis: ['Julius Sans One', 'Mulish:wght@400;500;600'],
    ramping: ['Jost:wght@300;400;500;600', 'Jost:wght@300;400;500;600', 300],
    klasik: ['Bodoni Moda:opsz,wght@6..96,400', 'Karla:wght@400;500;600'],
    tegas: ['Archivo:wght@400;500;600', 'Archivo:wght@400;500;600', 500],
    mesin: ['Chivo Mono:wght@300;400', 'Chivo:wght@400;500;600', 300]
  };
  const DASAR = {
    nama: 'Nama Toko', tagline: '', logo: '', huruf: 'etalase', animasi: 'penuh',
    warna: { latar: '#ffffff', teks: '#111111', aksen: '#c0262d', kedua: '#dddddd' },
    hero: { judul: '', teks: '', tombol: 'Lihat koleksi' }, pengumuman: [], tentang: { judul: '', teks: '' },
    ukuran: ['S', 'M', 'L', 'XL'], produk: [], wa: '', instagram: '', tiktok: '', marketplace: '', alamat: '', jam: '', rilis: ''
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const aman = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const warnaSah = (w, cadangan) => /^#[0-9a-f]{6}$/i.test(w || '') ? w : cadangan;
  const gambarSah = u => /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,|foto\/|blob:)/i.test(u || '') ? u : '';
  const tautanSah = u => /^https:\/\//i.test(u || '') ? u : '';
  const rp = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const ambil = (o, jalur) => jalur.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const terang = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
  const diAtas = h => terang(h) > .36 ? '#14121a' : '#ffffff';

  let sudahMulai = false, C = {}, keranjang = [], pilihan = null;

  /* ---------- Gambar baju bawaan, dipakai kalau produk belum punya foto ----------
     b badan, d bagian dalam kerah, k kerah atau bagian depan, j jahitan, g lipatan gelap, t lipatan terang, c titik sablon */
  let nomor = 0;
  const LIPAT = { g: 'M104 188C128 228 132 320 120 426M296 188C274 232 270 320 282 426M146 108C142 136 126 160 104 180M256 108C258 134 272 158 298 178', t: 'M164 130C180 210 174 320 166 426M236 140C240 226 236 330 226 426' };
  const POLA = {
    kaos: { b: 'M152 46C160 71 240 71 248 46C262 50 284 57 306 66C330 76 344 92 352 114L386 212C368 226 346 234 324 238L304 176C300 240 300 330 306 418C240 428 160 428 94 418C100 330 100 240 96 176L76 238C54 234 32 226 14 212L48 114C56 92 70 76 94 66C116 57 138 50 152 46Z', d: 'M152 46C172 39 228 39 248 46C240 71 160 71 152 46Z', k: 'M152 46C160 71 240 71 248 46L259 49.5C249 88 151 88 141 49.5Z', j: 'M94 66C85 104 88 144 96 176M306 66C315 104 312 144 304 176M17 203C36 217 57 225 79 229M383 203C364 217 343 225 321 229M95 408C160 418 240 418 305 408', g: LIPAT.g + 'M66 148C78 176 84 206 80 244M334 148C322 176 316 206 320 244', t: LIPAT.t, c: [200, 196] },
    panjang: { b: 'M152 46C160 71 240 71 248 46C262 50 284 57 306 66C332 76 346 96 352 122C366 184 378 270 388 386C374 394 358 397 342 396C336 320 322 240 304 186C300 246 300 332 306 418C240 428 160 428 94 418C100 332 100 246 96 186C78 240 64 320 58 396C42 397 26 394 12 386C22 270 34 184 48 122C54 96 68 76 94 66C116 57 138 50 152 46Z', d: 'M152 46C172 39 228 39 248 46C240 71 160 71 152 46Z', k: 'M152 46C160 71 240 71 248 46L259 49.5C249 88 151 88 141 49.5Z', j: 'M94 66C85 104 88 150 96 186M306 66C315 104 312 150 304 186M13 370C28 378 44 381 59 380M387 370C372 378 356 381 341 380M95 408C160 418 240 418 305 408', g: LIPAT.g + 'M70 170C72 240 58 320 48 396M330 170C328 240 342 320 352 396', t: LIPAT.t + 'M44 180C40 250 32 320 24 390M356 180C360 250 368 320 376 390', c: [200, 196] },
    hoodie: { b: 'M140 80C156 110 244 110 260 80C276 73 292 73 310 81C338 92 350 112 356 138C370 200 382 280 390 390C376 399 358 402 341 401C336 330 322 256 306 204C302 262 302 340 308 420C240 430 160 430 92 420C98 340 98 262 94 204C78 256 64 330 59 401C42 402 24 399 10 390C18 280 30 200 44 138C50 112 62 92 90 81C108 73 124 73 140 80Z', kap: 'M131 86C120 44 150 12 200 12C250 12 280 44 269 86C257 118 226 128 200 138C174 128 143 118 131 86Z', d: 'M149 80C144 50 166 33 200 33C234 33 256 50 251 80C241 102 218 111 200 119C182 111 159 102 149 80Z', k: '', j: 'M90 81C82 120 86 166 94 204M310 81C318 120 314 166 306 204M11 372C26 381 44 384 60 383M389 372C374 381 356 384 340 383M93 402C160 412 240 412 307 402M132 392L147 328C149 321 153 318 160 318H240C247 318 251 321 253 328L268 392M187 125C184 146 187 166 184 190M213 125C216 146 213 166 216 190', g: 'M104 210C128 246 132 330 120 428M296 210C274 246 270 330 282 428M62 140C74 210 58 310 48 402M338 140C326 210 342 310 352 402M140 112C146 140 128 176 104 206M260 112C254 140 272 176 296 206', t: LIPAT.t + 'M44 190C40 260 32 330 24 396M356 190C360 260 368 330 376 396', c: [200, 246] },
    topi: { b: 'M82 274C78 188 128 134 202 134C276 134 326 188 322 274C346 298 352 322 344 340C300 308 104 308 60 340C52 322 58 298 82 274Z', d: '', k: 'M82 274C120 254 284 254 322 274C346 298 352 322 344 340C300 308 104 308 60 340C52 322 58 298 82 274Z', j: 'M202 134V259M202 134C152 152 126 208 124 263M202 134C252 152 278 208 280 263M193 133H211M74 306C130 284 274 284 330 306', g: 'M96 190C92 220 92 250 94 280M308 190C312 220 312 250 310 280M150 300C190 292 230 292 260 300', t: 'M160 170C150 200 150 230 152 256M234 160C244 190 246 226 244 256', c: [202, 208] },
    tas: { b: 'M88 176H312C316 260 320 350 324 428C240 436 160 436 76 428C80 350 84 260 88 176Z', tali: 'M134 178C132 84 158 52 200 52C242 52 268 84 266 178H252C254 94 236 66 200 66C164 66 146 94 148 178Z', d: '', k: '', j: 'M88 190H312M134 178V216H148V178M252 178V216H266V178', g: 'M108 200C126 270 116 350 110 432M292 200C276 270 284 350 290 432M190 330C196 370 194 400 190 432', t: 'M160 200C168 280 162 350 158 432M240 210C236 280 242 350 246 432', c: [200, 306] }
  };
  function cetakan(jenis, x, y, w, teks) {
    const t = aman(String(teks || '').slice(0, 14)), f = `fill="${w}"`, s = `fill="none" stroke="${w}" stroke-linecap="round" stroke-linejoin="round"`, huruf = 'text-anchor="middle" font-family="var(--judul)" font-weight="500"';
    switch (jenis) {
      case 'cincin': return `<circle cx="${x}" cy="${y}" r="36" ${s} stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" ${f}/>`;
      case 'garis': return [0, 1, 2].map(i => `<rect x="${x - 44}" y="${y - 16 + i * 14}" width="88" height="3" ${f}/>`).join('');
      case 'petir': return `<path d="M${x + 11} ${y - 38}L${x - 24} ${y + 8}H${x - 1}L${x - 11} ${y + 40}L${x + 25} ${y - 10}H${x + 2}Z" ${f}/>`;
      case 'bola': return `<circle cx="${x}" cy="${y}" r="36" ${s} stroke-width="3"/><path d="M${x} ${y - 14}l13.5 10-5 16h-17l-5-16zM${x} ${y - 14}V${y - 36}M${x + 13.5} ${y - 4}l20.5-7M${x + 8.5} ${y + 12}l12.5 17M${x - 8.5} ${y + 12}l-12.5 17M${x - 13.5} ${y - 4}l-20.5-7" ${s} stroke-width="2.6"/>`;
      case 'matahari': return `<path d="M${x - 36} ${y + 8}a36 36 0 0 1 72 0z" ${f}/><path d="M${x - 36} ${y + 18}h72M${x - 24} ${y + 27}h48" ${s} stroke-width="3"/>`;
      case 'bunga': return `<g ${s} stroke-width="2.6">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${x}" cy="${y - 21}" rx="10.5" ry="18" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
      case 'nomor': return `<text class="muat" x="${x}" y="${y + 34}" font-size="104" ${huruf} ${f}>${t || '10'}</text>`;
      case 'saku': return `<rect x="${x + 34}" y="${y - 52}" width="30" height="7" rx="1" ${f}/>`;
      case 'tulisan': return `<text class="muat" x="${x}" y="${y}" font-size="25" letter-spacing="3" ${huruf} ${f}>${t}</text>`;
      default: return '';
    }
  }
  function baju(p) {
    const j = POLA[p.jenis] ? p.jenis : 'kaos', P = POLA[j], id = 'g' + (++nomor), w = warnaSah(p.warna, '#f2f2f2'), tinta = warnaSah(p.tinta, diAtas(w)), L = terang(w), gelap = L < .1;
    const hitam = n => `rgba(12,14,20,${n})`, putih = n => `rgba(255,255,255,${n})`;
    return `<svg class="baju" viewBox="0 0 400 450" role="img" aria-label="${aman(p.nama)}"><defs><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter><clipPath id="${id}c"><path d="${P.b}"/></clipPath><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#fff" stop-opacity="${gelap ? .1 : .22}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0c0e14" stop-opacity="${gelap ? .3 : .13}"/></linearGradient></defs>
${P.tali ? `<path d="${P.tali}" fill="${w}"/><path d="${P.tali}" fill="${hitam(gelap ? .3 : .1)}"/>` : ''}<path d="${P.b}" fill="${w}"/><g clip-path="url(#${id}c)"><rect width="400" height="450" fill="url(#${id}l)"/><g fill="none" stroke-linecap="round" filter="url(#${id}f)"><path d="${P.g}" stroke="${hitam(gelap ? .4 : L > .7 ? .12 : .18)}" stroke-width="17"/><path d="${P.t}" stroke="${putih(gelap ? .1 : L > .7 ? .5 : .16)}" stroke-width="20"/></g>
<path d="${P.b}" fill="none" stroke="${gelap ? putih(.16) : hitam(.16)}" stroke-width="2"/></g>
<g>${cetakan(p.cetak, P.c[0], P.c[1], tinta, p.tulisan)}</g>${P.kap ? `<path d="${P.kap}" fill="${w}"/><path d="${P.kap}" fill="url(#${id}l)"/><path d="${P.kap}" fill="none" stroke="${gelap ? putih(.16) : hitam(.14)}"/>` : ''}${P.d ? `<path d="${P.d}" fill="${w}"/><path d="${P.d}" fill="${hitam(gelap ? .5 : .26)}"/>` : ''}${P.k ? `<path d="${P.k}" fill="${gelap ? putih(.05) : hitam(.045)}"/>` : ''}<path d="${P.j}${P.k}" fill="none" stroke="${gelap ? putih(.2) : hitam(.2)}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  // Kecilkan tulisan sablon yang lebih lebar dari dada baju
  const rapikan = () => $$('text.muat').forEach(t => { try { const l = t.getBBox().width; if (l > 178) t.setAttribute('font-size', parseFloat(t.getAttribute('font-size')) * 178 / l); } catch (e) { /* belum tampil */ } });
  const rupa = p => { const f = gambarSah(p.foto); return f ? `<img class="foto" src="${aman(f)}" alt="${aman(p.nama)}" loading="lazy">` : baju(p); };

  /* ---------- Tema dan isi ---------- */
  function pasangTema() {
    const w = {}; for (const k in DASAR.warna) w[k] = warnaSah(C.warna[k], DASAR.warna[k]);
    const g = document.documentElement.style, h = [...(HURUF[C.huruf] || HURUF.etalase)], nm = s => `"${s.split(':')[0]}"`;
    for (const k in w) { g.setProperty('--' + k, w[k]); g.setProperty('--di-' + k, k === 'latar' ? w.teks : diAtas(w[k])); }
    g.setProperty('--judul', nm(h[0]) + ', system-ui, sans-serif'); g.setProperty('--isi', nm(h[1]) + ', system-ui, sans-serif');
    g.setProperty('--tebal', h[2] || 400); h.length = 2;
    const url = 'https://fonts.googleapis.com/css2?' + [...new Set(h)].map(x => 'family=' + x.replace(/ /g, '+')).join('&') + '&display=swap';
    let l = $('#huruf'); if (!l) { l = document.createElement('link'); l.id = 'huruf'; l.rel = 'stylesheet'; document.head.append(l); }
    if (l.getAttribute('href') !== url) { l.onload = () => Promise.all(h.map(x => document.fonts.load('400 40px ' + nm(x)).catch(() => 0))).then(() => dispatchEvent(new Event('huruf-siap'))); l.setAttribute('href', url); }
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.dataset.gerak = diam ? 'mati' : (['mati', 'halus', 'penuh'].includes(C.animasi) ? C.animasi : 'penuh');
    document.title = C.nama + (C.tagline ? ' | ' + C.tagline : '');
    let m = $('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = w.latar;
  }
  function pasangIsi() {
    $$('[data-isi]').forEach(e => { const v = ambil(C, e.dataset.isi); e.textContent = v || ''; e.hidden = !v; });
    $$('[data-logo]').forEach(e => { const l = gambarSah(C.logo); e.innerHTML = l ? `<img src="${aman(l)}" alt="${aman(C.nama)}">` : aman(C.nama); });
    $$('[data-jalan]').forEach(e => { const t = (C.pengumuman || []).filter(Boolean); e.hidden = !t.length; const s = t.map(x => `<span>${aman(x)}</span>`).join(''); e.innerHTML = `<div class="jalan"><div>${s.repeat(4)}</div><div aria-hidden="true">${s.repeat(4)}</div></div>`; });
    $$('[data-pesan]').forEach(e => { const t = (C.pengumuman || []).filter(Boolean).slice(0, 4); e.hidden = !t.length; e.innerHTML = t.map(x => `<span>${aman(x)}</span>`).join(''); });
    $$('[data-kontak]').forEach(e => {
      const wa = nomorWA(), b = [];
      if (wa) b.push(`<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>`);
      if (C.instagram) b.push(`<a href="https://instagram.com/${encodeURIComponent(C.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener">Instagram</a>`);
      if (C.tiktok) b.push(`<a href="https://tiktok.com/@${encodeURIComponent(C.tiktok.replace(/^@/, ''))}" target="_blank" rel="noopener">TikTok</a>`);
      if (tautanSah(C.marketplace)) b.push(`<a href="${aman(C.marketplace)}" target="_blank" rel="noopener">Marketplace</a>`);
      e.innerHTML = b.join('');
    });
    $$('[data-tahun]').forEach(e => { e.textContent = new Date().getFullYear(); });
  }
  const nomorWA = () => String(C.wa || '').replace(/\D/g, '').replace(/^0/, '62');

  function amati() {
    const penuh = document.documentElement.dataset.gerak !== 'mati' && !document.documentElement.classList.contains('ulang');
    const el = $$('[data-muncul]');
    if (!penuh) return el.forEach(e => e.classList.add('tampak'));
    const o = new IntersectionObserver(m => m.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); o.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    el.forEach(e => o.observe(e));
  }

  /* ---------- Rincian produk ---------- */
  function buka(i) {
    const p = C.produk[i]; if (!p) return;
    const uk = p.ukuran && p.ukuran.length ? p.ukuran : (p.jenis === 'topi' || p.jenis === 'tas' ? [] : C.ukuran);
    pilihan = { i, ukuran: uk.length === 1 ? uk[0] : '', jumlah: 1 };
    const d = $('#rincian');
    d.innerHTML = `<button class="tutup" data-tutup aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="r-gambar">${rupa(p)}</div><div class="r-isi">
<h2>${aman(p.nama)}</h2><p class="r-harga">${rp(p.harga)}${p.coret > p.harga ? ` <s>${rp(p.coret)}</s>` : ''}</p>${p.ket ? `<p class="r-ket">${aman(p.ket)}</p>` : ''}
${uk.length ? `<fieldset><legend>Ukuran</legend><div class="ukuran">${uk.map(u => `<button type="button" data-ukuran="${aman(u)}" aria-pressed="${pilihan.ukuran === u}">${aman(u)}</button>`).join('')}</div></fieldset>` : ''}
<div class="r-aksi"><div class="jumlah"><button type="button" data-kurang aria-label="Kurangi">&minus;</button><output>1</output><button type="button" data-tambah aria-label="Tambah">+</button></div>
<button type="button" class="utama" data-masuk ${p.habis ? 'disabled' : ''}>${p.habis ? 'Stok habis' : 'Masukkan keranjang'}</button></div><p class="r-pesan" role="status"></p></div>`;
    d.dataset.perlu = uk.length ? '1' : ''; d.showModal(); rapikan();
  }
  function klikRincian(e) {
    const d = $('#rincian'), b = e.target.closest('button'); if (e.target === d || (b && 'tutup' in b.dataset)) return d.close(); if (!b || !pilihan) return;
    if (b.dataset.ukuran) { pilihan.ukuran = b.dataset.ukuran; $$('[data-ukuran]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.r-pesan', d).textContent = ''; }
    if ('kurang' in b.dataset || 'tambah' in b.dataset) { pilihan.jumlah = Math.min(99, Math.max(1, pilihan.jumlah + ('tambah' in b.dataset ? 1 : -1))); $('output', d).textContent = pilihan.jumlah; }
    if ('masuk' in b.dataset) {
      if (d.dataset.perlu && !pilihan.ukuran) { $('.r-pesan', d).textContent = 'Pilih ukuran dulu.'; return; }
      const nama = C.produk[pilihan.i].nama, ada = keranjang.find(k => k.nama === nama && k.ukuran === pilihan.ukuran);
      if (ada) ada.jumlah = Math.min(99, ada.jumlah + pilihan.jumlah); else keranjang.push({ nama, ukuran: pilihan.ukuran, jumlah: pilihan.jumlah });
      simpan(); d.close(); document.dispatchEvent(new CustomEvent('masuk-keranjang')); bukaKeranjang();
    }
  }

  /* ---------- Keranjang ---------- */
  const kunci = () => 'keranjang:' + location.pathname.replace(/index\.html$/, '');
  function muat() { try { keranjang = JSON.parse(localStorage.getItem(kunci())) || []; } catch (e) { keranjang = []; } }
  function simpan() { try { localStorage.setItem(kunci(), JSON.stringify(keranjang)); } catch (e) { /* mode privat */ } hitung(); }
  const barisSah = () => keranjang.map(k => ({ ...k, p: C.produk.find(p => p.nama === k.nama) })).filter(k => k.p && !k.p.habis);
  function hitung() { const n = barisSah().reduce((a, k) => a + k.jumlah, 0); $$('[data-jumlah]').forEach(e => { e.textContent = n; e.classList.toggle('ada', n > 0); }); }
  function bukaKeranjang() { gambarKeranjang(); const d = $('#keranjang'); if (!d.open) d.showModal(); rapikan(); }
  function gambarKeranjang() {
    const b = barisSah(), total = b.reduce((a, k) => a + k.p.harga * k.jumlah, 0);
    $('#keranjang .k-isi').innerHTML = b.length ? b.map(k => `<div class="k-baris"><div class="k-gambar">${rupa(k.p)}</div><div><strong>${aman(k.nama)}</strong><span>${k.ukuran ? 'Ukuran ' + aman(k.ukuran) + ', ' : ''}${rp(k.p.harga)}</span><div class="jumlah"><button type="button" data-ubah="-1" data-n="${aman(k.nama)}" data-u="${aman(k.ukuran)}" aria-label="Kurangi">&minus;</button><output>${k.jumlah}</output><button type="button" data-ubah="1" data-n="${aman(k.nama)}" data-u="${aman(k.ukuran)}" aria-label="Tambah">+</button></div></div></div>`).join('') : '<p class="k-kosong">Keranjang masih kosong. Pilih baju dulu, lalu pesan dari sini.</p>';
    $('#keranjang .k-total b').textContent = rp(total); $('#keranjang form').hidden = !b.length;
  }
  function pesan(e) {
    e.preventDefault(); const f = new FormData(e.target), b = barisSah(), wa = nomorWA(), info = $('#keranjang .k-pesan');
    if (!wa) { info.textContent = 'Nomor WhatsApp toko belum diisi.'; return; }
    const total = b.reduce((a, k) => a + k.p.harga * k.jumlah, 0);
    const t = [`Halo ${C.nama}, saya mau pesan:`, '', ...b.map(k => `- ${k.nama}${k.ukuran ? ' (' + k.ukuran + ')' : ''} x${k.jumlah} = ${rp(k.p.harga * k.jumlah)}`), '', `Total: ${rp(total)} (belum ongkir)`, '', `Nama: ${f.get('nama')}`, `Alamat: ${f.get('alamat')}`];
    if (f.get('catatan')) t.push(`Catatan: ${f.get('catatan')}`);
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(t.join('\n'))}`, '_blank', 'noopener');
  }
  function kerangka() {
    if ($('#rincian')) return;
    document.body.insertAdjacentHTML('beforeend', `<dialog id="rincian" aria-label="Rincian produk"></dialog><dialog id="keranjang" aria-label="Keranjang"><header><h2>Keranjang</h2><button class="tutup" data-tutup aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header><div class="k-isi"></div><form><p class="k-total">Total <b></b></p><label>Nama penerima<input name="nama" required autocomplete="name"></label><label>Alamat lengkap<textarea name="alamat" rows="2" required autocomplete="street-address"></textarea></label><label>Catatan (boleh kosong)<input name="catatan"></label><button class="utama">Pesan lewat WhatsApp</button><p class="k-pesan" role="status"></p></form></dialog>`);
    $('#rincian').addEventListener('click', klikRincian);
    $('#keranjang').addEventListener('click', e => {
      if (e.target.id === 'keranjang' || e.target.closest('[data-tutup]')) return $('#keranjang').close();
      const b = e.target.closest('[data-ubah]'); if (!b) return;
      const k = keranjang.find(x => x.nama === b.dataset.n && x.ukuran === b.dataset.u); if (!k) return;
      k.jumlah += Number(b.dataset.ubah); if (k.jumlah < 1) keranjang.splice(keranjang.indexOf(k), 1); simpan(); gambarKeranjang();
    });
    $('#keranjang form').addEventListener('submit', pesan);
    document.addEventListener('click', e => { const p = e.target.closest('[data-produk]'); if (p) { e.preventDefault(); buka(Number(p.dataset.produk)); } if (e.target.closest('[data-buka-keranjang]')) bukaKeranjang(); });
  }

  function mulai(isi) {
    // Di editor isi dipasang berulang kali, jadi animasi masuk cukup sekali
    document.documentElement.classList.toggle('ulang', sudahMulai); sudahMulai = true;
    C = { ...DASAR, ...isi, warna: { ...DASAR.warna, ...(isi.warna || {}) }, hero: { ...DASAR.hero, ...(isi.hero || {}) }, tentang: { ...DASAR.tentang, ...(isi.tentang || {}) } };
    C.produk = (C.produk || []).map(p => ({ ...p, harga: Number(p.harga) || 0, coret: Number(p.coret) || 0 }));
    pasangTema(); pasangIsi(); kerangka(); muat(); hitung();
    if (window.Desain) window.Desain(C, { $, $$, aman, rp, rupa, baju, gerak: document.documentElement.dataset.gerak });
    amati(); rapikan(); document.documentElement.classList.add('siap');
  }
  // Pratinjau di editor Wfactory: terima isi baru tanpa memuat ulang halaman
  addEventListener('message', e => { if (e.source === parent && parent !== window && e.data && e.data.tipe === 'wf-isi') { const y = scrollY; mulai(e.data.isi); scrollTo(0, y); } });
  addEventListener('huruf-siap', rapikan);
  document.addEventListener('DOMContentLoaded', () => { mulai(window.TOKO || {}); if (parent !== window) parent.postMessage({ tipe: 'wf-siap' }, '*'); });
})();
