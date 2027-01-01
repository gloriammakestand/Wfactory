/* Dasbor pemilik toko: unggah produk dan foto, cek pesanan dan pembayaran, atur isi serta tampilan toko. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], { rupa, rapikan, HURUF, JENIS, kolomDaerah, pasangDaerah } = window.Toko, CONTOH = !!window.CONTOH;
  const aman = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = n => 'Rp' + (Number(n) || 0).toLocaleString('id-ID'), angka = s => Number(String(s).replace(/\D/g, '')) || 0, salin = o => JSON.parse(JSON.stringify(o));
  const SILANG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', PEGANG = '<svg viewBox="0 0 14 20" aria-hidden="true"><path d="M3 3h2v2H3zM9 3h2v2H9zM3 9h2v2H3zM9 9h2v2H9zM3 15h2v2H3zM9 15h2v2H9z"/></svg>', KAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';
  const CETAK = { '': 'Polos', cincin: 'Cincin', garis: 'Garis', petir: 'Petir', bola: 'Bola', matahari: 'Matahari', bunga: 'Bunga', nomor: 'Nomor', tulisan: 'Tulisan', saku: 'Label dada' };
  const MAKS = 100, MAKS_FOTO = 5, desainku = () => C.desain || (location.pathname.match(/^\/demo\/(\w+)\//) || [])[1], arahan = () => window.Panduan.ISI[desainku()] || { sampul: ' ', spanduk: ' ', tentang: ' ' }, contoh = f => /^foto\/(?!\d+\.)/.test(f), catatan = new Map(); let ukuranAsli = null;
  // C = isi yang tersimpan, D = isi yang sedang diubah di bagian Toko dan Tampilan
  let C = null, D = null, versi = 0, tab = 'produk', garam = '', kunci = '', antre = Promise.resolve();

  /* ---------- Server ---------- */
  async function minta(jalur, metode = 'GET', isi, tipe) {
    const r = await fetch('/api' + jalur, { method: metode, headers: isi ? { 'Content-Type': tipe || 'application/json' } : {}, body: isi && !tipe ? JSON.stringify(isi) : isi }).catch(() => { throw new Error('Tidak ada koneksi. Periksa internetmu lalu coba lagi.'); });
    const d = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(d.galat || 'Ada gangguan. Coba lagi sebentar.'); e.status = r.status; throw e; } return d;
  }
  // Di halaman contoh tidak ada server: perubahan hanya hidup sampai halaman ditutup
  const S = CONTOH ? {
    keadaan: async () => ({ siap: true, masuk: true, garam: '' }), isi: async () => ({ isi: new Function('window', await (await fetch('config.js')).text() + ';return window.TOKO')({}), versi: 0 }), simpan: async () => ({ versi: 0 }), foto: async b => ({ alamat: URL.createObjectURL(b) }),
    pesanan: async () => ({ pesanan: contohPesanan() }), tandai: async () => ({}), midtrans: async () => ({ aktif: false }), pasangMidtrans: async () => { throw new Error('Di halaman contoh kunci tidak bisa dipasang.'); },
    ongkir: async () => ({ tersedia: true, aktif: !!C.bayar.asal, terpakai: 128, batas: 1000, harga: {} }), pasangOngkir: async k => ({ tersedia: true, aktif: !!k, terpakai: 128, batas: 1000, harga: {} })
  } : { keadaan: () => minta('/keadaan'), isi: () => minta('/isi'), simpan: (isi, v) => minta('/isi', 'PUT', { isi, versi: v }), foto: b => minta('/foto', 'POST', b, b.type), pesanan: () => minta('/pesanan'), tandai: (id, status) => minta('/pesanan', 'POST', { id, status }), midtrans: () => minta('/midtrans'), pasangMidtrans: kunci => minta('/midtrans', 'PUT', { kunci }), ongkir: () => minta('/ongkir'), pasangOngkir: kunci => minta('/ongkir', 'PUT', { kunci }) };

  let jamKabar = 0; const kabar = t => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(jamKabar); jamKabar = setTimeout(() => k.classList.remove('ada'), 3600); };
  // Semua penyimpanan antre, supaya dua perubahan cepat tidak saling menimpa
  function ubah(fn, pesan = 'Tersimpan') {
    const kerja = antre.then(async () => { const b = salin(C); fn(b); versi = (await S.simpan(b, versi)).versi; C = b; const beda = kotor(); if (!beda) D = salin(C); else D.produk = salin(C.produk); kabar(CONTOH ? pesan + ' di contoh ini saja' : pesan); });
    antre = kerja.catch(() => {}); return kerja.catch(e => { kabar(e.message); if (e.status === 401) mulai(); throw e; });
  }
  const tanpaProduk = o => JSON.stringify({ ...o, produk: 0 }); let acuan = ''; const kotor = () => !!D && tanpaProduk(D) !== acuan;
  const tandai = () => { const s = $('.simpan'); if (s) s.classList.toggle('ada', kotor()); };

  /* ---------- Masuk ---------- */
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function olah(sandi, g) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(sandi), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('wf:' + g), iterations: 210000 }, k, 256)); }
  const garamBaru = () => hex(crypto.getRandomValues(new Uint8Array(16)));
  function pintu(judul, isi, saatKirim) {
    $('#app').innerHTML = `<div class="pintu"><h1>${judul}</h1>${isi}</div>`; const f = $('.pintu form'); if (!f) return;
    f.addEventListener('submit', async e => { e.preventDefault(); const b = $('.tombol', f), g = $('.galat', f); g.textContent = ''; b.disabled = true; try { await saatKirim(new FormData(f)); } catch (x) { g.textContent = x.message; b.disabled = false; } }); $('input[type=password]', f).focus();
  }
  const kolomSandi = (l, n, a) => `<label>${l}<input type="password" name="${n}" required minlength="8" autocomplete="${a}"></label>`, namaAkun = `<input type="text" name="akun" autocomplete="username" value="${aman(location.hostname)}" hidden>`;
  function halamanSandi() {
    pintu('Buat kata sandi', `<p class="catat">Kata sandi ini dipakai untuk masuk ke dasbor toko. Minimal 8 huruf atau angka.</p><form>${namaAkun}${kolomSandi('Kata sandi', 'sandi', 'new-password')}${kolomSandi('Ulangi kata sandi', 'ulang', 'new-password')}<button class="tombol">Simpan dan masuk</button><p class="galat" role="alert"></p></form>`, async f => {
      if (f.get('sandi') !== f.get('ulang')) throw new Error('Kedua kata sandi belum sama.'); const g = garamBaru(); await minta('/sandi', 'POST', { kunci, garam: g, sandi: await olah(f.get('sandi'), g) }); kunci = ''; await bukaDasbor();
    });
  }
  function halamanMasuk() {
    pintu('Masuk ke dasbor', `<form>${namaAkun}${kolomSandi('Kata sandi', 'sandi', 'current-password')}<button class="tombol">Masuk</button><p class="galat" role="alert"></p></form>${kunci ? '<button class="taut" id="lupa">Buat kata sandi baru</button>' : '<p class="catat">Lupa kata sandi? Buka dasbor dari halaman pesananmu di Wfactory untuk membuat yang baru.</p>'}`, async f => { await minta('/masuk', 'POST', { sandi: await olah(f.get('sandi'), garam) }); await bukaDasbor(); });
    const l = $('#lupa'); if (l) l.addEventListener('click', halamanSandi);
  }
  async function mulai() {
    const h = location.hash.match(/^#kunci=([0-9a-f]{64})$/); if (h) { kunci = h[1]; history.replaceState(null, '', location.pathname); }
    try { const k = await S.keadaan(); garam = k.garam; if (k.masuk) return await bukaDasbor(); if (k.siap) return halamanMasuk(); if (kunci) return halamanSandi(); pintu('Dasbor belum dibuka', '<p class="catat">Buka dasbor dari halaman pesananmu di Wfactory untuk membuat kata sandi pertama.</p>'); } catch (e) { pintu('Dasbor tidak bisa dibuka', `<p class="catat">${aman(e.message)}</p>`); }
  }

  /* ---------- Kerangka ---------- */
  async function bukaDasbor() {
    const r = await S.isi(); C = r.isi; versi = r.versi; C.produk = C.produk || []; for (const k of ['hero', 'banner', 'tentang', 'warna', 'bayar']) C[k] = C[k] || {}; D = salin(C); acuan = tanpaProduk(C);
    $('#app').innerHTML = `<header class="atas"><span class="nama"></span><nav>${[['produk', 'Produk'], ['pesanan', 'Pesanan'], ['toko', 'Toko'], ['rupa', 'Tampilan']].map(t => `<button data-tab="${t[0]}">${t[1]}${t[0] === 'pesanan' ? '<i hidden></i>' : ''}</button>`).join('')}</nav><a class="taut" href="./" target="_blank" rel="noopener">Lihat toko</a></header><main></main><div class="simpan"><p>Ada perubahan yang belum disimpan.</p><button class="taut" data-batal>Batalkan</button><button class="tombol" data-simpan>Simpan perubahan</button></div>`; gambar(); muatPesanan();
  }
  function gambar() {
    $('.nama').textContent = C.nama; document.title = 'Dasbor ' + C.nama; $$('[data-tab]').forEach(b => b.toggleAttribute('aria-current', false) || (b.dataset.tab === tab && b.setAttribute('aria-current', 'page')));
    const M = $('main'); M.innerHTML = ''; ({ produk: gambarProduk, pesanan: gambarPesanan, toko: gambarToko, rupa: gambarRupa })[tab](M); tandai();
  }

  /* ---------- Daftar produk ---------- */
  const kategori = p => String(p.kategori || JENIS[p.jenis] || '').trim();
  function gambarProduk(M) {
    const n = C.produk.length;
    M.innerHTML = `<div class="kop"><div><h1>Produk</h1><p>${n ? `${n} produk${C.produk.some(p => p.sembunyi) ? `, ${C.produk.filter(p => p.sembunyi).length} disembunyikan` : ''}` : ''}</p></div><button class="tombol" data-baru ${n >= MAKS ? 'disabled' : ''}>Tambah produk</button></div><p class="ke-panduan"><button type="button" class="taut" data-panduan>Panduan foto: apa yang cocok dan cara mengunggahnya</button></p>${n > 7 ? '<input class="cari" type="search" placeholder="Cari produk" aria-label="Cari produk">' : ''}${n ? `<ul class="daftar">${C.produk.map((p, i) => `<li data-i="${i}"${p.sembunyi || p.habis ? ' class="redup"' : ''}><button class="pegang" aria-label="Geser ${aman(p.nama)}. Pakai panah atas dan bawah.">${PEGANG}</button><button class="buka-baris" data-buka="${i}"><span class="kecil">${rupa(p)}</span><span class="t"><b>${aman(p.nama)}</b><span>${[kategori(p), p.sembunyi && 'Disembunyikan', p.label].filter(Boolean).map(aman).join(', ')}</span></span><span class="h">${rp(p.harga)}</span></button><label class="sakelar"><input type="checkbox" data-ada="${i}" aria-label="${aman(p.nama)} tersedia"${p.habis ? '' : ' checked'}><span>${p.habis ? 'Habis' : 'Tersedia'}</span></label></li>`).join('')}</ul>` : '<div class="kosong"><p>Belum ada produk. Tambahkan yang pertama, cukup foto, nama, dan harga.</p></div>'}`; rapikan();
  }
  async function pindah(dari, ke) { if (dari === ke || ke < 0 || ke >= C.produk.length) return; await ubah(b => b.produk.splice(ke, 0, b.produk.splice(dari, 1)[0]), 'Urutan tersimpan').catch(() => {}); if (tab === 'produk') gambar(); }
  let angkat = null;
  document.addEventListener('pointerdown', e => { const g = e.target.closest('.pegang'); if (!g || e.button) return; const li = g.closest('li'); angkat = { li, y: e.clientY, dari: Number(li.dataset.i) }; li.classList.add('angkat'); g.setPointerCapture(e.pointerId); e.preventDefault(); });
  document.addEventListener('pointermove', e => {
    if (!angkat) return; const { li } = angkat; li.style.translate = `0 ${e.clientY - angkat.y}px`; const r = li.getBoundingClientRect(), a = li.previousElementSibling, b = li.nextElementSibling;
    const tukar = fn => { const lama = li.offsetTop; fn(); angkat.y += li.offsetTop - lama; li.style.translate = `0 ${e.clientY - angkat.y}px`; };
    // Bertukar begitu tepi baris melewati sekitar 60 persen baris tetangganya
    const di = (x, n) => { const q = x.getBoundingClientRect(); return q.top + q.height * n; };
    if (a && r.top < di(a, .4)) tukar(() => a.before(li)); else if (b && r.bottom > di(b, .6)) tukar(() => b.after(li));
    if (e.clientY < 110) scrollBy(0, -12); else if (e.clientY > innerHeight - 60) scrollBy(0, 12);
  });
  document.addEventListener('pointerup', () => { if (!angkat) return; const { li, dari } = angkat; angkat = null; li.classList.remove('angkat'); li.style.translate = ''; pindah(dari, [...li.parentNode.children].indexOf(li)); });

  /* ---------- Foto ---------- */
  async function kecilkan(file, sisi, bening) {
    const g = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('Foto ini tidak terbaca. Pakai JPG, PNG, atau WebP.'); }), s = Math.min(1, sisi / Math.max(g.width, g.height)), k = document.createElement('canvas'); k.width = Math.max(1, Math.round(g.width * s)); k.height = Math.max(1, Math.round(g.height * s));
    ukuranAsli = [g.width, g.height, false];
    const x = k.getContext('2d'), jadi = (t, q) => new Promise(o => k.toBlob(o, t, q)); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, k.width, k.height); let b;
    ukuranAsli[2] = [[.02, .02], [.98, .02], [.02, .5], [.98, .5], [.02, .98], [.98, .98]].filter(t => x.getImageData(Math.floor(t[0] * k.width), Math.floor(t[1] * k.height), 1, 1).data[3] < 30).length > 2;
    // Foto dibuat ringan supaya toko cepat dibuka di HP. Logo dan QRIS tetap tajam
    const batas = bening ? 1.2e6 : sisi > 1200 ? 3.5e5 : 1.6e5; for (const q of bening ? [.84] : [.8, .7, .6, .5]) { b = await jadi('image/webp', q); if (!b || b.type !== 'image/webp') break; if (b.size < batas || q === .5) return b; }
    // Peramban yang belum bisa membuat WebP memakai PNG untuk logo dan JPG untuk foto
    if (bening) { b = await jadi('image/png'); if (b.size < 1.2e6) return b; } x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); return jadi('image/jpeg', .8);
  }
  const unggah = async (file, sisi = 1100, bening = false) => (await S.foto(await kecilkan(file, sisi, bening))).alamat;

  /* ---------- Lembar produk ---------- */
  let P = null, nomorP = -1, menunggu = 0, asalP = '';
  function bukaLembar(i) {
    nomorP = i; P = i < 0 ? { nama: '', harga: 0, coret: 0, kategori: C.produk[0] ? kategori(C.produk[0]) : 'Kaos', ket: '', jenis: 'kaos', warna: '#f2f2f2', cetak: '', foto: '' } : salin(C.produk[i]); P.album = [P.foto, ...(P.galeri || [])].filter(Boolean); menunggu = 0; gambarLembar(); bacaLembar(); asalP = JSON.stringify(P); $('#lembar').showModal(); $('#lembar').scrollTop = 0;
  }
  const uang = (l, n, v, a = '') => `<label>${l}<span class="uang"><input name="${n}" inputmode="numeric" autocomplete="off" value="${v ? Number(v).toLocaleString('id-ID') : ''}" ${a}></span></label>`, opsi = (o, v) => Object.entries(o).map(x => `<option value="${x[0]}"${x[0] === (v || '') ? ' selected' : ''}>${x[1]}</option>`).join('');
  function gambarAlbum() {
    $('.album').innerHTML = (P.album.length ? P.album.map((f, i) => `<div>${i ? `<button type="button" class="utama-foto" data-utama="${i}" aria-label="Jadikan foto utama"><img class="foto" src="${aman(f)}" alt=""></button>` : `<img class="foto" src="${aman(f)}" alt=""><small>Foto utama</small>`}<button type="button" class="hapus" data-hapus="${i}" aria-label="Hapus foto">${SILANG}</button></div>`).join('') : `<div><span class="utama-foto">${rupa({ ...P, foto: '' })}</span></div>`) + '<div class="muat"></div>'.repeat(menunggu) + ((P.album.length + menunggu < MAKS_FOTO || (P.album.every(contoh) && !menunggu)) ? `<label class="tambah-foto"><span>${KAMERA}${P.album.length ? 'Tambah' : 'Unggah foto'}</span><input type="file" accept="image/*" multiple data-album></label>` : ''); $('#lembar [data-simpan-produk]').disabled = menunggu > 0; rapikan();
    $('.album-ket').innerHTML = `<p class="catat">${P.album.length > 1 ? 'Ketuk foto untuk menjadikannya foto utama.' : P.album.length && contoh(P.album[0]) ? 'Ini foto contoh, diganti begitu kamu menambah fotomu.' : `Paling banyak ${MAKS_FOTO} foto. Pembeli bisa menggesernya.`}</p><button type="button" class="taut" data-panduan>Foto seperti apa?</button>` + P.album.flatMap((f, i) => (catatan.has(f) ? window.Panduan.periksa(desainku(), ...catatan.get(f), !i) : []).map(t => `<p class="saran">${P.album.length > 1 ? `Foto ${i + 1}: ` : ''}${t}</p>`)).join('');
    $('.tanpa-foto').hidden = !!P.album.length;
  }
  function gambarLembar() {
    const dasar = [...new Set(['S', 'M', 'L', 'XL', 'XXL', ...(C.ukuran || []), ...(P.ukuran || [])])], pilih = Array.isArray(P.ukuran) ? P.ukuran : (P.jenis === 'topi' || P.jenis === 'tas' ? [] : C.ukuran || []), K = [...new Set(C.produk.map(kategori).filter(Boolean))];
    $('#lembar').innerHTML = `<form method="dialog"><div class="l-atas"><h2>${nomorP < 0 ? 'Produk baru' : 'Ubah produk'}</h2><button type="button" class="x" data-tutup aria-label="Tutup">${SILANG}</button></div>
<div><div class="album"></div><div class="album-ket"></div></div><label>Nama produk<input name="nama" maxlength="60" required value="${aman(P.nama)}"></label><div class="dua">${uang('Harga', 'harga', P.harga, 'required')}${uang('Harga coret', 'coret', P.coret)}</div>${C.bayar.otomatis ? `<label>Berat satu barang dalam gram, untuk menghitung ongkir<input name="berat" inputmode="numeric" placeholder="250" value="${P.berat || ''}"></label>` : ''}
<div><label>Kategori<input name="kategori" maxlength="30" list="kat" value="${aman(kategori(P))}"></label><datalist id="kat">${K.map(k => `<option value="${aman(k)}">`).join('')}</datalist></div>
<label>Keterangan<textarea name="ket" maxlength="600">${aman(P.ket)}</textarea></label><fieldset><legend>Ukuran yang dijual</legend><div class="keping">${dasar.map(u => `<button type="button" data-ukuran="${aman(u)}" aria-pressed="${pilih.includes(u)}">${aman(u)}</button>`).join('')}</div></fieldset>
<label>Label kecil di foto (boleh kosong)<input name="label" maxlength="20" placeholder="Misalnya: Baru" value="${aman(P.label)}"></label>${C.desain === 'rilis' ? `<div class="dua"><label>Jumlah dibuat<input name="stok" inputmode="numeric" value="${P.stok || ''}"></label><label>Sisa<input name="sisa" inputmode="numeric" value="${P.sisa || ''}"></label></div>` : ''}
<div><label class="sakelar"><input type="checkbox" name="habis"${P.habis ? ' checked' : ''}>Stok habis</label><br><label class="sakelar"><input type="checkbox" name="sembunyi"${P.sembunyi ? ' checked' : ''}>Sembunyikan dari toko</label></div>
<details class="tanpa-foto"><summary>Belum punya foto? Pakai gambar baju</summary><div><div class="dua"><label>Jenis<select name="jenis">${opsi(JENIS, P.jenis || 'kaos')}</select></label><label>Gambar di dada<select name="cetak">${opsi(CETAK, P.cetak)}</select></label></div><div class="dua"><label>Warna baju<input type="color" name="warna" value="${aman(P.warna || '#f2f2f2')}"></label><label>Warna gambar<input type="color" name="tinta" value="${aman(P.tinta || '#222222')}"></label></div><label>Tulisan atau nomor<input name="tulisan" maxlength="14" value="${aman(P.tulisan)}"></label></div></details>
<p class="galat" role="alert"></p><div class="l-bawah"><button class="tombol" data-simpan-produk value="simpan">Simpan produk</button>${nomorP < 0 ? '' : '<button type="button" class="taut bahaya" data-hapus-produk>Hapus produk</button>'}</div></form>`; gambarAlbum();
  }
  function bacaLembar() {
    const f = new FormData($('#lembar form')); for (const n of ['nama', 'kategori', 'ket', 'label', 'jenis', 'cetak', 'warna', 'tinta', 'tulisan']) P[n] = String(f.get(n) ?? '').trim(); for (const n of ['harga', 'coret']) P[n] = angka(f.get(n)); if (f.has('stok')) { P.stok = angka(f.get('stok')); P.sisa = angka(f.get('sisa')); } if (f.has('berat')) P.berat = Math.min(50000, angka(f.get('berat'))); P.habis = f.has('habis'); P.sembunyi = f.has('sembunyi');
  }
  async function simpanProduk() {
    bacaLembar(); const g = $('#lembar .galat'); g.textContent = !P.nama ? 'Nama produk belum diisi.' : !P.harga ? 'Harga belum diisi.' : C.produk.some((p, i) => i !== nomorP && p.nama === P.nama) ? 'Sudah ada produk dengan nama itu. Pakai nama lain.' : ''; if (g.textContent) return;
    const baru = salin(P); baru.foto = P.album[0] || ''; baru.galeri = P.album.slice(1); delete baru.album; for (const k of ['label', 'tulisan', 'coret', 'berat', 'habis', 'sembunyi']) if (!baru[k]) delete baru[k]; if (!baru.galeri.length) delete baru.galeri; if (baru.foto) for (const k of ['cetak', 'tinta', 'tulisan']) delete baru[k];
    const b = $('[data-simpan-produk]'); b.disabled = true; try { await ubah(x => { if (nomorP < 0) x.produk.unshift(baru); else x.produk[nomorP] = baru; }, nomorP < 0 ? 'Produk ditambahkan' : 'Produk tersimpan'); $('#lembar').close(); gambar(); } catch (e) { g.textContent = e.message; b.disabled = false; }
  }
  function tutupLembar() { bacaLembar(); const b = $('#lembar [data-tutup]'); if (JSON.stringify(P) === asalP || b.dataset.yakin) return $('#lembar').close(); b.dataset.yakin = 1; $('#lembar .galat').textContent = 'Perubahan produk ini belum disimpan. Tekan tutup sekali lagi untuk membuangnya.'; $('#lembar .galat').scrollIntoView({ block: 'center' }); }

  /* ---------- Pesanan ----------
     Pembayaran QRIS dan transfer dicocokkan sendiri oleh pemilik toko dengan uang yang masuk */
  let Q = null, saringQ = '', terbuka = '', galatQ = ''; const STATUS = { cek: 'Perlu dicek', baru: 'Belum dibayar', lunas: 'Lunas', kirim: 'Dikirim', batal: 'Dibatalkan' };
  const LANJUT = { baru: [['lunas', 'Tandai lunas'], ['batal', 'Batalkan']], cek: [['lunas', 'Tandai lunas'], ['batal', 'Batalkan']], lunas: [['kirim', 'Tandai dikirim'], ['cek', 'Belum lunas']], kirim: [['lunas', 'Belum dikirim']], batal: [['cek', 'Buka lagi']] };
  const waktu = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  function contohPesanan() {
    const p = C.produk.filter(x => !x.habis), j = 36e5, buat = (id, status, nama, alamat, l, jam, unik) => { const barang = l.filter(x => p[x[0]]).map(x => ({ nama: p[x[0]].nama, ukuran: x[1], jumlah: x[2], harga: p[x[0]].harga })), subtotal = barang.reduce((a, x) => a + x.harga * x.jumlah, 0); return { id, status, cara: 'transfer', nama, wa: '6281234567890', alamat, catatan: '', barang, subtotal, ongkir: 15000, unik, total: subtotal + 15000 + unik, dibuat: Date.now() - jam * j, bukti: false }; };
    return [buat('K7MQ2X', 'cek', 'Contoh Satu', 'Jl. Contoh No. 1, Bandung', [[0, 'M', 1], [1, 'L', 1]], .4, 218), buat('R4TW9A', 'baru', 'Contoh Dua', 'Jl. Contoh No. 2, Sleman', [[2, 'S', 1]], 2, 47), buat('H3NC6P', 'lunas', 'Contoh Tiga', 'Jl. Contoh No. 3, Depok', [[1, 'XL', 2]], 20, 305), buat('B8VD5J', 'kirim', 'Contoh Empat', 'Jl. Contoh No. 4, Malang', [[3, 'M', 1]], 44, 162)];
  }
  async function muatPesanan() { try { const l = (await S.pesanan()).pesanan; if (!CONTOH || !Q) Q = l; galatQ = ''; } catch (e) { galatQ = e.message; if (e.status === 401) return mulai(); } const n = (Q || []).filter(p => p.status === 'cek').length, i = $('[data-tab=pesanan] i'); if (i) { i.hidden = !n; i.textContent = n; } if (tab === 'pesanan' && C) gambarPesanan($('main')); }
  function gambarPesanan(M) {
    const b = C.bayar, siap = b.qris || (b.rekening || []).length || b.midtrans, jumlah = s => Q.filter(p => p.status === s).length;
    if (!Q || !Q.length) { M.innerHTML = `<div class="kop"><h1>Pesanan</h1></div><div class="kosong"><p>${galatQ ? aman(galatQ) : !Q ? 'Memuat pesanan.' : siap ? 'Belum ada pesanan. Pesanan yang dibayar lewat QRIS atau transfer akan muncul di sini.' : 'Belum ada pesanan. Pasang QRIS atau nomor rekening supaya pembeli bisa membayar langsung di toko, tidak perlu menunggu balasan WhatsApp.'}</p>${siap || !Q ? '' : '<button class="tombol" data-tab="toko" data-ke="bayar">Pasang pembayaran</button>'}</div>`; return; }
    if (saringQ && !jumlah(saringQ)) saringQ = ''; const l = Q.filter(p => !saringQ || p.status === saringQ);
    M.innerHTML = `<div class="kop"><div><h1>Pesanan</h1><p>${jumlah('cek') ? `${jumlah('cek')} menunggu dicek` : 'Tidak ada yang perlu dicek'}</p></div><button class="taut" data-segarkan>Muat ulang</button></div><div class="keping saring-q">${[['', 'Semua'], ...Object.entries(STATUS).filter(x => jumlah(x[0]))].map(x => `<button data-saring-q="${x[0]}" aria-pressed="${saringQ === x[0]}">${x[1]} ${x[0] ? jumlah(x[0]) : Q.length}</button>`).join('')}</div><div class="pesanan">${l.map(p => `<details data-id="${p.id}"${terbuka === p.id ? ' open' : ''}><summary><span class="p-nama"><b>${aman(p.nama)}</b><span>${p.id}, ${waktu(p.dibuat)}</span></span><span class="p-status ${p.status}">${STATUS[p.status]}</span><span class="h">${rp(p.total)}</span></summary><div class="p-isi"><div>
<ul>${p.barang.map(x => `<li><span>${aman(x.nama)}${x.ukuran ? ', ' + aman(x.ukuran) : ''} x${x.jumlah}</span><span>${rp(x.harga * x.jumlah)}</span></li>`).join('')}${p.ongkir ? `<li><span>Ongkir${p.kurir ? ' ' + aman(p.kurir) : ''}</span><span>${rp(p.ongkir)}</span></li>` : ''}${p.unik ? `<li><span>Kode unik</span><span>${rp(p.unik)}</span></li>` : ''}<li><b>Total</b><b>${rp(p.total)}</b></li></ul><p><b>${aman(p.nama)}</b><br>${aman(p.alamat).replace(/\n/g, '<br>')}</p>${p.catatan ? `<p>Catatan: ${aman(p.catatan)}</p>` : ''}<a class="taut" target="_blank" rel="noopener" href="https://wa.me/${aman(p.wa)}?text=${encodeURIComponent(`Halo ${p.nama}, ini ${C.nama} soal pesanan ${p.id} sebesar ${rp(p.total)}.`)}">WhatsApp ${aman(p.wa.replace(/^62/, '0'))}</a></div>
<div class="p-bukti">${p.bukti ? `<a href="api/bukti/${p.id}" target="_blank" rel="noopener"><img src="api/bukti/${p.id}" alt="Bukti bayar ${p.id}" loading="lazy"></a>` : p.cara === 'midtrans' ? '<p class="catat">Dibayar lewat Midtrans. Statusnya berubah sendiri begitu lunas.</p>' : p.cara === 'wa' ? '<p class="catat">Dipesan lewat WhatsApp. Kabari cara bayarnya di sana, lalu tandai lunas setelah uangnya masuk.</p>' : `<p class="catat">${p.lewat ? `Memilih bayar lewat ${aman(p.lewat)}. ` : ''}${p.status === 'baru' ? 'Pembeli belum menekan "Saya sudah bayar".' : 'Pembeli tidak melampirkan bukti.'} Cari uang masuk sebesar <b>${rp(p.total)}</b> di mutasimu.</p>`}</div>
<div class="p-aksi">${LANJUT[p.status].map((a, n) => `<button class="${n ? 'taut' : 'tombol'}${a[0] === 'batal' ? ' bahaya' : ''}" data-tandai="${a[0]}" data-id="${p.id}">${a[1]}</button>`).join('')}</div></div></details>`).join('')}</div>`;
  }
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('.pesanan details')) { if (d.open) { terbuka = d.dataset.id; $$('.pesanan details[open]').forEach(x => { if (x !== d) x.open = false; }); } else if (terbuka === d.dataset.id) terbuka = ''; } }, true);
  setInterval(() => { if (C && !document.hidden && !CONTOH && !terbuka) muatPesanan(); }, 60000);

  /* ---------- Toko ---------- */
  const ambil = (o, j) => j.split('.').reduce((a, k) => a == null ? a : a[k], o), taruh = (o, j, v) => { const p = j.split('.'), a = p.pop(); p.reduce((x, k) => x[k] = x[k] || {}, o)[a] = v; };
  const teks = (l, j, a = '') => `<label>${l}<input data-j="${j}" value="${aman(ambil(D, j))}" ${a}></label>`, luas = (l, j) => `<label>${l}<textarea data-j="${j}">${aman(ambil(D, j))}</textarea></label>`, daftar = (l, j, a, v) => `<label>${l}${a === 'baris' ? `<textarea data-baris="${j}">${aman(v)}</textarea>` : `<input data-koma="${j}" value="${aman(v)}">`}</label>`;
  const gambarSatu = (l, j, logo, saran) => { const f = ambil(D, j); return `<div class="gambar-satu${logo ? ' logo' : ''}"><div class="bingkai" data-bingkai="${j}">${f ? `<img class="foto" src="${aman(f)}" alt="">` : ''}</div><div><p>${l}</p>${saran ? `<p class="catat">${saran}</p>` : ''}<div class="pilih"><label class="unggah taut">${f ? 'Ganti foto' : 'Unggah foto'}<input type="file" accept="image/*" data-satu="${j}"></label>${f ? `<button type="button" class="taut" data-buang="${j}">Hapus</button>` : ''}</div></div></div>`; };
  const rekening = () => (D.bayar.rekening || []).map((r, i) => `<div class="rek"><label>Bank atau dompet digital<input data-j="bayar.rekening.${i}.bank" maxlength="40" placeholder="Misalnya: BCA" value="${aman(r.bank)}"></label><label>Nomor<input data-j="bayar.rekening.${i}.nomor" maxlength="30" inputmode="numeric" value="${aman(r.nomor)}"></label><label>Nama pemilik<input data-j="bayar.rekening.${i}.nama" maxlength="60" value="${aman(r.nama)}"></label><button type="button" class="x" data-buang-rek="${i}" aria-label="Hapus rekening">${SILANG}</button></div>`).join('');
  /* Ongkir otomatis: pemilik toko memasang API key api.co.id miliknya, atau berlangganan lewat Wfactory */
  const KURIR = { jne: 'JNE', jnt: 'J&T Express', sicepat: 'SiCepat', anteraja: 'AnterAja', ninja: 'Ninja Xpress', idexpress: 'ID Express', lion: 'Lion Parcel', sap: 'SAP Express', paxel: 'Paxel', jntcargo: 'J&T Cargo' }, BIASA = Object.keys(KURIR).filter(k => k !== 'jntcargo');
  let W = null, asalBaru = null; const luar = (u, t) => `<a href="${aman(u)}" target="_blank" rel="noopener">${t}</a>`, waBantu = t => W && W.bantuan ? `https://wa.me/${W.bantuan}?text=${encodeURIComponent(t)}` : '';
  async function gambarOngkir(ubahAsal) {
    const k = $('#ongkir'); if (!k) return; try { W = await S.ongkir(); } catch (e) { k.textContent = e.message; return; } if (!$('#ongkir')) return; gambarBantuan();
    const b = C.bayar, nyala = W.aktif && b.otomatis && b.asal, kurir = Array.isArray(b.kurir) && b.kurir.length ? b.kurir : BIASA, tgl = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); asalBaru = null; $('#rata').textContent = nyala ? 'Ongkir cadangan, dipakai kalau tarif kurir sedang tidak bisa dihitung (boleh kosong)' : 'Ongkir rata untuk semua pesanan (boleh kosong)';
    if (!W.tersedia) { k.innerHTML = `<p class="catat">Ongkir bisa dihitung sendiri menurut alamat pembeli, lalu pembeli memilih kurirnya di keranjang.</p>${W.pesanan ? luar(W.pesanan, `Tambah cek ongkir, ${rp(W.harga.ongkir)} sekali bayar`) : ''}`; return; }
    if (nyala && !ubahAsal) {
      const n = Number(W.terpakai) || 0, habis = n >= W.batas;
      k.innerHTML = `<p>Cek ongkir menyala. Paket dikirim dari ${aman(b.asal.nama)}.</p><div class="kuota${habis ? ' habis' : ''}"><i style="--n:${Math.min(1, n / W.batas)}"></i><span>${n.toLocaleString('id-ID')} dari ${W.batas.toLocaleString('id-ID')} cek ongkir terpakai bulan ini</span></div>${W.langgan ? `<p class="catat">Langganan berlaku sampai ${tgl(W.sampai)}. ${W.pesanan ? luar(W.pesanan, 'Perpanjang') : ''}</p>` : `<p class="catat">${habis ? 'Jatah gratis bulan ini habis dan kembali tanggal 1.' : 'Alamat dan berat yang sama dalam sehari dihitung satu kali. Jatah gratis kembali tiap tanggal 1.'}${W.pesanan && W.harga.langganan ? ' Tokomu ramai? ' + luar(W.pesanan, `Naikkan ke 10.000 cek, ${rp(W.harga.langganan)} per bulan`) + '.' : ''}</p>`}
<fieldset><legend>Kurir yang ditawarkan</legend><div class="keping">${Object.entries(KURIR).map(x => `<button type="button" data-kurir="${x[0]}" aria-pressed="${kurir.includes(x[0])}">${aman(x[1])}</button>`).join('')}</div></fieldset><p class="catat">Berat tiap produk diatur di menu Produk. Kalau kosong, dihitung 250 gram.</p><div class="pilih"><button type="button" class="taut" data-ubah-asal>Ubah kecamatan asal</button><button type="button" class="taut bahaya" data-lepas-ongkir>Matikan</button></div>`; return;
    }
    const perlu = !W.langgan && !W.punya && !(CONTOH && W.aktif);
    k.innerHTML = `${perlu ? `<ol class="langkah"><li>${luar('https://dashboard.api.co.id/register', 'Daftar gratis di api.co.id')}. Jatahnya 1.000 cek ongkir per bulan.</li><li>Salin API key dari dasbornya, lalu tempel di bawah.</li><li>Pilih kecamatan tempat kamu mengirim paket.</li></ol>` : '<p class="catat">Pilih kecamatan tempat kamu mengirim paket.</p>'}<form id="form-ongkir">${perlu ? '<label>API key api.co.id<input type="password" name="kunci" autocomplete="off" required></label>' : ''}<div class="daerah">${kolomDaerah()}</div><button class="tombol">${nyala ? 'Simpan kecamatan asal' : 'Nyalakan cek ongkir'}</button><p class="galat" role="alert"></p></form>${waBantu('') ? `<p class="catat">Bingung? ${luar(waBantu(`Halo Wfactory, saya perlu bantuan memasang cek ongkir di toko ${C.nama}.`), 'Kami bantu lewat WhatsApp')}, gratis.</p>` : ''}`;
    pasangDaerah($('#ongkir .daerah'), a => { asalBaru = a; }).catch(() => { const g = $('#ongkir .galat'); if (g) g.textContent = 'Daftar daerah gagal dimuat. Muat ulang halaman ini.'; });
  }
  // Bantuan pengajuan Midtrans gratis untuk semua pemilik dasbor
  function gambarBantuan() { const e = $('#bantu-mid'), u = waBantu(`Halo Wfactory, saya mau dibantu mengajukan akun Midtrans untuk toko ${C.nama}.`); if (e) e.innerHTML = `Belum punya akun? ${luar('https://midtrans.com', 'Daftar di Midtrans')} dengan KTP dan NPWP. ${u ? `${luar(u, 'Kami bantu pengajuannya lewat WhatsApp')}, gratis.` : W && W.pesanan ? `Kami bantu pengajuannya gratis, hubungi lewat ${luar(W.pesanan, 'halaman pesananmu')}.` : ''} Yang memutuskan diterima atau tidak adalah Midtrans.`; }
  async function gambarMidtrans() {
    const k = $('#midtrans'); if (!k) return; let m; try { m = await S.midtrans(); } catch (e) { k.textContent = e.message; return; }
    k.innerHTML = m.aktif ? `<p>Midtrans terpasang${m.uji ? ' dalam mode uji. Pembayaran di mode ini tidak sungguhan.' : '. Pesanan yang dibayar lewat sini lunas sendiri.'}</p><button type="button" class="taut bahaya" data-lepas-mid>Lepas Midtrans</button>` : `<p class="catat">Kalau kamu punya akun Midtrans sendiri, pembeli bisa membayar online dan pesanannya lunas tanpa dicek. Tempel Server Key dari dasbor Midtrans, menu Pengaturan, Access Keys.</p><p class="catat" id="bantu-mid"></p><form id="kunci-mid"><label>Server Key<input type="password" name="kunci" autocomplete="off" required></label><button class="tombol">Pasang Midtrans</button><p class="galat" role="alert"></p></form>`; gambarBantuan();
  }
  // Tanda Midtrans dan ongkir ikut disimpan di isi toko supaya pilihannya muncul di keranjang. Perubahan lain yang belum disimpan tetap menunggu
  async function setelBayar(x, pesan) {
    await ubah(b => { b.bayar = { ...b.bayar, ...x }; }, pesan); const a = JSON.parse(acuan); a.bayar = { ...a.bayar, ...x }; acuan = JSON.stringify(a); D.bayar = { ...D.bayar, ...x }; tandai();
  }
  const setelMidtrans = aktif => setelBayar({ midtrans: aktif }, aktif ? 'Midtrans terpasang' : 'Midtrans dilepas');
  function gambarToko(M) {
    const A = arahan(), b = (j, i) => `<section class="bagian"><h2>${j}</h2><div>${i}</div></section>`;
    M.innerHTML = `<div class="kop"><h1>Toko</h1></div>` + b('Nama dan logo', teks('Nama toko', 'nama', 'maxlength="40"') + teks('Slogan', 'tagline', 'maxlength="90"') + gambarSatu('Logo', 'logo', true)) + b('Pesanan dan kontak', teks('Nomor WhatsApp untuk pesanan', 'wa', 'inputmode="tel"') + teks('Instagram', 'instagram') + teks('TikTok', 'tiktok') + teks('Tautan marketplace', 'marketplace', 'placeholder="https://"') + teks('Alamat', 'alamat') + teks('Jam buka', 'jam'))
      + b('<span id="bayar">Pembayaran</span>', `<p class="catat">Uang pembeli langsung masuk ke QRIS atau rekeningmu. Isi salah satu atau keduanya, lalu cocokkan uang yang masuk di menu Pesanan.</p>` + gambarSatu('Gambar QRIS', 'bayar.qris', true) + (D.bayar.qris ? teks('Nama yang muncul di QRIS', 'bayar.atasNama', 'maxlength="60"') : '') + `<div class="reks">${rekening()}${(D.bayar.rekening || []).length < 6 ? '<button type="button" class="taut" data-tambah-rek>Tambah rekening</button>' : ''}</div>` + `<div id="midtrans"></div>`)
      + b('<span id="kirim">Ongkir</span>', `<div id="ongkir"></div><label><span id="rata">Ongkir rata untuk semua pesanan (boleh kosong)</span><span class="uang"><input data-uang="bayar.ongkir" inputmode="numeric" value="${D.bayar.ongkir ? Number(D.bayar.ongkir).toLocaleString('id-ID') : ''}"></span></label>`)
      + b('Pembuka', (A.sampul ? gambarSatu('Foto sampul', 'hero.foto', false, A.sampul) : '') + teks('Judul besar', 'hero.judul', 'maxlength="80"') + luas('Kalimat pembuka', 'hero.teks') + teks('Tulisan tombol', 'hero.tombol', 'maxlength="30"')) + (A.spanduk ? b('Spanduk kedua', gambarSatu('Foto spanduk', 'banner.foto', false, A.spanduk) + teks('Judul', 'banner.judul', 'maxlength="60"') + luas('Kalimat', 'banner.teks') + teks('Tulisan tombol', 'banner.tombol', 'maxlength="30"')) : '')
      + b('Tentang toko', (A.tentang ? gambarSatu('Foto', 'tentang.foto', false, A.tentang) : '') + teks('Judul', 'tentang.judul') + luas('Cerita', 'tentang.teks')) + b('Lainnya', daftar('Pengumuman, satu per baris', 'pengumuman', 'baris', (D.pengumuman || []).join('\n')) + daftar('Ukuran yang biasa dijual, pisahkan dengan koma', 'ukuran', 'koma', (D.ukuran || []).join(', ')) + (C.desain === 'rilis' ? `<label>Waktu rilis (WIB)<input type="datetime-local" data-rilis value="${D.rilis ? new Date(Date.parse(D.rilis) + 252e5).toISOString().slice(0, 16) : ''}"></label>` : '') + `<label class="sakelar"><input type="checkbox" data-wa${D.tombolWa === false ? '' : ' checked'}>Tampilkan tombol WhatsApp di pojok layar</label>`)
      + (CONTOH ? '' : b('Kata sandi', `<form id="ganti" style="display:grid;gap:22px;justify-items:start">${namaAkun}${kolomSandi('Kata sandi sekarang', 'lama', 'current-password')}${kolomSandi('Kata sandi baru', 'baru', 'new-password')}<button class="tombol">Ganti kata sandi</button><p class="galat" role="alert"></p></form><button class="taut" data-keluar style="justify-self:start">Keluar dari dasbor</button>`)); gambarMidtrans(); gambarOngkir();
  }

  /* ---------- Tampilan ---------- */
  const TEMA = { Hitam: { latar: '#0a0a0a', teks: '#ffffff', aksen: '#ffffff', kedua: '#2a2a2a' }, Putih: { latar: '#ffffff', teks: '#0a0a0a', aksen: '#0a0a0a', kedua: '#e0e0e0' } }; // sama dengan palet Arus di public/data.js
  const temaIni = n => Object.entries(TEMA[n]).every(([k, v]) => (D.warna[k] || '').toLowerCase() === v), tandaiTema = () => $$('[data-tema]').forEach(x => x.setAttribute('aria-pressed', temaIni(x.dataset.tema)));
  function gambarRupa(M) {
    if (!$('#semua-huruf')) document.head.insertAdjacentHTML('beforeend', `<link id="semua-huruf" rel="stylesheet" href="https://fonts.googleapis.com/css2?${Object.values(HURUF).map(h => 'family=' + h[0].replace(/ /g, '+')).join('&')}&display=swap">`);
    M.innerHTML = `<div class="kop"><h1>Tampilan</h1></div><div class="rupa"><div class="kiri">${desainku() === 'arus' ? `<section><h2>Tema</h2><div class="keping">${Object.keys(TEMA).map(n => `<button data-tema="${n}" aria-pressed="${temaIni(n)}">${n}</button>`).join('')}</div></section>` : ''}<section><h2>Warna</h2><div class="warna">${[['latar', 'Latar'], ['teks', 'Teks'], ['aksen', 'Utama'], ['kedua', 'Kedua']].map(w => `<label>${w[1]}<input type="color" data-j="warna.${w[0]}" value="${aman(D.warna[w[0]] || '#ffffff')}"></label>`).join('')}</div><p class="catat" id="kontras"></p></section><section><h2>Huruf</h2><div class="huruf">${Object.entries(HURUF).map(([k, h]) => { const n = h[0].split(':')[0]; return `<button data-huruf="${k}" aria-pressed="${D.huruf === k}" style="font-family:'${n}'">${n}</button>`; }).join('')}</div></section><section><h2>Gerak</h2><div class="keping">${[['penuh', 'Penuh'], ['halus', 'Halus'], ['mati', 'Tanpa gerak']].map(g => `<button data-gerak="${g[0]}" aria-pressed="${(D.animasi || 'penuh') === g[0]}">${g[1]}</button>`).join('')}</div></section></div><div class="layar"><iframe title="Pratinjau toko" src="./?pratinjau"></iframe></div></div>`; ukur(); kontras();
  }
  const kirim = () => { const f = $('.layar iframe'); if (f) f.contentWindow.postMessage({ tipe: 'wf-isi', isi: { ...D, produk: C.produk } }, location.origin); };
  function ukur() { const l = $('.layar'); if (!l) return; const f = $('iframe', l), w = l.clientWidth < 620 ? 390 : 1280, s = l.clientWidth / w; f.style.cssText = `width:${w}px;height:${l.clientHeight / s}px;transform:scale(${s})`; }
  addEventListener('resize', ukur); addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.tipe === 'wf-siap') kirim(); });
  function kontras() { const t = h => { const n = parseInt((h || '#000000').slice(1), 16), f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); }, a = t(D.warna.latar), b = t(D.warna.teks), k = $('#kontras'); if (k) k.textContent = (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5 ? 'Warna teks terlalu mirip dengan latar, jadi tulisannya sulit dibaca.' : ''; }

  /* ---------- Kejadian ---------- */
  document.addEventListener('click', async e => {
    const t = e.target.closest('button,a,[data-buka]'); if (e.target.id === 'lembar') return tutupLembar(); if (e.target.id === 'panduan') return e.target.close(); if (!t) return; const d = t.dataset;
    if ('panduan' in d) { const p = $('#panduan'); p.innerHTML = `<header><h2>Foto untuk tokomu</h2><button type="button" class="x" data-tutup-panduan aria-label="Tutup">${SILANG}</button></header><div class="pd-isi">${window.Panduan.isi(desainku(), 'dasbor')}</div>`; p.showModal(); p.scrollTop = 0; return; } if ('tutupPanduan' in d) return $('#panduan').close();
    if (d.tab) { tab = d.tab; gambar(); if (tab === 'pesanan') muatPesanan(); if (d.ke) $('#' + d.ke).scrollIntoView({ block: 'center' }); else scrollTo(0, 0); }
    else if ('segarkan' in d) { t.disabled = true; await muatPesanan(); } else if ('saringQ' in d) { saringQ = d.saringQ; gambarPesanan($('main')); }
    else if (d.tandai) { if (d.tandai === 'batal' && !d.yakin) { d.yakin = 1; t.textContent = 'Yakin? Tekan sekali lagi'; return; } t.disabled = true; try { await S.tandai(d.id, d.tandai); Q.find(p => p.id === d.id).status = d.tandai; kabar(CONTOH ? 'Berubah di contoh ini saja' : 'Pesanan ' + d.id + ': ' + STATUS[d.tandai].toLowerCase()); terbuka = ''; gambarPesanan($('main')); await muatPesanan(); } catch (x) { kabar(x.message); t.disabled = false; } }
    else if ('tambahRek' in d) { (D.bayar.rekening = D.bayar.rekening || []).push({ bank: '', nomor: '', nama: '' }); const y = scrollY; gambar(); scrollTo(0, y); $$('.rek').at(-1).querySelector('input').focus({ preventScroll: true }); } else if (d.buangRek) { D.bayar.rekening.splice(Number(d.buangRek), 1); const y = scrollY; gambar(); scrollTo(0, y); }
    else if ('ubahAsal' in d) gambarOngkir(true); else if ('lepasOngkir' in d) { t.disabled = true; try { await setelBayar({ otomatis: false, ...(CONTOH ? { asal: null } : {}) }, 'Cek ongkir dimatikan'); } catch (x) { /* pesan sudah tampil */ } gambarOngkir(); }
    else if (d.kurir) { const l = $$('[data-kurir]').filter(x => (x === t) !== (x.getAttribute('aria-pressed') === 'true')).map(x => x.dataset.kurir); if (!l.length) return kabar('Minimal satu kurir harus ditawarkan.'); t.setAttribute('aria-pressed', l.includes(d.kurir)); setelBayar({ kurir: l }).catch(() => gambarOngkir()); }
    else if ('lepasMid' in d) { t.disabled = true; try { await S.pasangMidtrans(''); await setelMidtrans(false); } catch (x) { kabar(x.message); } gambarMidtrans(); } else if ('baru' in d) bukaLembar(-1); else if (d.buka) bukaLembar(Number(d.buka)); else if ('tutup' in d) tutupLembar();
    else if (d.utama) { bacaLembar(); P.album.unshift(P.album.splice(Number(d.utama), 1)[0]); gambarAlbum(); } else if (d.hapus) { P.album.splice(Number(d.hapus), 1); gambarAlbum(); }
    else if (d.ukuran) { t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); const l = $$('#lembar [data-ukuran][aria-pressed=true]').map(x => x.dataset.ukuran); if (JSON.stringify(l) === JSON.stringify(C.ukuran)) delete P.ukuran; else P.ukuran = l; }
    else if ('hapusProduk' in d) { if (!d.yakin) { d.yakin = 1; t.textContent = 'Yakin? Tekan sekali lagi'; return; } t.disabled = true; try { await ubah(b => b.produk.splice(nomorP, 1), 'Produk dihapus'); $('#lembar').close(); gambar(); } catch (x) { t.disabled = false; } }
    else if ('batal' in d) { D = salin(C); gambar(); } else if ('simpan' in d) { if (!String(D.nama || '').trim()) return kabar('Nama toko masih kosong.'); D.bayar.rekening = (D.bayar.rekening || []).filter(r => r.bank || r.nomor || r.nama); if (D.bayar.rekening.some(r => !r.bank || !/\d{5}/.test(String(r.nomor).replace(/\D/g, '')) || !r.nama)) return kabar('Lengkapi nama bank, nomor, dan nama pemilik rekening.'); t.disabled = true; try { const b = salin(D); await ubah(x => { const p = x.produk; Object.keys(x).forEach(k => delete x[k]); Object.assign(x, b, { produk: p }); }); acuan = tanpaProduk(C); D = salin(C); $('.nama').textContent = C.nama; } catch (x) { /* pesan sudah tampil */ } t.disabled = false; tandai(); }
    else if (d.buang) { taruh(D, d.buang, ''); gambar(); } else if (d.tema) { D.warna = { ...D.warna, ...TEMA[d.tema] }; $$('[data-j^="warna."]').forEach(i => i.value = D.warna[i.dataset.j.slice(6)]); tandaiTema(); kontras(); kirim(); tandai(); } else if (d.huruf) { D.huruf = d.huruf; $$('[data-huruf]').forEach(x => x.setAttribute('aria-pressed', x === t)); kirim(); tandai(); } else if (d.gerak) { D.animasi = d.gerak; $$('[data-gerak]').forEach(x => x.setAttribute('aria-pressed', x === t)); $('.layar iframe').contentWindow.location.reload(); tandai(); }
    else if ('keluar' in d) { await minta('/keluar', 'POST', {}).catch(() => {}); C = D = null; mulai(); }
  });
  document.addEventListener('submit', async e => {
    if (e.target.closest('#lembar')) { e.preventDefault(); return simpanProduk(); }
    if (e.target.id === 'form-ongkir') {
      e.preventDefault(); const g = $('.galat', e.target), b = $('.tombol', e.target), kunci = String(new FormData(e.target).get('kunci') || '').trim(); g.textContent = ''; if (!asalBaru) { g.textContent = 'Pilih kecamatan asalnya dulu.'; return; }
      b.disabled = true; try { if (kunci) await S.pasangOngkir(kunci); await setelBayar({ otomatis: true, asal: asalBaru }, 'Cek ongkir menyala'); await gambarOngkir(); } catch (x) { g.textContent = x.message; b.disabled = false; } return;
    }
    if (e.target.id === 'kunci-mid') { e.preventDefault(); const g = $('.galat', e.target), b = $('.tombol', e.target); g.textContent = ''; b.disabled = true; try { await S.pasangMidtrans(new FormData(e.target).get('kunci').trim()); await setelMidtrans(true); gambarMidtrans(); } catch (x) { g.textContent = x.message; b.disabled = false; } return; } if (e.target.id !== 'ganti') return;
    e.preventDefault(); const f = new FormData(e.target), g = $('.galat', e.target), b = $('.tombol', e.target); g.textContent = ''; b.disabled = true; try { const k = await S.keadaan(), n = garamBaru(); await minta('/sandi', 'POST', { lama: await olah(f.get('lama'), k.garam), garam: n, sandi: await olah(f.get('baru'), n) }); e.target.reset(); kabar('Kata sandi diganti'); } catch (x) { g.textContent = x.message; } b.disabled = false;
  });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset; if (t.closest('.uang')) { const n = angka(t.value); t.value = n ? n.toLocaleString('id-ID') : ''; if (d.uang) { taruh(D, d.uang, n); tandai(); } return; }
    if (t.matches('.cari')) { const q = t.value.toLowerCase(); $$('.daftar li').forEach(li => { const p = C.produk[li.dataset.i]; li.hidden = !(p.nama + ' ' + kategori(p)).toLowerCase().includes(q); }); return; }
    if (t.closest('.tanpa-foto')) { bacaLembar(); if (!P.album.length) $('.album .utama-foto').innerHTML = rupa({ ...P, foto: '' }); rapikan(); return; }
    if (d.j) { taruh(D, d.j, t.value); if (d.j.startsWith('warna')) { tandaiTema(); kontras(); kirim(); } } else if (d.baris) D[d.baris] = t.value.split('\n').map(x => x.trim()).filter(Boolean); else if (d.koma) D[d.koma] = t.value.split(',').map(x => x.trim()).filter(Boolean); else if ('rilis' in d) D.rilis = t.value ? t.value + ':00+07:00' : ''; else return; tandai();
  });
  document.addEventListener('change', async e => {
    const t = e.target, d = t.dataset;
    if ('album' in d) { const punya = P.album.filter(f => !contoh(f)).length + menunggu, l = [...t.files].slice(0, MAKS_FOTO - punya), lebih = t.files.length > l.length, milik = P; bacaLembar(); menunggu += l.length; $('#lembar .galat').textContent = lebih ? `Satu barang memuat paling banyak ${MAKS_FOTO} foto. Sisanya tidak ditambahkan.` : ''; gambarAlbum(); for (const f of l) { try { const u = await unggah(f); catatan.set(u, ukuranAsli); milik.album = [...milik.album.filter(x => !contoh(x)), u]; } catch (x) { if (P === milik) $('#lembar .galat').textContent = x.message; } if (P === milik) { menunggu--; gambarAlbum(); } } return; }
    if (d.satu) { const f = t.files[0]; if (!f) return; const b = $(`[data-bingkai="${d.satu}"]`); b.classList.add('muat'); try { taruh(D, d.satu, await unggah(f, d.satu === 'logo' ? 500 : d.satu === 'bayar.qris' ? 1200 : 1800, /logo|qris/.test(d.satu))); if (tab === 'toko') { const y = scrollY; gambar(); scrollTo(0, y); } } catch (x) { kabar(x.message); b.classList.remove('muat'); } return; }
    if (d.ada) { const i = Number(d.ada), habis = !t.checked; t.closest('li').classList.toggle('redup', habis); t.nextElementSibling.textContent = habis ? 'Habis' : 'Tersedia'; ubah(b => { if (habis) b.produk[i].habis = true; else delete b.produk[i].habis; }, habis ? 'Ditandai habis' : 'Ditandai tersedia').catch(() => gambar()); return; }
    if ('wa' in d) { if (t.checked) delete D.tombolWa; else D.tombolWa = false; tandai(); }
  });
  document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.pegang'), n = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!g || !n) return; e.preventDefault(); const i = Number(g.closest('li').dataset.i); pindah(i, i + n).then(() => { const b = $$('.pegang')[i + n]; if (b) b.focus(); }); });
  $('#lembar').addEventListener('cancel', e => { e.preventDefault(); tutupLembar(); });
  addEventListener('beforeunload', e => { if (kotor() && !CONTOH) e.preventDefault(); });
  mulai();
})();
