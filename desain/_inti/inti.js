/* Inti toko: tema, katalog, keranjang, dan pemesanan lewat WhatsApp.
   Isi toko ada di config.js. File ini tidak perlu diubah. */
(function () {
  'use strict';
  const HURUF = {
    tribun: ['Big Shoulders Display:wght@700;900', 'Archivo:wght@400;500;700'],
    lembar: ['Italiana', 'Figtree:wght@400;500;600'],
    gantungan: ['Bagel Fat One', 'Outfit:wght@400;500;700'],
    rilis: ['Unbounded:wght@400;700;800', 'Manrope:wght@400;500;700'],
    tegas: ['Archivo Black', 'Archivo:wght@400;500;700'],
    klasik: ['Bodoni Moda:opsz,wght@6..96,500;6..96,700', 'Karla:wght@400;500;700'],
    bulat: ['Fredoka:wght@500;700', 'Nunito:wght@400;600;700'],
    mesin: ['Chivo Mono:wght@500;800', 'Chivo:wght@400;500;700']
  };
  const DASAR = {
    nama: 'Nama Toko', tagline: '', logo: '', huruf: 'tegas', animasi: 'penuh',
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

  /* ---------- Gambar baju bawaan, dipakai kalau produk belum punya foto ---------- */
  let nomor = 0;
  const POLA = {
    kaos: { b: 'M146 50C156 80 244 80 254 50L316 74C338 84 352 104 360 128L388 196L332 220L312 178C310 260 312 340 316 424Q200 440 84 424C88 340 90 260 88 178L68 220L12 196L40 128C48 104 62 84 84 74Z', k: 'M146 50C154 96 246 96 254 50L240 45C234 76 166 76 160 45Z', j: 'M88 178C86 150 84 128 78 108M312 178C314 150 316 128 322 108M84 412Q200 428 316 412', c: [200, 210] },
    panjang: { b: 'M146 50C156 80 244 80 254 50L316 74C340 84 352 108 358 134L390 398L342 408L312 186C310 262 312 340 316 424Q200 440 84 424C88 340 90 262 88 186L58 408L10 398L42 134C48 108 60 84 84 74Z', k: 'M146 50C154 96 246 96 254 50L240 45C234 76 166 76 160 45Z', j: 'M88 186C86 156 84 130 78 108M312 186C314 156 316 130 322 108M12 380L60 390M388 380L340 390M84 412Q200 428 316 412', c: [200, 210] },
    hoodie: { b: 'M136 78C120 40 158 16 200 16C242 16 280 40 264 78L318 96C342 106 354 128 360 152L390 402L340 412L312 200C310 270 312 340 316 426Q200 442 84 426C88 340 90 270 88 200L60 412L10 402L40 152C46 128 58 106 82 96Z', k: 'M136 78C130 44 164 30 200 30C236 30 270 44 264 78C250 112 222 128 200 132C178 128 150 112 136 78Z', j: 'M88 200C86 168 84 146 78 126M312 200C314 168 316 146 322 126M12 384L62 394M388 384L338 394M84 408Q200 424 316 408M132 390L148 316H252L268 390ZM184 128L180 196M216 128L220 190', c: [200, 236] },
    topi: { b: 'M66 270C60 170 126 108 206 108C290 108 340 168 338 262C372 272 396 300 390 326C340 306 250 300 180 306C130 310 90 300 66 270Z', k: 'M180 306C230 270 290 256 338 262C372 272 396 300 390 326C340 306 250 300 180 306Z', j: 'M206 108C178 160 172 230 180 304M206 108C250 140 280 200 286 262M198 104H216', c: [226, 206] },
    tas: { b: 'M84 168H316L330 430Q200 440 70 430Z', k: 'M136 168C136 60 264 60 264 168H246C246 84 154 84 154 168Z', j: 'M84 188H316M136 168V206M154 168V206M246 168V206M264 168V206', c: [200, 306] }
  };
  function cetakan(jenis, x, y, w, teks) {
    const t = aman(String(teks || '').slice(0, 14)), f = `fill="${w}"`, s = `fill="none" stroke="${w}"`;
    switch (jenis) {
      case 'cincin': return `<circle cx="${x}" cy="${y}" r="46" ${s} stroke-width="15"/><circle cx="${x}" cy="${y}" r="16" ${f}/>`;
      case 'garis': return [0, 1, 2, 3, 4].map(i => `<rect x="${x - 62}" y="${y - 50 + i * 24}" width="124" height="${15 - i * 2.4}" ${f}/>`).join('');
      case 'petir': return `<path d="M${x + 20} ${y - 66}L${x - 44} ${y + 14}H${x - 4}L${x - 22} ${y + 70}L${x + 46} ${y - 18}H${x + 6}Z" ${f}/>`;
      case 'bola': return `<circle cx="${x}" cy="${y}" r="54" ${s} stroke-width="8"/><path d="M${x} ${y - 24}l23 17-9 27h-28l-9-27z" ${f}/><path d="M${x} ${y - 24}V${y - 52}M${x + 23} ${y - 7}l27-9M${x + 14} ${y + 20}l17 24M${x - 14} ${y + 20}l-17 24M${x - 23} ${y - 7}l-27-9" ${s} stroke-width="7"/>`;
      case 'matahari': return `<path d="M${x - 58} ${y + 22}a58 58 0 0 1 116 0z" ${f}/>` + [0, 1, 2].map(i => `<rect x="${x - 58 + i * 8}" y="${y + 31 + i * 13}" width="${116 - i * 16}" height="6" ${f}/>`).join('');
      case 'bunga': return [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${x}" cy="${y - 34}" rx="17" ry="29" ${f} transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="13" fill="rgba(0,0,0,.35)"/>`;
      case 'nomor': return `<text class="muat" x="${x}" y="${y + 50}" text-anchor="middle" font-size="150" font-weight="900" font-family="var(--judul)" ${f}>${t || '10'}</text>`;
      case 'saku': return `<rect x="${x + 22}" y="${y - 58}" width="46" height="10" rx="2" ${f}/>`;
      case 'tulisan': return `<text class="muat" x="${x}" y="${y}" text-anchor="middle" font-size="${Math.min(56, 210 / Math.max(3, (t.length || 4)) * 1.55)}" font-weight="900" font-family="var(--judul)" ${f}>${t}</text>`;
      default: return '';
    }
  }
  function baju(p) {
    const j = POLA[p.jenis] ? p.jenis : 'kaos', P = POLA[j], id = 'g' + (++nomor);
    const w = warnaSah(p.warna, '#f2f2f2'), tinta = warnaSah(p.tinta, diAtas(w)), gelap = terang(w) < .08;
    const lipat = gelap ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.09)', jahit = gelap ? 'rgba(255,255,255,.26)' : 'rgba(0,0,0,.24)';
    return `<svg class="baju" viewBox="0 0 400 450" role="img" aria-label="${aman(p.nama)}"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".24" stop-color="#000" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity="${gelap ? .1 : .3}"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><clipPath id="${id}c"><path d="${P.b}"/></clipPath></defs>
<path d="${P.b}" fill="${w}"/><g clip-path="url(#${id}c)"><rect width="400" height="450" fill="url(#${id})" opacity=".55"/>
<path d="M96 210C128 250 138 330 118 440L142 440C164 340 152 250 96 210ZM306 196C270 250 262 330 288 440L262 440C240 340 252 240 306 196ZM60 110C76 140 84 170 82 206L70 210C72 170 66 140 60 110ZM340 110C326 140 318 170 320 206L332 210C330 170 336 140 340 110Z" fill="${lipat}"/></g>
<g>${cetakan(p.cetak, P.c[0], P.c[1], tinta, p.tulisan)}</g><path d="${P.k}" fill="${w}"/><path d="${P.k}" fill="rgba(0,0,0,${gelap ? .34 : .13})"/><path d="${P.j}" fill="none" stroke="${jahit}" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="${j === 'tas' ? '7 5' : 'none'}"/></svg>`;
  }
  // Kecilkan tulisan sablon yang lebih lebar dari dada baju
  const rapikan = () => $$('text.muat').forEach(t => { try { const l = t.getBBox().width; if (l > 178) t.setAttribute('font-size', parseFloat(t.getAttribute('font-size')) * 178 / l); } catch (e) { /* belum tampil */ } });
  const rupa = p => { const f = gambarSah(p.foto); return f ? `<img class="foto" src="${aman(f)}" alt="${aman(p.nama)}" loading="lazy">` : baju(p); };

  /* ---------- Tema dan isi ---------- */
  function pasangTema() {
    const w = {}; for (const k in DASAR.warna) w[k] = warnaSah(C.warna[k], DASAR.warna[k]);
    const g = document.documentElement.style, h = HURUF[C.huruf] || HURUF.tegas, nm = s => `"${s.split(':')[0]}"`;
    for (const k in w) { g.setProperty('--' + k, w[k]); g.setProperty('--di-' + k, k === 'latar' ? w.teks : diAtas(w[k])); }
    g.setProperty('--judul', nm(h[0]) + ', system-ui, sans-serif'); g.setProperty('--isi', nm(h[1]) + ', system-ui, sans-serif');
    const url = 'https://fonts.googleapis.com/css2?' + h.map(x => 'family=' + x.replace(/ /g, '+')).join('&') + '&display=swap';
    let l = $('#huruf'); if (!l) { l = document.createElement('link'); l.id = 'huruf'; l.rel = 'stylesheet'; document.head.append(l); }
    if (l.getAttribute('href') !== url) { l.onload = () => Promise.all(h.map(x => document.fonts.load('700 40px ' + nm(x)).catch(() => 0))).then(() => dispatchEvent(new Event('huruf-siap'))); l.setAttribute('href', url); }
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.dataset.gerak = diam ? 'mati' : (['mati', 'halus', 'penuh'].includes(C.animasi) ? C.animasi : 'penuh');
    document.title = C.nama + (C.tagline ? ' | ' + C.tagline : '');
    let m = $('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = w.latar;
  }
  function pasangIsi() {
    $$('[data-isi]').forEach(e => { const v = ambil(C, e.dataset.isi); e.textContent = v || ''; e.hidden = !v; });
    $$('[data-logo]').forEach(e => { const l = gambarSah(C.logo); e.innerHTML = l ? `<img src="${aman(l)}" alt="${aman(C.nama)}">` : aman(C.nama); });
    $$('[data-jalan]').forEach(e => { const t = (C.pengumuman || []).filter(Boolean); e.hidden = !t.length; const s = t.map(x => `<span>${aman(x)}</span>`).join(''); e.innerHTML = `<div class="jalan"><div>${s.repeat(4)}</div><div aria-hidden="true">${s.repeat(4)}</div></div>`; });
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
    d.innerHTML = `<button class="tutup" data-tutup aria-label="Tutup">&times;</button><div class="r-gambar">${rupa(p)}</div><div class="r-isi">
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
    document.body.insertAdjacentHTML('beforeend', `<dialog id="rincian" aria-label="Rincian produk"></dialog><dialog id="keranjang" aria-label="Keranjang"><header><h2>Keranjang</h2><button class="tutup" data-tutup aria-label="Tutup">&times;</button></header><div class="k-isi"></div><form><p class="k-total">Total <b></b></p><label>Nama penerima<input name="nama" required autocomplete="name"></label><label>Alamat lengkap<textarea name="alamat" rows="2" required autocomplete="street-address"></textarea></label><label>Catatan (boleh kosong)<input name="catatan"></label><button class="utama">Pesan lewat WhatsApp</button><p class="k-pesan" role="status"></p></form></dialog>`);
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
