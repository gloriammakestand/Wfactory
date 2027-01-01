/* Inti toko: tema, katalog, dan pemesanan bertahap dari keranjang, data penerima, ringkasan, sampai pembayaran.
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
    mesin: ['Chivo Mono:wght@300;400', 'Chivo:wght@400;500;600', 300],
    kapas: ['Albert Sans:wght@300;400;500;600', 'Albert Sans:wght@300;400;500;600', 300],
    blok: ['Familjen Grotesk:wght@400;500;600', 'Familjen Grotesk:wght@400;500;600', 500],
    sisi: ['Gilda Display', 'Mulish:wght@400;500;600'],
    katalog: ['Hanken Grotesk:wght@400;500;600', 'Hanken Grotesk:wght@400;500;600', 500],
    bingkai: ['Libre Caslon Display', 'Karla:wght@400;500;600'],
    lari: ['Saira Semi Condensed:wght@400;500;600', 'Saira:wght@400;500;600', 500],
    pahat: ['Afacad:wght@400;500;600', 'Afacad:wght@400;500;600', 400],
    senja: ['Forum', 'Figtree:wght@400;500;600'],
    serat: ['Red Hat Display:wght@400;500;600', 'Red Hat Text:wght@400;500;600', 500],
    gulung: ['Antic Didone', 'Nunito Sans:wght@400;500;600'],
    kerah: ['Schibsted Grotesk:wght@400;500;600', 'Schibsted Grotesk:wght@400;500;600', 400],
    lengkung: ['Bellefair', 'Mulish:wght@400;500;600'],
    motif: ['Marcellus', 'Karla:wght@400;500;600'],
    mungil: ['Quicksand:wght@400;500;600', 'Quicksand:wght@400;500;600', 500],
    dahan: ['Buda:wght@300', 'Mulish:wght@400;500;600', 300],
    majalah: ['Rufina:wght@400;700', 'Hanken Grotesk:wght@400;500;600'],
    hampar: ['Epilogue:wght@300;400;500;600', 'Epilogue:wght@300;400;500;600', 400],
    lipat: ['Oranienbaum', 'Commissioner:wght@400;500;600'],
    jatuh: ['Bricolage Grotesque:wght@300;400;500;600', 'Bricolage Grotesque:wght@300;400;500;600', 500],
    lensa: ['Outfit:wght@300;400;500;600', 'Outfit:wght@300;400;500;600', 300],
    aksara: ['Anybody:wdth,wght@50..150,200..800', 'Onest:wght@400;500;600', 500],
    mosaik: ['Sora:wght@300;400;500;600', 'Sora:wght@300;400;500;600', 300],
    lorong: ['Host Grotesk:wght@300;400;500;600', 'Host Grotesk:wght@300;400;500;600', 300],
    cair: ['Shippori Mincho:wght@400;500', 'Zen Kaku Gothic New:wght@400;500;700', 400],
    kibar: ['Cormorant:wght@300;400;500', 'DM Sans:wght@400;500;600', 400],
    warna: ['Big Shoulders Display:wght@500;600;700', 'Onest:wght@400;500;600', 700],
    putar: ['Unbounded:wght@300;400;500', 'Onest:wght@400;500;600', 300],
    kubus: ['Syne:wght@400;500;600', 'Manrope:wght@400;500;600', 500],
    dinding: ['Plus Jakarta Sans:wght@300;400;500;600', 'Plus Jakarta Sans:wght@300;400;500;600', 400],
    kipas: ['Fraunces:opsz,wght@9..144,300..500', 'Work Sans:wght@400;500;600', 300],
    titik: ['Darker Grotesque:wght@400;500;600', 'Public Sans:wght@400;500;600', 600],
    jejak: ['Instrument Serif', 'Instrument Sans:wght@400;500;600'],
    pilin: ['Gruppo', 'Questrial'],
    buku: ['Newsreader:opsz,wght@6..72,300..500', 'Libre Franklin:wght@400;500;600', 300],
    benang: ['Young Serif', 'Rethink Sans:wght@400;500;600'],
    resleting: ['Barlow Condensed:wght@400;500;600', 'Barlow:wght@400;500;600', 500],
    sablon: ['Dela Gothic One', 'Golos Text:wght@400;500;600'],
    kaca: ['Geist:wght@300;400;500;600', 'Geist:wght@300;400;500;600', 300],
    roda: ['Gloock', 'Wix Madefor Text:wght@400;500;600'],
    susun: ['Lexend:wght@300;400;500;600', 'Lexend:wght@300;400;500;600', 300],
    papan: ['IBM Plex Mono:wght@400;500', 'IBM Plex Sans:wght@400;500;600', 400],
    kolase: ['Bagel Fat One', 'Gabarito:wght@400;500;600'],
    selam: ['Gowun Batang:wght@400;700', 'Gowun Dodum'],
    sehari: ['Spectral:wght@300;400', 'Karla:wght@400;500;600', 300],
    tenun: ['Aboreto', 'Mukta:wght@400;500;600'],
    tirai: ['Inter Tight:wght@400;500;600', 'Inter Tight:wght@400;500;600', 500],
    cermin: ['El Messiri:wght@400;500;600', 'Hind:wght@400;500;600'],
    arus: ['Oswald:wght@500;700', 'Archivo:wdth,wght@100..125,400..700', 700],
    kuas: ['Yeseva One', 'Figtree:wght@400;500;600'],
    klise: ['Antonio:wght@400;500;600', 'Instrument Sans:wght@400;500;600', 500]
  };
  const DASAR = {
    nama: 'Nama Toko', tagline: '', logo: '', huruf: 'etalase', animasi: 'penuh',
    warna: { latar: '#ffffff', teks: '#111111', aksen: '#c0262d', kedua: '#dddddd' },
    hero: { judul: '', teks: '', tombol: 'Lihat koleksi', foto: '' }, pengumuman: [], tentang: { judul: '', teks: '', foto: '' }, banner: { judul: '', teks: '', tombol: '', foto: '' },
    ukuran: ['S', 'M', 'L', 'XL'], produk: [], wa: '', instagram: '', tiktok: '', marketplace: '', alamat: '', jam: '', rilis: '',
    bayar: { qris: '', atasNama: '', rekening: [], ongkir: 0, midtrans: false, otomatis: false, asal: null }
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const aman = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const warnaSah = (w, cadangan) => /^#[0-9a-f]{6}$/i.test(w || '') ? w : cadangan;
  const gambarSah = u => /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,|(\/demo\/\w+\/)?foto\/|blob:)/i.test(u || '') ? u : '';
  const tautanSah = u => /^https:\/\//i.test(u || '') ? u : '';
  const rp = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const ambil = (o, jalur) => jalur.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const terang = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
  const diAtas = h => terang(h) > .36 ? '#14121a' : '#ffffff';

  let sudahMulai = false, C = {}, keranjang = [], pilihan = null;

  /* ---------- Gambar baju bawaan, dipakai kalau produk belum punya foto ----------
     b badan, d bagian dalam kerah, k kerah atau bagian depan, j jahitan, g lipatan gelap, t lipatan terang, c titik sablon */
  const GAMBAR = { cari: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', tas: '<path d="M5 8h14l1 13H4zM8.5 8a3.5 3.5 0 0 1 7 0"/>', panah: '<path d="M4 12h16M14 6l6 6-6 6"/>', menu: '<path d="M3 8h18M3 16h18"/>', tutup: '<path d="M5 5l14 14M19 5L5 19"/>', wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8.3 18.9zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.700-2.200-1.100-.9.9c-1.200-.5-2-1.300-2.500-2.500l.9-.9-1.100-2.200z"/>' };
  const ikon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${GAMBAR[n]}</svg>`;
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
  // Judul yang panjang mengecil sendiri supaya tetap muat di layar pembuka
  const susut = (t, n = 30) => Math.max(.5, Math.min(1, n / Math.max(1, String(t || '').length))).toFixed(2);
  const rupa = p => { const f = gambarSah(p.foto); return f ? `<img class="foto" src="${aman(f)}" alt="${aman(p.nama)}" loading="lazy">` : baju(p); };

  /* ---------- Tema dan isi ---------- */
  function pasangTema() {
    const w = {}; for (const k in DASAR.warna) w[k] = warnaSah(C.warna[k], DASAR.warna[k]);
    const g = document.documentElement.style, h = [...(HURUF[C.huruf] || HURUF.etalase)], nm = s => `"${s.split(':')[0]}"`;
    for (const k in w) { g.setProperty('--' + k, w[k]); g.setProperty('--di-' + k, k === 'latar' ? w.teks : diAtas(w[k])); }
    g.setProperty('--judul', nm(h[0]) + ', system-ui, sans-serif'); g.setProperty('--isi', nm(h[1]) + ', system-ui, sans-serif');
    g.setProperty('--tebal', h[2] || 400); g.setProperty('--muat', susut((C.hero || {}).judul)); h.length = 2;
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
    $$('[data-kabar]').forEach(e => { const t = (C.pengumuman || []).filter(Boolean); e.hidden = !t.length; e.innerHTML = t.map((x, i) => `<span${i ? '' : ' class="aktif"'}>${aman(x)}</span>`).join(''); });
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

  /* ---------- Bagian siap pakai: foto besar, kategori, rak produk, dan pencarian ----------
     Desain cukup menaruh atributnya di index.html. Kategori kosong diisi dari jenis barangnya. */
  const JENIS = { kaos: 'Kaos', panjang: 'Lengan panjang', hoodie: 'Hoodie', topi: 'Topi', tas: 'Tas' };
  const kategori = p => String(p.kategori || JENIS[p.jenis] || '').trim(), semuaKategori = () => [...new Set(C.produk.map(kategori).filter(Boolean))];
  let saring = '', urut = '', banyak = 1;
  function kartu(p, i, n = 0) {
    const dua = gambarSah((p.galeri || [])[0]), hemat = p.coret > p.harga ? Math.round((1 - p.harga / p.coret) * 100) : 0, label = p.habis ? 'Habis' : p.label || (hemat ? `Hemat ${hemat}%` : '');
    return `<button class="kartu${p.habis ? ' habis' : ''}" data-produk="${i}" data-muncul style="--t:${n % 4}"><span class="g">${rupa(p)}${dua && gambarSah(p.foto) ? `<img class="foto dua" src="${aman(dua)}" alt="" loading="lazy">` : ''}${label ? `<span class="label">${aman(label)}</span>` : ''}</span><span class="n">${aman(p.nama)}</span><span class="h">${rp(p.harga)}${hemat ? ` <s>${rp(p.coret)}</s>` : ''}</span></button>`;
  }
  function pasangRak() {
    const semua = C.produk.map((p, i) => ({ p, i })), K = semuaKategori(); if (saring && !K.includes(saring)) saring = '';
    $$('[data-foto]').forEach(e => { const f = gambarSah(ambil(C, e.dataset.foto)), p = C.produk[Number(e.dataset.cadangan) || 0]; e.classList.toggle('bergambar', !!(f || (p && gambarSah(p.foto)))); const awal = !!e.closest('main > :first-child'), g = f ? `<img class="foto" src="${aman(f)}" alt="" loading="lazy">` : p ? rupa(p) : ''; e.innerHTML = awal ? g.replace(' loading="lazy"', e.dataset.foto === 'hero.foto' ? ' fetchpriority="high"' : '') : g; });
    $$('[data-banner]').forEach(e => { e.hidden = !(C.banner.judul || C.banner.foto); });
    $$('[data-menu]').forEach(e => { e.innerHTML = K.slice(0, Number(e.dataset.maks) || 5).map(k => `<a href="#koleksi" data-saring="${aman(k)}">${aman(k)}</a>`).join(''); });
    // Tiap kategori diwakili foto produk pertamanya
    $$('[data-ubin]').forEach(e => { const l = K.slice(0, Number(e.dataset.ubin) || 3); e.style.setProperty('--n', l.length); e.hidden = l.length < 2; e.innerHTML = l.map((k, n) => { const p = C.produk.find(x => kategori(x) === k && gambarSah(x.foto)) || C.produk.find(x => kategori(x) === k); return `<a class="ubin" href="#koleksi" data-saring="${aman(k)}" data-muncul style="--t:${n}"><span class="g">${rupa(p)}</span><span class="n">${aman(k)}</span></a>`; }).join(''); });
    $$('[data-rak]').forEach(e => { if (e.dataset.rak !== 'semua') e.innerHTML = semua.slice(Number(e.dataset.mulai) || 0, (Number(e.dataset.mulai) || 0) + (Number(e.dataset.rak) || 8)).map((x, n) => kartu(x.p, x.i, n)).join(''); });
    $$('[data-saringan]').forEach(e => { e.hidden = K.length < 2; e.innerHTML = ['', ...K].map(k => `<button type="button" data-saring="${aman(k)}" aria-pressed="${k === saring}">${aman(k || 'Semua')}${'hitung' in e.dataset ? ` <i>${k ? semua.filter(x => kategori(x.p) === k).length : semua.length}</i>` : ''}</button>`).join(''); });
    $$('[data-panah]').forEach(e => { e.innerHTML = `<button type="button" data-geser="-1" aria-label="Sebelumnya">${ikon('panah')}</button><button type="button" data-geser="1" aria-label="Berikutnya">${ikon('panah')}</button>`; });
    rakSemua();
  }
  function rakSemua() {
    const l = C.produk.map((p, i) => ({ p, i })).filter(x => !saring || kategori(x.p) === saring); if (urut) l.sort((a, b) => urut === 'murah' ? a.p.harga - b.p.harga : b.p.harga - a.p.harga);
    $$('[data-rak=semua]').forEach(e => {
      const m = (Number(e.dataset.maks) || 12) * banyak; e.innerHTML = l.slice(0, m).map((x, n) => kartu(x.p, x.i, n)).join('');
      let t = e.nextElementSibling; if (!t || !t.matches('.lagi')) { t = document.createElement('p'); t.className = 'lagi'; t.innerHTML = '<button type="button" class="taut" data-lagi>Tampilkan lebih banyak</button>'; e.after(t); } t.hidden = l.length <= m;
    });
    $$('[data-saringan] [data-saring]').forEach(b => b.setAttribute('aria-pressed', b.dataset.saring === saring)); $$('[data-hasil]').forEach(e => { e.textContent = l.length + ' barang'; }); rapikan();
  }
  function gantiSaring(k) { saring = k; banyak = 1; rakSemua(); amati(); }
  function gambarCari(q) {
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean), l = kata.length ? C.produk.map((p, i) => ({ p, i })).filter(x => { const t = [x.p.nama, kategori(x.p), x.p.ket, x.p.label].join(' ').toLowerCase(); return kata.every(k => t.includes(k)); }).slice(0, 12) : [];
    $('#cari .k-isi').innerHTML = l.length ? l.map(x => `<button class="k-baris" type="button" data-produk="${x.i}"><span class="k-gambar">${rupa(x.p)}</span><span><strong>${aman(x.p.nama)}</strong><span>${x.p.habis ? 'Habis' : rp(x.p.harga)}</span></span></button>`).join('') : kata.length ? '<p class="k-kosong">Tidak ada barang dengan kata itu. Coba kata lain.</p>' : semuaKategori().map(k => `<a class="c-kategori" href="#koleksi" data-saring="${aman(k)}">${aman(k)}</a>`).join(''); rapikan();
  }

  function amati() {
    const penuh = document.documentElement.dataset.gerak !== 'mati' && !document.documentElement.classList.contains('ulang');
    const el = $$('[data-muncul]:not(.tampak)');
    if (!penuh) return el.forEach(e => e.classList.add('tampak'));
    const o = new IntersectionObserver(m => m.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); o.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    el.forEach(e => o.observe(e));
  }

  /* ---------- Rincian produk ----------
     Satu foto tampil biasa. Dua foto ke atas jadi galeri: digeser dengan jari, dengan panah, atau lewat foto kecilnya. */
  const galeri = (p, foto) => foto.length < 2 ? `<div class="r-gambar">${rupa(p)}</div>` : `<div class="r-gambar r-banyak"><div class="r-geser" tabindex="0" role="group" aria-label="Foto ${aman(p.nama)}">${foto.map((f, n) => `<img class="foto" src="${aman(f)}" alt="${aman(p.nama)}, foto ${n + 1} dari ${foto.length}">`).join('')}</div>
<span class="r-hitung" aria-hidden="true">1/${foto.length}</span><div class="r-panah"><button type="button" data-langkah="-1" aria-label="Foto sebelumnya">${ikon('panah')}</button><button type="button" data-langkah="1" aria-label="Foto berikutnya">${ikon('panah')}</button></div>
<div class="r-foto">${foto.map((f, n) => `<button type="button" data-gambar="${n}" aria-label="Foto ${n + 1}" aria-pressed="${!n}"><img src="${aman(f)}" alt=""></button>`).join('')}</div></div>`;
  const keFoto = n => { const r = $('#rincian .r-geser'), b = r.children.length; r.scrollTo({ left: (n + b) % b * r.clientWidth, behavior: document.documentElement.dataset.gerak === 'mati' ? 'auto' : 'smooth' }); };
  function tandaiFoto(n) {
    const d = $('#rincian'), b = $$('[data-gambar]', d); if (!b[n] || b[n].getAttribute('aria-pressed') === 'true') return;
    b.forEach((x, i) => x.setAttribute('aria-pressed', i === n)); $('.r-hitung', d).textContent = `${n + 1}/${b.length}`;
  }
  function buka(i) {
    const p = C.produk[i]; if (!p) return;
    const uk = Array.isArray(p.ukuran) ? p.ukuran : (p.jenis === 'topi' || p.jenis === 'tas' ? [] : C.ukuran), foto = [p.foto, ...(p.galeri || [])].map(gambarSah).filter(Boolean);
    pilihan = { i, ukuran: uk.length === 1 ? uk[0] : '', jumlah: 1 };
    const d = $('#rincian');
    d.innerHTML = `<button class="tutup" data-tutup aria-label="Tutup">${ikon('tutup')}</button>${galeri(p, foto)}<div class="r-isi">
<h2>${aman(p.nama)}</h2><p class="r-harga">${rp(p.harga)}${p.coret > p.harga ? ` <s>${rp(p.coret)}</s>` : ''}</p>${p.ket ? `<p class="r-ket">${aman(p.ket)}</p>` : ''}
${uk.length ? `<fieldset><legend>Ukuran</legend><div class="ukuran">${uk.map(u => `<button type="button" data-ukuran="${aman(u)}" aria-pressed="${pilihan.ukuran === u}">${aman(u)}</button>`).join('')}</div></fieldset>` : ''}
<div class="r-aksi"><div class="jumlah"><button type="button" data-kurang aria-label="Kurangi">&minus;</button><output>1</output><button type="button" data-tambah aria-label="Tambah">+</button></div>
<button type="button" class="utama" data-masuk ${p.habis ? 'disabled' : ''}>${p.habis ? 'Stok habis' : 'Masukkan keranjang'}</button></div><p class="r-pesan" role="status"></p></div>`;
    d.dataset.perlu = uk.length ? '1' : ''; d.showModal(); rapikan();
  }
  function klikRincian(e) {
    const d = $('#rincian'), b = e.target.closest('button'); if (e.target === d || (b && 'tutup' in b.dataset)) return d.close(); if (!b || !pilihan) return;
    if (b.dataset.gambar) keFoto(Number(b.dataset.gambar));
    if (b.dataset.langkah) keFoto($$('[data-gambar]', d).findIndex(x => x.getAttribute('aria-pressed') === 'true') + Number(b.dataset.langkah));
    if (b.dataset.ukuran) { pilihan.ukuran = b.dataset.ukuran; $$('[data-ukuran]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.r-pesan', d).textContent = ''; }
    if ('kurang' in b.dataset || 'tambah' in b.dataset) { pilihan.jumlah = Math.min(99, Math.max(1, pilihan.jumlah + ('tambah' in b.dataset ? 1 : -1))); $('output', d).textContent = pilihan.jumlah; }
    if ('masuk' in b.dataset) {
      if (d.dataset.perlu && !pilihan.ukuran) { $('.r-pesan', d).textContent = 'Pilih ukuran dulu.'; return; }
      const nama = C.produk[pilihan.i].nama, ada = keranjang.find(k => k.nama === nama && k.ukuran === pilihan.ukuran);
      if (ada) ada.jumlah = Math.min(99, ada.jumlah + pilihan.jumlah); else keranjang.push({ nama, ukuran: pilihan.ukuran, jumlah: pilihan.jumlah });
      simpan(); d.close(); document.dispatchEvent(new CustomEvent('masuk-keranjang')); bukaKeranjang();
    }
  }

  /* ---------- Daerah dan ongkir otomatis ----------
     Ongkir dihitung server toko menurut kecamatan pembeli dan berat barang. Daftar daerah ada di wilayah.json, baru diunduh saat dibutuhkan. */
  let wilayah = null; const muatWilayah = () => wilayah || (wilayah = fetch(window.WILAYAH || 'wilayah.json').then(r => { if (!r.ok) throw new Error('daerah'); return r.json(); }).catch(e => { wilayah = null; throw e; }));
  const DAERAH = [['prov', 'Provinsi'], ['kota', 'Kota atau kabupaten'], ['kec', 'Kecamatan']], kolomDaerah = () => DAERAH.map(d => `<label>${d[1]}<select name="${d[0]}" required disabled><option value="">Pilih</option></select></label>`).join('');
  // ganti dipanggil dengan { kode, nama, pilih } begitu kecamatan dipilih, atau null selama belum lengkap. awal berisi kode pilihan sebelumnya
  async function pasangDaerah(kotak, ganti, awal) {
    const [P, K, D] = $$('select', kotak), isi = (s, l) => { s.innerHTML = '<option value="">Pilih</option>' + (l || []).map(x => `<option value="${aman(x[0])}">${aman(x[1])}</option>`).join(''); s.disabled = !l; }, nm = s => s.options[s.selectedIndex].text;
    if (P.options.length > 1) return; const W = await muatWilayah(); if (P.options.length > 1) return; isi(P, W.provinces['']);
    const pilih = t => {
      if (t === P) { isi(K, W.regencies[P.value]); isi(D); } if (t === K) isi(D, W.districts[K.value]); if (![P, K, D].includes(t)) return;
      ganti(D.value ? { kode: D.value.replace(/\D/g, ''), nama: `Kec. ${nm(D)}, ${nm(K)}, ${nm(P)}`, pilih: [P.value, K.value, D.value] } : null);
    };
    kotak.addEventListener('change', e => pilih(e.target)); if (awal) [P, K, D].forEach((x, n) => { x.value = awal[n] || ''; if (x.value) pilih(x); });
  }
  let kirim = { ke: null, daftar: [], layanan: '', kunci: '', info: '' }, jamTarif = 0;
  const otomatis = () => !!(C.bayar.otomatis && C.bayar.asal && C.bayar.asal.kode), layananKini = () => kirim.daftar.find(x => x.id === kirim.layanan), ongkirKini = () => otomatis() ? (layananKini() || {}).harga || 0 : C.bayar.ongkir;
  const barangKirim = () => barisSah().map(k => ({ nama: k.nama, ukuran: k.ukuran, jumlah: k.jumlah }));
  function mintaTarif(paksa) {
    const barang = barangKirim(), kunci = otomatis() && kirim.ke && barang.length ? kirim.ke.kode + JSON.stringify(barang) : ''; if (kunci === kirim.kunci && !paksa) return;
    kirim.kunci = kunci; kirim.daftar = []; clearTimeout(jamTarif); if (!kunci) { kirim.info = ''; return gambarLayanan(); } kirim.info = 'Menghitung ongkir.'; gambarLayanan();
    jamTarif = setTimeout(async () => {
      let l = [], info = ''; try { const d = await kirimServer('tarif', JSON.stringify({ tujuan: kirim.ke.kode, barang })); if (!d) throw new Error('Cek ongkir hanya jalan di toko yang sudah terbit.'); l = d.layanan; }
      catch (x) { info = x instanceof TypeError ? 'Tidak ada koneksi. Periksa internetmu lalu coba lagi.' : x.message; }
      if (kunci !== kirim.kunci) return; kirim.daftar = l; kirim.info = info; if (!layananKini()) kirim.layanan = l.length ? l[0].id : ''; gambarLayanan();
    }, 350);
  }
  function gambarLayanan() {
    const e = $('#keranjang .k-layanan'), l = kirim.daftar; e.hidden = !otomatis() || (!l.length && !kirim.info);
    e.innerHTML = l.length ? `<legend>Pengiriman</legend>${l.map(x => `<label><input type="radio" name="layanan" value="${aman(x.id)}"${x.id === kirim.layanan ? ' checked' : ''}><span>${aman(x.nama)}${x.lama ? `<small>${aman(x.lama)} hari</small>` : ''}</span><b>${rp(x.harga)}</b></label>`).join('')}` : `<p>${aman(kirim.info)}</p>${/^Menghitung/.test(kirim.info) ? '' : `<button type="button" class="taut" data-ulang-tarif>Hitung lagi</button>${nomorWA() ? '<button type="button" class="taut" data-wa-saja>Pesan lewat WhatsApp saja</button>' : ''}`}`;
  }

  /* ---------- Keranjang dan data penerima ----------
     Satu lembar, langkah demi langkah: isi keranjang, data penerima, ringkasan dengan harga akhirnya, lalu pembayaran. */
  const kunci = () => 'keranjang:' + location.pathname.replace(/index\.html$/, '');
  function muat() { const baca = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }; keranjang = baca(kunci()) || []; if (!pesananku) pesananku = baca(kunciPesanan()); if (!penerima) penerima = baca(kunciPenerima()); }
  function simpan() { try { localStorage.setItem(kunci(), JSON.stringify(keranjang)); } catch (e) { /* mode privat */ } hitung(); }
  const barisSah = () => keranjang.map(k => ({ ...k, p: C.produk.find(p => p.nama === k.nama) })).filter(k => k.p && !k.p.habis);
  function hitung() { const n = barisSah().reduce((a, k) => a + k.jumlah, 0); $$('[data-jumlah]').forEach(e => { e.textContent = n; e.classList.toggle('ada', n > 0); }); }
  const jumlahkan = b => b.reduce((a, k) => a + k.p.harga * k.jumlah, 0);
  let langkah = 'isi', penerima = null, caraku = '', macet = false, lewatWA = false; const kunciPenerima = () => kunci().replace('keranjang', 'penerima');
  const JUDUL = { isi: 'Keranjang', alamat: 'Data pengiriman', ringkas: 'Ringkasan', bayar: 'Pembayaran' };
  function menuju(l) {
    const d = $('#keranjang'), n = barisSah().length; if (l === 'bayar' ? !pesananku : l !== 'isi' && !n) l = 'isi'; if (l === 'ringkas' && (!penerima || (otomatis() && !layananKini()))) l = 'alamat';
    const pindah = l !== langkah; langkah = l; $('h2', d).textContent = JUDUL[l]; $('.k-balik', d).hidden = l !== 'alamat' && l !== 'ringkas'; $('.k-langkah', d).hidden = l === 'bayar' || !n;
    $$('.k-langkah li', d).forEach((e, i) => { if (['isi', 'alamat', 'ringkas'][i] === l) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    for (const x of [['isi', '.k-isi'], ['alamat', 'form'], ['ringkas', '.k-ringkas'], ['bayar', '.k-bayar']]) $(x[1], d).hidden = x[0] !== l;
    ({ isi: gambarKeranjang, alamat: gambarAlamat, ringkas: gambarRingkas, bayar: gambarBayar })[l](); if (pindah && d.open) { d.scrollTop = 0; $('h2', d).focus({ preventScroll: true }); } rapikan();
  }
  const mundur = () => { const l = { alamat: 'isi', ringkas: 'alamat' }[langkah]; if (l) menuju(l); return !!l; };
  function bukaKeranjang() { menuju(pesananku && !barisSah().length ? 'bayar' : 'isi'); const d = $('#keranjang'); if (!d.open) d.showModal(); rapikan(); }
  function gambarKeranjang() {
    const b = barisSah();
    $('#keranjang .k-isi').innerHTML = (pesananku && b.length ? `<button type="button" class="taut" data-lihat-pesanan>Lihat pesanan ${aman(pesananku.id || 'terakhir')}</button>` : '') + (b.length ? b.map(k => `<div class="k-baris"><div class="k-gambar">${rupa(k.p)}</div><div><strong>${aman(k.nama)}</strong><span>${k.ukuran ? 'Ukuran ' + aman(k.ukuran) + ', ' : ''}${rp(k.p.harga)}</span><div class="jumlah"><button type="button" data-ubah="-1" data-n="${aman(k.nama)}" data-u="${aman(k.ukuran)}" aria-label="Kurangi">&minus;</button><output>${k.jumlah}</output><button type="button" data-ubah="1" data-n="${aman(k.nama)}" data-u="${aman(k.ukuran)}" aria-label="Tambah">+</button></div></div></div>`).join('') + `<div class="k-kaki"><div class="k-total"><span>Subtotal</span><b>${rp(jumlahkan(b))}</b></div><button type="button" class="utama" data-menuju="alamat">Lanjut</button></div>` : '<p class="k-kosong">Keranjang masih kosong. Pilih baju dulu, lalu pesan dari sini.</p>');
  }
  function gambarAlamat() {
    const F = $('#keranjang form'), D = $('.k-daerah', F), buka = v => { D.hidden = D.disabled = !v; }; if (penerima) for (const n of ['nama', 'wa', 'alamat']) if (!F.elements[n].value) F.elements[n].value = penerima[n] || '';
    // Kalau daftar daerah gagal dimuat, alamat lengkapnya tetap bisa ditulis sendiri. Hanya ongkir otomatis yang wajib tahu kecamatannya
    pasangDaerah(D, ke => { kirim.ke = ke; mintaTarif(); }, (penerima || {}).pilih).then(() => buka(true)).catch(() => { buka(false); if (otomatis()) { kirim.info = 'Daftar daerah gagal dimuat. Periksa internetmu, lalu buka lagi keranjang ini.'; gambarLayanan(); } });
    mintaTarif(); gambarLayanan();
  }
  function terimaAlamat(e) {
    e.preventDefault(); const F = e.target, f = new FormData(F), v = n => String(f.get(n) || '').trim(), info = $('.k-pesan', F), wa = v('wa').replace(/\D/g, ''); info.textContent = '';
    if (!v('nama') || !v('alamat')) { info.textContent = 'Nama dan alamat belum diisi.'; return; } if (wa.length < 9 || wa.length > 15) { info.textContent = 'Tulis nomor WhatsApp yang aktif, contoh 081234567890.'; F.elements.wa.focus(); return; }
    penerima = { nama: v('nama'), wa: v('wa'), alamat: v('alamat'), pilih: kirim.ke ? kirim.ke.pilih : [] }; try { localStorage.setItem(kunciPenerima(), JSON.stringify(penerima)); } catch (x) { /* mode privat */ } penerima.catatan = v('catatan');
    if (lewatWA) { window.open(tautanWA(suratPesanan(barisSah())), '_blank', 'noopener'); return; }
    if (otomatis() && !layananKini()) { info.textContent = kirim.info || 'Pilih kecamatannya dulu supaya ongkirnya terhitung.'; return; } menuju('ringkas');
  }

  /* ---------- Ringkasan dan pembayaran ----------
     Toko yang memasang Midtrans langsung mengarahkan pembeli ke sana. Selain itu uangnya masuk ke QRIS atau rekening toko.
     Kalau toko punya server, pesanannya tercatat di dasbor. Tanpa server, pembeli mengirim bukti bayarnya lewat WhatsApp. */
  let pesananku = null; const PRATINJAU = parent !== window && !window.SERVER_CONTOH, kunciPesanan = () => kunci().replace('keranjang', 'pesanan');
  const ingat = p => { pesananku = p; try { if (p) localStorage.setItem(kunciPesanan(), JSON.stringify(p)); else localStorage.removeItem(kunciPesanan()); } catch (e) { /* mode privat */ } };
  function caraBayar() {
    const b = C.bayar, online = b.midtrans && ['midtrans', 'Bayar online', 'Kamu akan diarahkan ke halaman pembayaran aman Midtrans'], tangan = [gambarSah(b.qris) && ['qris', 'QRIS', 'Dari aplikasi bank atau dompet digital mana saja'], ...b.rekening.map((r, i) => ['r' + i, r.bank, 'Transfer ke rekening a.n. ' + r.nama])].filter(Boolean);
    const l = online ? [online, ...(macet ? tangan : [])] : tangan; return l.length ? l : [['wa', 'WhatsApp', 'Pesan berisi pesananmu sudah disiapkan, toko membalas dengan cara bayarnya']];
  }
  async function kirimServer(jalur, isi) {
    if (window.SERVER_CONTOH) return window.SERVER_CONTOH(jalur, isi, C);
    const r = await fetch('api/' + jalur, isi === undefined ? { cache: 'no-store' } : { method: 'POST', body: isi }); if (!/json/.test(r.headers.get('Content-Type') || '')) return null;
    const d = await r.json(); if (!r.ok) throw new Error(d.galat || 'Ada gangguan. Coba lagi sebentar.'); return d;
  }
  const alamatPesanan = j => `${j}?id=${encodeURIComponent(pesananku.id)}&kunci=${encodeURIComponent(pesananku.kunci)}`;
  const tautanWA = t => `https://wa.me/${nomorWA()}?text=${encodeURIComponent(t)}`, alamatKirim = () => penerima.alamat + (kirim.ke ? ', ' + kirim.ke.nama : '');
  function suratPesanan(b, p) {
    const ongkir = ongkirKini(), l = otomatis() && layananKini(), t = [`Halo ${C.nama}, saya mau pesan${p && p.id ? ` (kode ${p.id})` : ''}:`, '', ...b.map(k => `- ${k.nama}${k.ukuran ? ' (' + k.ukuran + ')' : ''} x${k.jumlah} = ${rp(k.p.harga * k.jumlah)}`), ''];
    if (ongkir) t.push(`Ongkir${l ? ' ' + l.nama : ''}: ${rp(ongkir)}`); t.push(`Total: ${rp(jumlahkan(b) + ongkir)}${ongkir ? '' : ' (belum ongkir)'}`, '', `Nama: ${penerima.nama}`, `Nomor: ${penerima.wa}`, `Alamat: ${alamatKirim()}`); if (penerima.catatan) t.push(`Catatan: ${penerima.catatan}`); return t.join('\n');
  }
  function gambarRingkas() {
    const b = barisSah(), t = otomatis() && layananKini(), ongkir = ongkirKini(), cara = caraBayar(); if (!cara.some(x => x[0] === caraku)) caraku = cara[0][0];
    $('#keranjang .k-ringkas').innerHTML = `<ul class="s-barang">${b.map(k => `<li><span class="k-gambar">${rupa(k.p)}</span><span><strong>${aman(k.nama)}</strong><span>${k.ukuran ? 'Ukuran ' + aman(k.ukuran) + ', ' : ''}${k.jumlah} barang</span></span><b>${rp(k.p.harga * k.jumlah)}</b></li>`).join('')}</ul>
<dl class="s-harga"><dt>Barang</dt><dd>${rp(jumlahkan(b))}</dd><dt>Ongkir${t ? ' ' + aman(t.nama) : ''}</dt><dd>${ongkir ? rp(ongkir) : 'Dikabari toko'}</dd><dt>Total</dt><dd>${rp(jumlahkan(b) + ongkir)}</dd></dl>
<section><h3>Dikirim ke</h3><p><b>${aman(penerima.nama)}</b><br>${aman(penerima.wa)}<br>${aman(alamatKirim())}${penerima.catatan ? `<br>Catatan: ${aman(penerima.catatan)}` : ''}</p><button type="button" class="taut" data-menuju="alamat">Ubah data</button></section>
${cara.length > 1 ? `<fieldset class="k-layanan"><legend><h3>Bayar lewat</h3></legend>${cara.map(x => `<label><input type="radio" name="cara" value="${x[0]}"${x[0] === caraku ? ' checked' : ''}><span>${aman(x[1])}<small>${aman(x[2])}</small></span></label>`).join('')}</fieldset>` : `<section><h3>${caraku === 'wa' ? 'Pesan lewat' : 'Bayar lewat'}</h3><p><b>${aman(cara[0][1])}</b><br>${aman(cara[0][2])}</p></section>`}
<p class="k-pesan" role="status"></p><div class="k-aksi"><button type="button" class="utama" data-pesan-kini></button></div>`; tombolPesan();
  }
  const tombolPesan = () => { $('.k-ringkas [data-pesan-kini]').textContent = caraku === 'wa' ? 'Kirim pesanan lewat WhatsApp' : 'Lanjut bayar'; };
  async function kirimPesanan(t) {
    const b = barisSah(), info = $('.k-ringkas .k-pesan'), ongkir = ongkirKini(), subtotal = jumlahkan(b), pilih = caraku, cara = ['midtrans', 'wa'].includes(pilih) ? pilih : 'transfer'; info.textContent = ''; if (!b.length) return menuju('isi');
    if (cara === 'wa' && !nomorWA()) { info.textContent = 'Toko ini belum memasang cara bayar. Hubungi tokonya lewat kontak di halaman ini.'; return; } t.disabled = true;
    try {
      const p = PRATINJAU ? null : await kirimServer('pesan', JSON.stringify({ cara, lewat: caraBayar().find(x => x[0] === pilih)[1], nama: penerima.nama, wa: penerima.wa, alamat: penerima.alamat, catatan: penerima.catatan, barang: barangKirim(), ...(kirim.ke ? { tujuan: kirim.ke.kode } : {}), ...(otomatis() ? { layanan: kirim.layanan } : {}) }));
      if (!p && cara === 'midtrans') throw new Error('Pembayaran online hanya jalan di toko yang sudah terbit.');
      ingat({ ...(p || { lokal: true, cara, status: 'baru', subtotal, ongkir, unik: 0, total: subtotal + ongkir }), lewat: pilih, surat: suratPesanan(b, p) }); if (p) { keranjang = []; simpan(); if (p.bayar) { location.href = p.bayar; return; } }
      menuju('bayar'); if (cara === 'wa') window.open(tautanWA(pesananku.surat), '_blank', 'noopener');
    } catch (x) {
      const pesan = x instanceof TypeError ? 'Tidak ada koneksi. Periksa internetmu lalu coba lagi.' : x.message; if (/cara lain/.test(pesan) && !macet) { macet = true; gambarRingkas(); }
      if (/pengiriman/i.test(pesan)) { mintaTarif(true); menuju('alamat'); $('#keranjang form .k-pesan').textContent = pesan; } else $('.k-ringkas .k-pesan').textContent = pesan; t.disabled = false;
    }
  }
  const KEADAAN = { cek: ['Menunggu dicek toko', 'Toko akan mencocokkan pembayaranmu, lalu menyiapkan pesanan.'], lunas: ['Pembayaran diterima', 'Pesananmu sedang disiapkan.'], kirim: ['Pesanan dikirim', 'Pesananmu sudah dalam perjalanan.'], batal: ['Pesanan dibatalkan', 'Kalau kamu sudah membayar, hubungi toko dan sebutkan kode pesanannya.'] };
  function gambarBayar() {
    const B = $('#keranjang .k-bayar'), p = pesananku, b = C.bayar, r = /^r\d$/.test(p.lewat || '') && b.rekening[Number(p.lewat[1])], q = !r && gambarSah(b.qris), rek = r ? [r] : p.lewat === 'qris' && q ? [] : b.rekening, wa = nomorWA(), k = KEADAAN[p.status], salin = (v, l) => `<button type="button" class="taut" data-salin="${aman(v)}">${l}</button>`, kode = p.id ? `<p class="b-kode">Kode pesanan <b>${aman(p.id)}</b></p>` : '';
    const rinci = `<dl><dt>Barang</dt><dd>${rp(p.subtotal)}</dd>${p.ongkir ? `<dt>Ongkir</dt><dd>${rp(p.ongkir)}</dd>` : ''}${p.unik ? `<dt>Kode unik</dt><dd>${rp(p.unik)}</dd>` : ''}<dt>Total</dt><dd>${rp(p.total)}</dd></dl>`;
    const kabari = wa ? `<a class="${p.lokal && !k ? 'utama' : 'tombol-garis'}" data-kabari target="_blank" rel="noopener" href="${aman(tautanWA(p.lokal ? `${p.surat}\n\nSaya sudah membayar ${rp(p.total)}. Ini buktinya:` : `Halo ${C.nama}, saya mau tanya soal pesanan ${p.id} sebesar ${rp(p.total)}.`))}">${p.lokal && !k ? 'Kirim bukti lewat WhatsApp' : 'Tanya lewat WhatsApp'}</a>` : '';
    B.innerHTML = k ? `${kode}<h3>${k[0]}</h3><p>${k[1]}</p>${rinci}<div class="k-aksi">${kabari}<button type="button" class="taut" data-lagi-belanja>Belanja lagi</button></div>`
      : p.cara === 'midtrans' ? `${kode}<h3>Menunggu pembayaran</h3><p>Kalau baru saja membayar, tunggu sebentar lalu buka lagi keranjang ini.</p>${rinci}<div class="k-aksi">${tautanSah(p.bayar) ? `<a class="utama" href="${aman(p.bayar)}">Lanjutkan bayar</a>` : ''}${kabari}<button type="button" class="taut" data-lagi-belanja>Belanja lagi</button></div>`
      : p.cara === 'wa' ? `${kode}<h3>Kirim pesananmu ke toko</h3><p>Pesan WhatsApp-nya sudah terisi, tinggal dikirim. Toko akan membalas dengan cara bayarnya${p.ongkir ? '' : ' dan ongkirnya'}.</p>${rinci}<div class="k-aksi">${wa && p.surat ? `<a class="utama" data-kabari target="_blank" rel="noopener" href="${aman(tautanWA(p.surat))}">Kirim lewat WhatsApp</a>` : ''}<button type="button" class="taut" data-lagi-belanja>Kembali belanja</button></div>`
      : `${kode}<div class="b-jumlah"><span>Bayar persis</span><strong>${rp(p.total)}</strong>${salin(p.total, 'Salin jumlah')}</div>${p.unik ? '<p>Tiga angka terakhir dipakai toko untuk mengenali pembayaranmu, jadi jangan dibulatkan.</p>' : p.ongkir ? '' : '<p>Belum termasuk ongkir. Toko akan mengabarimu lewat WhatsApp.</p>'}
${q ? `<figure><img src="${aman(q)}" alt="Kode QRIS ${aman(b.atasNama || C.nama)}"><figcaption>${b.atasNama ? `QRIS a.n. ${aman(b.atasNama)}` : 'QRIS'}<a class="taut" href="${aman(q)}" download="qris">Simpan gambar</a></figcaption></figure><p>Bayar dari HP yang sama? Simpan gambarnya, lalu unggah di menu QRIS aplikasi bank atau dompet digitalmu.</p>` : ''}
${rek.length ? `<ul>${rek.map(r => `<li><span>${aman(r.bank)}</span><b>${aman(r.nomor)}</b>${salin(String(r.nomor).replace(/[^\d]/g, ''), 'Salin')}<span>a.n. ${aman(r.nama)}</span></li>`).join('')}</ul>` : ''}
${rinci}<div class="k-aksi">${p.lokal ? '' : '<label class="b-bukti"><span>Lampirkan bukti bayar</span><input type="file" accept="image/*"></label><button type="button" class="utama" data-sudah>Saya sudah bayar</button>'}${kabari}<button type="button" class="taut" data-lagi-belanja>Kembali belanja</button></div>`;
    if (p.cara === 'transfer' && !k && (r || p.lewat === 'qris') && b.rekening.length + !!b.qris > 1) $('.k-aksi', B).insertAdjacentHTML('beforebegin', '<button type="button" class="taut" data-cara-lain>Bayar dengan cara lain</button>');
    B.insertAdjacentHTML('beforeend', '<p class="b-info" role="status"></p>');
  }
  async function segarkan() { if (!pesananku || pesananku.lokal || PRATINJAU) return; try { const p = await kirimServer(alamatPesanan('pesan')); if (p && p.status !== pesananku.status) { ingat({ ...pesananku, ...p }); if (langkah === 'bayar') menuju('bayar'); } } catch (e) { if (/tidak ditemukan/.test(e.message)) { ingat(null); menuju('isi'); } } }
  async function kecilkan(file) { const g = await createImageBitmap(file, { imageOrientation: 'from-image' }), s = Math.min(1, 1400 / Math.max(g.width, g.height)), k = document.createElement('canvas'); k.width = Math.round(g.width * s); k.height = Math.round(g.height * s); k.getContext('2d').drawImage(g, 0, 0, k.width, k.height); return new Promise(o => k.toBlob(o, 'image/jpeg', .74)); }
  async function klikBayar(e) {
    const t = e.target.closest('[data-salin],[data-sudah],[data-lagi-belanja],[data-kabari],[data-cara-lain]'), info = $('.k-bayar .b-info'); if (!t) return; const d = t.dataset;
    if (d.salin) { const l = t.textContent; try { await navigator.clipboard.writeText(d.salin); t.textContent = 'Tersalin'; } catch (x) { t.textContent = d.salin; } setTimeout(() => { t.textContent = l; }, 1600); }
    if ('caraLain' in d) { ingat({ ...pesananku, lewat: '' }); gambarBayar(); }
    if ('kabari' in d && (pesananku.lokal || pesananku.cara === 'wa')) { keranjang = []; simpan(); }
    if ('lagiBelanja' in d) { if (pesananku.lokal || pesananku.cara === 'wa' || ['lunas', 'kirim', 'batal'].includes(pesananku.status)) ingat(null); menuju('isi'); $('#keranjang').close(); }
    if ('sudah' in d) {
      const f = $('.b-bukti input').files[0]; t.disabled = true; info.textContent = f ? 'Mengirim bukti bayar.' : '';
      try { const p = await kirimServer(alamatPesanan('pesan/bukti'), f ? await kecilkan(f).catch(() => { throw new Error('Foto buktinya tidak terbaca. Pakai JPG atau PNG.'); }) : ''); if (!p) throw new Error('Ada gangguan. Coba lagi sebentar.'); ingat({ ...pesananku, ...p }); gambarBayar(); $('#keranjang').scrollTop = 0; } catch (x) { info.textContent = x instanceof TypeError ? 'Tidak ada koneksi. Periksa internetmu lalu coba lagi.' : x.message; t.disabled = false; }
    }
  }
  function kerangka() {
    if ($('#rincian')) return;
    document.body.insertAdjacentHTML('beforeend', `<dialog id="rincian" aria-label="Rincian produk"></dialog><dialog id="keranjang" aria-label="Keranjang"><header><button type="button" class="tutup k-balik" data-balik aria-label="Kembali" hidden>${ikon('panah')}</button><h2 tabindex="-1">Keranjang</h2><button type="button" class="tutup" data-tutup aria-label="Tutup">${ikon('tutup')}</button></header><ol class="k-langkah"><li>Keranjang</li><li>Alamat</li><li>Ringkasan</li></ol><div class="k-isi"></div>
<form hidden><h3>Data penerima</h3><label>Nama lengkap<input name="nama" required maxlength="80" autocomplete="name"></label><label>Nomor WhatsApp<input name="wa" type="tel" inputmode="tel" required autocomplete="tel" placeholder="08"></label><h3>Alamat pengiriman</h3><fieldset class="k-daerah">${kolomDaerah()}</fieldset><label>Alamat lengkap<textarea name="alamat" rows="3" required maxlength="400" autocomplete="street-address" placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kode pos"></textarea></label><fieldset class="k-layanan" aria-live="polite" hidden></fieldset><label>Catatan (boleh kosong)<input name="catatan" maxlength="300"></label><p class="k-pesan" role="status"></p><div class="k-aksi"><button class="utama">Lanjut</button></div></form>
<div class="k-ringkas" hidden></div><div class="k-bayar" hidden></div></dialog>`);
    document.body.insertAdjacentHTML('beforeend', `<dialog id="cari" aria-label="Cari barang"><header><input type="search" placeholder="Cari barang" aria-label="Cari barang" autocomplete="off"><button class="tutup" data-tutup aria-label="Tutup">${ikon('tutup')}</button></header><div class="k-isi"></div></dialog><a class="wa" target="_blank" rel="noopener">${ikon('wa')}<span>Tanya</span></a>`);
    $$('[data-ikon]').forEach(e => { e.insertAdjacentHTML('afterbegin', ikon(e.dataset.ikon)); });
    $('#cari input').addEventListener('input', e => gambarCari(e.target.value));
    $('#cari').addEventListener('click', e => { if (e.target.id === 'cari' || e.target.closest('[data-tutup],[data-saring],[data-produk]')) $('#cari').close(); });
    document.addEventListener('click', e => {
      const s = e.target.closest('[data-saring]'); if (s) gantiSaring(s.dataset.saring); if (e.target.closest('[data-lagi]')) { banyak++; rakSemua(); amati(); }
      if (e.target.closest('[data-buka-cari]')) { const d = $('#cari'), i = $('input', d); i.value = ''; gambarCari(''); d.showModal(); if (e.target.closest('[data-buka-cari]').dataset.bukaCari !== 'menu') i.focus(); }
    });
    document.addEventListener('change', e => { if (e.target.matches('[data-urut]')) { urut = e.target.value; rakSemua(); amati(); } });
    // Rel: seret dengan tetikus, geser dengan jari, atau tekan panah
    let tarik = null, jauh = 0; const majuRel = r => { const g = r.parentElement.querySelector('.rel-garis'); if (g) { g.style.setProperty('--lihat', Math.min(1, r.clientWidth / r.scrollWidth)); g.style.setProperty('--maju', r.scrollLeft / Math.max(1, r.scrollWidth - r.clientWidth)); } };
    document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('rel')) majuRel(e.target); }, true); addEventListener('resize', () => $$('.rel').forEach(majuRel)); addEventListener('huruf-siap', () => $$('.rel').forEach(majuRel));
    document.addEventListener('pointerdown', e => { const r = e.pointerType === 'mouse' && e.target.closest('.rel'); jauh = 0; if (r) tarik = { r, x: e.clientX, s: r.scrollLeft }; });
    addEventListener('pointermove', e => { if (!tarik) return; jauh = Math.abs(e.clientX - tarik.x); if (jauh > 5) { tarik.r.classList.add('seret'); tarik.r.scrollLeft = tarik.s - (e.clientX - tarik.x); } });
    addEventListener('pointerup', () => { if (tarik) tarik.r.classList.remove('seret'); tarik = null; }); document.addEventListener('click', e => { if (jauh > 5 && e.target.closest('.rel')) { e.preventDefault(); e.stopPropagation(); jauh = 0; } }, true); document.addEventListener('dragstart', e => { if (e.target.closest('.rel')) e.preventDefault(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-geser]'); if (b) { const r = b.closest('section').querySelector('.rel'); r.scrollBy({ left: Number(b.dataset.geser) * r.clientWidth * .7, behavior: document.documentElement.dataset.gerak === 'mati' ? 'auto' : 'smooth' }); } });
    // Kepala halaman tahu kapan foto besar sudah lewat
    const lewat = () => document.documentElement.classList.toggle('lewat', scrollY > 40); addEventListener('scroll', lewat, { passive: true }); lewat();
    let k = 0; setInterval(() => { const l = $$('[data-kabar]>span'); if (l.length < 2 || document.hidden) return; k++; $$('[data-kabar]').forEach(b => [...b.children].forEach((x, i) => x.classList.toggle('aktif', i === k % b.children.length))); }, 4200);
    $('#rincian').addEventListener('click', klikRincian); $('#rincian').addEventListener('scroll', e => { if (e.target.classList.contains('r-geser')) tandaiFoto(Math.round(e.target.scrollLeft / Math.max(1, e.target.clientWidth))); }, true);
    $('#keranjang').addEventListener('click', e => {
      if (e.target.id === 'keranjang' || e.target.closest('[data-tutup]')) return $('#keranjang').close(); if (e.target.closest('[data-balik]')) return mundur();
      const l = e.target.closest('[data-menuju]'), n = e.target.closest('[data-pesan-kini]'); if (l) return menuju(l.dataset.menuju); if (n) return kirimPesanan(n);
      const b = e.target.closest('[data-ubah]'); if (!b) return;
      const k = keranjang.find(x => x.nama === b.dataset.n && x.ukuran === b.dataset.u); if (!k) return;
      k.jumlah += Number(b.dataset.ubah); if (k.jumlah < 1) keranjang.splice(keranjang.indexOf(k), 1); simpan(); gambarKeranjang();
    });
    $('#keranjang form').addEventListener('submit', terimaAlamat); $('.k-layanan').addEventListener('change', e => { kirim.layanan = e.target.value; }); $('.k-ringkas').addEventListener('change', e => { caraku = e.target.value; tombolPesan(); });
    // Tombol kembali di HP mundur satu langkah, bukan menutup keranjang
    $('#keranjang').addEventListener('cancel', e => { if (e.target.id === 'keranjang' && mundur()) e.preventDefault(); }); $('.k-layanan').addEventListener('click', e => { if (e.target.closest('[data-ulang-tarif]')) mintaTarif(true); if (e.target.closest('[data-wa-saja]')) { lewatWA = true; $('#keranjang form').requestSubmit(); lewatWA = false; } }); $('.k-bayar').addEventListener('click', klikBayar);
    $('.k-bayar').addEventListener('change', e => { if (e.target.files) $('.b-bukti span').textContent = e.target.files[0] ? e.target.files[0].name : 'Lampirkan bukti bayar'; });
    document.addEventListener('click', e => { const p = e.target.closest('[data-produk]'); if (p) { e.preventDefault(); buka(Number(p.dataset.produk)); } if (e.target.closest('[data-buka-keranjang]')) { bukaKeranjang(); segarkan(); } if (e.target.closest('[data-lihat-pesanan]')) { menuju('bayar'); segarkan(); } });
  }

  let mentah = {};
  function mulai(isi) {
    mentah = isi;
    // Di editor isi dipasang berulang kali, jadi animasi masuk cukup sekali
    document.documentElement.classList.toggle('ulang', sudahMulai); sudahMulai = true;
    C = { ...DASAR, ...isi, warna: { ...DASAR.warna, ...(isi.warna || {}) }, hero: { ...DASAR.hero, ...(isi.hero || {}) }, tentang: { ...DASAR.tentang, ...(isi.tentang || {}) }, banner: { ...DASAR.banner, ...(isi.banner || {}) }, bayar: { ...DASAR.bayar, ...(isi.bayar || {}) } };
    C.bayar.rekening = (Array.isArray(C.bayar.rekening) ? C.bayar.rekening : []).filter(r => r && r.nomor); C.bayar.ongkir = Math.max(0, Number(C.bayar.ongkir) || 0);
    if (window.CONTOH_TOKO) window.CONTOH_TOKO(C);
    C.produk = (C.produk || []).filter(p => !p.sembunyi).map(p => ({ ...p, harga: Number(p.harga) || 0, coret: Number(p.coret) || 0 }));
    pasangTema(); pasangIsi(); kerangka(); pasangRak(); muat(); hitung();
    const wa = nomorWA(), W = $('.wa'); W.hidden = !wa || C.tombolWa === false; W.href = `https://wa.me/${wa}?text=${encodeURIComponent(`Halo ${C.nama}, saya mau tanya.`)}`;
    if (window.Desain) window.Desain(C, { $, $$, aman, rp, rupa, baju, kartu, kategori, ikon, susut, gerak: document.documentElement.dataset.gerak });
    amati(); rapikan(); document.documentElement.classList.add('siap');
    if ($('#keranjang').open) menuju(langkah);
  }
  // Dasbor toko memakai gambar baju yang sama, tanpa menjalankan toko di halamannya
  if ('kelola' in document.documentElement.dataset) { window.Toko = { rupa, rapikan, HURUF, JENIS, kolomDaerah, pasangDaerah }; return; }
  // Pratinjau di editor dan dasbor: terima isi baru tanpa memuat ulang halaman
  addEventListener('message', e => { if (e.source === parent && parent !== window && e.origin === location.origin && e.data && e.data.tipe === 'wf-isi') { const y = scrollY; mulai(e.data.isi); scrollTo(0, y); } });
  addEventListener('huruf-siap', rapikan); addEventListener('toko-ulang', () => mulai(mentah));
  document.addEventListener('DOMContentLoaded', () => { mulai(window.TOKO || {}); if (parent !== window) parent.postMessage({ tipe: 'wf-siap' }, '*'); if (pesananku && /[?&]pesanan=/.test(location.search)) { history.replaceState(null, '', location.pathname); keranjang = []; simpan(); bukaKeranjang(); segarkan(); } });
})();
