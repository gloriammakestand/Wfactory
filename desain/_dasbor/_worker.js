/* Server kecil milik satu toko. Menyajikan isi toko dari database dan melayani dasbor di /kelola/.
   Berjalan di akun Cloudflare pemilik toko. DB = database D1, KUNCI = rahasia dari halaman pesanan Wfactory.
   KODE = kode pesanan, WFACTORY = alamat Wfactory, ONGKIR = 1 kalau paketnya mencakup cek ongkir. */
const JAM = 36e5, LAMA_MASUK = 30 * 24 * JAM, BATAS_ISI = 500000, BATAS_FOTO = 1300000, BATAS_BUKTI = 900000, MAKS_PRODUK = 100, HARI = 24 * JAM;
const TIPE = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

class Galat extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
const enc = new TextEncoder();
const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async s => hex(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s));
const sama = (a, b) => { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let n = 0; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };
const aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Masuk ----------
   Kata sandi diolah dengan PBKDF2 di browser pemilik. Yang sampai ke sini hanya hasilnya, lalu disimpan sebagai hash. */
const ambilSandi = env => env.DB.prepare('SELECT garam, hash FROM sandi WHERE id = 1').first();
const cap = async (env, s, habis) => { const k = await crypto.subtle.importKey('raw', enc.encode(env.KUNCI + s.hash), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode('masuk:' + habis))); };
const kue = (isi, umur) => ({ 'Set-Cookie': `kelola=${isi}; Path=/api; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
const kueMasuk = async (env, s) => { const habis = Date.now() + LAMA_MASUK; return kue(`${habis}.${await cap(env, s, habis)}`, LAMA_MASUK / 1000); };
async function sudahMasuk(req, env, s) {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|; )kelola=(\d{13})\.([0-9a-f]{64})/);
  return !!(s && m && Number(m[1]) > Date.now() && sama(m[2], await cap(env, s, m[1])));
}
async function batasi(req, env) {
  const ip = (await hash('ip' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), kini = Date.now();
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM coba WHERE ip = ? AND waktu > ?').bind(ip, kini - JAM / 4).first()).n >= 10) throw new Galat(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  return () => env.DB.batch([env.DB.prepare('INSERT INTO coba (ip, waktu) VALUES (?, ?)').bind(ip, kini), env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(kini - JAM)]);
}
const olahan = v => { if (!/^[0-9a-f]{64}$/.test(v || '')) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.'); return v; };

async function masuk(req, env) {
  const b = await badan(req), catat = await batasi(req, env), s = await ambilSandi(env);
  if (!s || !sama(await hash(olahan(b.sandi)), s.hash)) { await catat(); throw new Galat(401, 'Kata sandi salah.'); }
  return json({ ok: true }, 200, await kueMasuk(env, s));
}
/* Kata sandi dibuat atau diganti dengan kunci dari halaman pesanan, atau dengan kata sandi lama */
async function gantiSandi(req, env) {
  const b = await badan(req), catat = await batasi(req, env), s = await ambilSandi(env);
  const boleh = b.kunci ? sama(b.kunci, env.KUNCI) : (await sudahMasuk(req, env, s)) && sama(await hash(olahan(b.lama)), s.hash);
  if (!boleh) { await catat(); throw new Galat(401, b.kunci ? 'Tautan ini sudah tidak berlaku. Buka lagi dasbor dari halaman pesananmu.' : 'Kata sandi lama salah.'); }
  if (!/^[0-9a-f]{32}$/.test(b.garam || '')) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.');
  const baru = { garam: b.garam, hash: await hash(olahan(b.sandi)) };
  await env.DB.prepare('INSERT INTO sandi (id, garam, hash) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET garam = excluded.garam, hash = excluded.hash').bind(baru.garam, baru.hash).run();
  return json({ ok: true }, 200, await kueMasuk(env, baru));
}

/* ---------- Isi toko ---------- */
async function badan(req, batas = 4000) {
  const t = await req.text(); if (t.length > batas) throw new Galat(413, 'Isi toko terlalu besar.');
  try { return JSON.parse(t) || {}; } catch (e) { throw new Galat(400, 'Kiriman tidak terbaca.'); }
}
async function isiToko(req, env) {
  const t = await env.DB.prepare('SELECT isi, versi FROM toko WHERE id = 1').first();
  if (t) return { isi: JSON.parse(t.isi), versi: t.versi };
  // Belum pernah diubah dari dasbor, jadi pakai isi saat situs diterbitkan
  const awal = await (await env.ASSETS.fetch(new URL('/config.js', req.url))).text();
  return { isi: JSON.parse(awal.slice(awal.indexOf('{'), awal.lastIndexOf('}') + 1)), versi: 0 };
}
function periksa(isi) {
  if (!isi || typeof isi !== 'object' || Array.isArray(isi)) throw new Galat(400, 'Isi toko tidak terbaca.');
  if (typeof isi.nama !== 'string' || !isi.nama.trim()) throw new Galat(400, 'Nama toko masih kosong.');
  if (!Array.isArray(isi.produk) || isi.produk.some(p => !p || typeof p !== 'object' || typeof p.nama !== 'string' || !p.nama.trim())) throw new Galat(400, 'Ada produk yang belum diberi nama.');
  if (isi.produk.length > MAKS_PRODUK) throw new Galat(400, `Produk maksimal ${MAKS_PRODUK}.`);
  const s = JSON.stringify(isi); if (s.includes('data:image/')) throw new Galat(400, 'Ada foto yang belum selesai diunggah.');
  if (s.length > BATAS_ISI) throw new Galat(413, 'Isi toko terlalu besar.'); return s;
}
async function simpanIsi(req, env, ctx) {
  const b = await badan(req, BATAS_ISI * 1.1), s = periksa(b.isi), kini = Date.now();
  // Hanya tersimpan kalau belum ada perangkat lain yang menyimpan lebih dulu
  const r = await env.DB.prepare('INSERT INTO toko (id, isi, versi, diubah) VALUES (1, ?1, 1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?1, versi = versi + 1, diubah = ?2 WHERE versi = ?3 RETURNING versi').bind(s, kini, Number(b.versi) || 0).first();
  if (!r) throw new Galat(409, 'Toko baru saja diubah dari perangkat lain. Muat ulang halaman supaya perubahan itu tidak hilang.');
  ctx.waitUntil(bersihkan(env, s, kini).catch(e => console.error(e)));
  return json({ versi: r.versi });
}
// Foto yang sudah sehari tidak dipakai produk mana pun dihapus
async function bersihkan(env, isi, kini) {
  const l = (await env.DB.prepare('SELECT id FROM foto WHERE dibuat < ?').bind(kini - 24 * JAM).all()).results.filter(f => !isi.includes(f.id)).slice(0, 50);
  if (l.length) await env.DB.batch(l.map(f => env.DB.prepare('DELETE FROM foto WHERE id = ?').bind(f.id)));
}

/* ---------- Foto ---------- */
const jenisFoto = b => b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e ? 'image/png' : String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP' ? 'image/webp' : '';
async function bacaFoto(req, batas) {
  if (Number(req.headers.get('Content-Length') || 0) > batas) throw new Galat(413, 'Foto terlalu besar.');
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length > batas) throw new Galat(413, 'Foto terlalu besar.'); if (!b.length) return null;
  const tipe = jenisFoto(b); if (!tipe) throw new Galat(400, 'File itu bukan foto JPG, PNG, atau WebP.');
  let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return { b, tipe, isi: btoa(s) };
}
const kirimFoto = (f, simpan) => new Response(Uint8Array.from(atob(f.isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': f.tipe, 'Cache-Control': simpan, 'X-Content-Type-Options': 'nosniff' } });
async function unggahFoto(req, env) {
  const f = await bacaFoto(req, BATAS_FOTO); if (!f) throw new Galat(400, 'File itu bukan foto JPG, PNG, atau WebP.'); const { b, tipe } = f;
  const id = (await hash(b)).slice(0, 32);
  await env.DB.prepare('INSERT INTO foto (id, tipe, isi, dibuat) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (id) DO UPDATE SET dibuat = ?4').bind(id, tipe, f.isi, Date.now()).run();
  return json({ alamat: `foto/u/${id}.${TIPE[tipe]}` }, 201);
}
async function lihatFoto(req, url, env, ctx) {
  const id = (url.pathname.match(/^\/foto\/u\/([0-9a-f]{32})\.(webp|jpg|png)$/) || [])[1], kosong = () => new Response('Foto tidak ditemukan', { status: 404, headers: { 'Cache-Control': 'no-store' } }); if (!id) return kosong();
  const kunci = new Request(url.origin + url.pathname), ada = await caches.default.match(kunci); if (ada) return ada;
  const f = await env.DB.prepare('SELECT tipe, isi FROM foto WHERE id = ?').bind(id).first(); if (!f) return kosong();
  const r = kirimFoto(f, 'public, max-age=31536000, immutable');
  ctx.waitUntil(caches.default.put(kunci, r.clone())); return r;
}

/* ---------- Pesanan ----------
   Transfer: pembeli membayar ke QRIS atau rekening milik toko dengan jumlah berkode unik. Pemilik mencocokkannya dengan uang masuk, lalu menandai lunas.
   WhatsApp: toko yang belum memasang cara bayar tetap mencatat pesanannya, lalu cara bayarnya dibicarakan di WhatsApp.
   Midtrans: hanya kalau pemilik toko memasang kunci Midtrans miliknya. Lunasnya dicatat sendiri.
   Status: baru, cek (pembeli bilang sudah bayar), lunas, kirim, batal. */
const STATUS = ['baru', 'cek', 'lunas', 'kirim', 'batal'], KOLOM = 'id, kunci, status, cara, subtotal, ongkir, unik, total, bayar, dicek, dibuat';
const tulisan = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n), uang = v => Math.max(0, Math.round(Number(v) || 0));
/* ---------- Ongkir otomatis ----------
   Tarif diambil dari api.co.id memakai API key milik pemilik toko, yang jatah gratisnya terbatas per bulan, atau lewat Wfactory selama ia berlangganan.
   Supaya hemat, tarif disimpan sehari. Kalau layanannya gangguan, dipakai tarif lama yang tersimpan, lalu ongkir rata, dan terakhir pembeli diarahkan ke WhatsApp. */
const APICOID = 'https://use.api.co.id/courier', BERAT = 250;
const KURIR = { jne: 'JNE', jnt: 'J&T Express', jntcargo: 'J&T Cargo', sicepat: 'SiCepat', anteraja: 'AnterAja', ninja: 'Ninja Xpress', idexpress: 'ID Express', lion: 'Lion Parcel', sap: 'SAP Express', paxel: 'Paxel' };
// Nama kurir dari layanan ditulis bermacam-macam, misalnya "JNT Express" atau "J&T Express"
const kenali = n => { const s = String(n || '').toLowerCase().replace(/[^a-z]/g, ''); return /^jn?t/.test(s) ? (s.includes('cargo') ? 'jntcargo' : 'jnt') : s.startsWith('idx') ? 'idexpress' : Object.keys(KURIR).find(k => s.startsWith(k)) || ''; };
/* Hak toko. Naik paket atau berlangganan sesudah terbit cukup dibaca dari Wfactory dan diingat di sini, jadi situsnya tidak perlu diterbitkan ulang.
   Kalau Wfactory tidak bisa dihubungi, dipakai hak yang terakhir diketahui. */
async function hak(env, umur = 6 * JAM) {
  const kini = Date.now(), lama = await bacaRahasia(env, 'hak') || {}; let h = lama;
  if (lama.sampai < kini && kini - lama.sampai < 3 * HARI) umur = Math.min(umur, JAM / 6); // baru habis, mungkin sedang diperpanjang
  if (env.WFACTORY && env.KODE && kini - (lama.dicek || 0) > umur) {
    const r = await fetch(env.WFACTORY + '/api/toko/hak', { headers: { 'X-Toko': `${env.KODE}.${env.KUNCI}` }, signal: AbortSignal.timeout(5000) }).catch(() => null), d = r && r.ok ? await r.json().catch(() => null) : null;
    h = d ? { ...d, dicek: kini } : { ...lama, dicek: kini - umur + JAM / 6 }; await simpanRahasia(env, 'hak', h);
  }
  return { ...h, ongkir: env.ONGKIR === '1' || !!h.ongkir, langgan: (h.sampai || 0) > kini };
}
const pakaiOngkir = async (env, C) => { if (!(C.bayar && C.bayar.otomatis && C.bayar.asal && kodeKec(C.bayar.asal.kode))) return null; const h = await hak(env); return h.ongkir ? h : null; };
const bulanIni = () => new Date(Date.now() + 252e5).toISOString().slice(0, 7), kodeKec = v => { const s = String(v || '').replace(/\D/g, ''); return s.length === 6 ? s : ''; };
let WILAYAH = null;
async function namaWilayah(url, env, kode) {
  if (!WILAYAH) WILAYAH = await (await env.ASSETS.fetch(new URL('/wilayah.json', url))).json(); const cari = (l, id) => ((l || []).find(x => x[0].replace(/\D/g, '') === id) || [])[1], p = kode.slice(0, 2), t = kode.slice(0, 4);
  const kec = cari(WILAYAH.districts[`${p}.${t.slice(2)}`], kode); return kec ? `Kec. ${kec}, ${cari(WILAYAH.regencies[p], t)}, ${cari(WILAYAH.provinces[''], p)}` : '';
}
async function mintaTarif(env, h, asal, tujuan, gram) {
  if (h.langgan) {
    const r = await fetch(env.WFACTORY + '/api/toko/tarif', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Toko': `${env.KODE}.${env.KUNCI}` }, body: JSON.stringify({ asal, tujuan, gram }), signal: AbortSignal.timeout(9000) }).catch(() => null), d = r && r.ok ? await r.json().catch(() => null) : null;
    if (d) return rapikanTarif(d.rates); console.error('langganan ongkir', r && r.status);
  }
  const r = await bacaRahasia(env, 'ongkir'); if (!r) throw new Error('API key ongkir belum dipasang');
  const j = await fetch(`${APICOID}/v2/rates?origin_district_code=${asal}&destination_district_code=${tujuan}&weight=${gram / 1000}`, { headers: { 'x-api-co-id': r.kunci, Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }), d = await j.json().catch(() => ({}));
  if (!j.ok || d.is_success === false) throw new Error(`api.co.id ${j.status} ${String(d.error || d.message || '').slice(0, 120)}`);
  await env.DB.prepare('INSERT INTO pakai (bulan, n) VALUES (?, 1) ON CONFLICT (bulan) DO UPDATE SET n = n + 1').bind(bulanIni()).run(); return rapikanTarif(d.data && d.data.rates);
}
// normal_price adalah tarif resmi kurir. price bisa berupa harga potongan mitra, jadi hanya cadangan
const rapikanTarif = l => (Array.isArray(l) ? l : []).map(x => ({ kurir: kenali(x.courier_name || x.courier_code), layanan: tulisan(x.service_code || x.service_name, 20), lama: String(x.etd || '').match(/\d+/g)?.slice(0, 2).join(' sampai ') || '', harga: uang(x.normal_price) || uang(x.price) })).filter(x => x.kurir && x.layanan && x.harga);
async function daftarTarif(req, env, h, C, barang, tujuan) {
  const asal = kodeKec(C.bayar.asal.kode), kini = Date.now(), pilih = Array.isArray(C.bayar.kurir) && C.bayar.kurir.length ? C.bayar.kurir : Object.keys(KURIR).filter(k => k !== 'jntcargo');
  const gram = Math.min(50000, Math.max(1, Math.ceil(barang.reduce((a, x) => a + (uang((C.produk.find(p => p.nama === x.nama) || {}).berat) || BERAT) * x.jumlah, 0) / 100)) * 100), id = `${asal}.${tujuan}.${gram}`;
  const ada = await env.DB.prepare('SELECT isi, dibuat FROM tarif WHERE id = ?').bind(id).first(); let l = ada && kini - ada.dibuat < HARI ? JSON.parse(ada.isi) : null;
  if (!l) {
    const ip = (await hash('ongkir' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24); if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM coba WHERE ip = ? AND waktu > ?').bind(ip, kini - JAM).first()).n >= 30) throw new Galat(429, 'Terlalu sering mengecek ongkir. Coba lagi satu jam lagi.');
    await env.DB.prepare('INSERT INTO coba (ip, waktu) VALUES (?, ?)').bind(ip, kini).run();
    try { l = await mintaTarif(env, h, asal, tujuan, gram); if (!l.length) throw new Error('tidak ada kurir ke ' + tujuan); await env.DB.batch([env.DB.prepare('INSERT INTO tarif (id, isi, dibuat) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET isi = ?2, dibuat = ?3').bind(id, JSON.stringify(l), kini), env.DB.prepare('DELETE FROM tarif WHERE dibuat < ?').bind(kini - 30 * HARI), env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(kini - JAM)]); }
    catch (e) { console.error('ongkir', e.message); l = ada ? JSON.parse(ada.isi) : []; }
  }
  const t = l.filter(x => pilih.includes(x.kurir)).map(x => ({ id: `${x.kurir}.${x.layanan}`, nama: `${KURIR[x.kurir]} ${x.layanan}`, lama: x.lama, harga: x.harga })).sort((a, b) => a.harga - b.harga), rata = uang(C.bayar.ongkir);
  return t.length ? t : rata ? [{ id: 'rata', nama: 'Ongkir toko', lama: '', harga: rata }] : [];
}
async function cekOngkir(req, env) {
  const b = await badan(req, 12000), { isi: C } = await isiToko(req, env), tujuan = kodeKec(b.tujuan), h = await pakaiOngkir(env, C); if (!h) throw new Galat(409, 'Cek ongkir belum dibuka toko ini. Muat ulang halaman.');
  if (!tujuan) throw new Galat(400, 'Kecamatan tujuan belum dipilih.'); const l = await daftarTarif(req, env, h, C, bacaBarang(b, C), tujuan);
  if (!l.length) throw new Galat(503, 'Ongkir ke kecamatan ini belum bisa dihitung.'); return json({ layanan: l });
}
async function lihatOngkir(env) {
  const h = await hak(env, 30000), punya = !!await bacaRahasia(env, 'ongkir'), n = h.langgan ? h.terpakai || 0 : ((await env.DB.prepare('SELECT n FROM pakai WHERE bulan = ?').bind(bulanIni()).first()) || { n: 0 }).n;
  return { tersedia: h.ongkir, aktif: h.ongkir && (h.langgan || punya), punya, langgan: h.langgan, sampai: h.sampai || 0, terpakai: n, batas: h.langgan ? h.batas : 1000, bantuan: h.bantuan || '', harga: h.harga || {}, jual: !!h.langganan, pesanan: /^https:\/\//.test(h.pesanan || '') ? h.pesanan : '' };
}
async function aturOngkir(req, env) {
  if (!(await hak(env, 30000)).ongkir) throw new Galat(403, 'Cek ongkir otomatis tidak termasuk paket toko ini.');
  const kunci = String((await badan(req)).kunci || '').trim(); if (!kunci) { await env.DB.prepare("DELETE FROM rahasia WHERE id = 'ongkir'").run(); return json(await lihatOngkir(env)); }
  if (!/^[\w.-]{12,200}$/.test(kunci)) throw new Galat(400, 'Itu bukan API key api.co.id. Salin lagi seluruhnya dari dasbornya.');
  // Daftar provinsi tidak memotong jatah, jadi dipakai untuk memeriksa kuncinya
  const r = await fetch(APICOID + '/v1/locations/provinces', { headers: { 'x-api-co-id': kunci, Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r || r.status >= 500) throw new Galat(502, 'api.co.id tidak menjawab. Coba lagi sebentar.'); if (!r.ok) throw new Galat(400, 'api.co.id menolak API key itu. Periksa lagi atau buat yang baru.');
  await simpanRahasia(env, 'ongkir', { kunci }); return json(await lihatOngkir(env));
}
const bolehTransfer = b => !!(b && (b.qris || (Array.isArray(b.rekening) && b.rekening.some(r => r && r.nomor))));
const ringkas = p => ({ id: p.id, status: p.status, cara: p.cara, subtotal: p.subtotal, ongkir: p.ongkir, unik: p.unik, total: p.total, bayar: p.status === 'baru' ? p.bayar || '' : '' });
// Harga selalu diambil dari isi toko, bukan dari kiriman pembeli
function bacaBarang(b, C) {
  if (!Array.isArray(b.barang) || !b.barang.length || b.barang.length > 40) throw new Galat(400, 'Keranjang masih kosong.');
  return b.barang.map(x => {
    const p = C.produk.find(p => p.nama === (x && x.nama) && !p.sembunyi), n = Math.round(Number(x && x.jumlah)); if (!p || p.habis) throw new Galat(409, `${tulisan(x && x.nama, 60) || 'Barang itu'} sudah tidak tersedia. Muat ulang halaman toko.`);
    if (!(n >= 1 && n <= 99)) throw new Galat(400, 'Jumlah barang belum benar.'); return { nama: p.nama, ukuran: tulisan(x.ukuran, 20), jumlah: n, harga: uang(p.harga) };
  });
}
async function buatPesanan(req, url, env, ctx) {
  const b = await badan(req, 12000), { isi: C } = await isiToko(req, env), kini = Date.now(), cara = ['midtrans', 'wa'].includes(b.cara) ? b.cara : 'transfer', mid = cara === 'midtrans' ? await kunciMidtrans(env) : null;
  if (cara === 'midtrans' ? !mid : cara === 'transfer' && !bolehTransfer(C.bayar)) throw new Galat(409, 'Cara bayar itu belum dibuka toko ini. Muat ulang halaman lalu coba lagi.');
  const nama = tulisan(b.nama, 80), wa = tulisan(b.wa, 24).replace(/\D/g, '').replace(/^0/, '62'); let alamat = tulisan(b.alamat, 400), ongkir = uang(C.bayar.ongkir), kurir = '';
  if (!nama || !alamat) throw new Galat(400, 'Nama dan alamat belum diisi.'); if (wa.length < 9 || wa.length > 15) throw new Galat(400, 'Nomor WhatsApp belum benar.');
  const barang = bacaBarang(b, C);
  const ip = (await hash('pesan' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24); if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM pesanan WHERE ip = ? AND dibuat > ?').bind(ip, kini - JAM).first()).n >= 12) throw new Galat(429, 'Terlalu banyak pesanan dari perangkat ini. Coba lagi satu jam lagi.');
  const tujuan = kodeKec(b.tujuan), daerah = tujuan && await namaWilayah(url, env, tujuan).catch(() => ''), h = await pakaiOngkir(env, C); if (daerah) alamat += '\n' + daerah;
  if (h) {
    if (!daerah) throw new Galat(400, 'Kecamatan tujuan belum dipilih.');
    const t = (await daftarTarif(req, env, h, C, barang, tujuan)).find(x => x.id === b.layanan); if (!t) throw new Galat(409, 'Pilihan pengirimannya berubah. Pilih lagi pengirimannya.');
    ongkir = t.harga; kurir = t.nama;
  }
  const subtotal = barang.reduce((a, x) => a + x.harga * x.jumlah, 0), dasar = subtotal + ongkir; if (!subtotal) throw new Galat(409, 'Harga barang ini belum diisi toko.');
  const acak = n => crypto.getRandomValues(new Uint32Array(1))[0] % n; let unik = 0;
  if (cara === 'transfer') { // Jumlah tiap pesanan yang belum lunas dibuat berbeda supaya mudah dicocokkan
    const pakai = new Set((await env.DB.prepare("SELECT total FROM pesanan WHERE status IN ('baru', 'cek') AND total > ? AND total < ?").bind(dasar, dasar + 1000).all()).results.map(x => x.total)); unik = 1 + acak(499); for (let i = 0; i < 998 && pakai.has(dasar + unik); i++) unik = unik % 999 + 1;
  }
  const p = { id: Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[acak(31)]).join(''), kunci: hex(crypto.getRandomValues(new Uint8Array(16))), status: 'baru', cara, subtotal, ongkir, unik, total: dasar + unik, bayar: '', dibuat: kini };
  if (mid) p.bayar = await buatBayar(mid, url, p, nama, wa);
  await env.DB.prepare('INSERT INTO pesanan (id, kunci, status, cara, nama, wa, alamat, catatan, barang, subtotal, ongkir, unik, total, bayar, ip, dibuat, diubah, kurir, lewat) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?16, ?17, ?18)').bind(p.id, p.kunci, p.status, cara, nama, wa, alamat, tulisan(b.catatan, 300), JSON.stringify(barang), subtotal, ongkir, unik, p.total, p.bayar, ip, kini, kurir, cara === 'transfer' ? tulisan(b.lewat, 40) : '').run();
  // Pesanan yang tidak pernah dibayar tidak perlu disimpan lama
  ctx.waitUntil(env.DB.prepare("DELETE FROM pesanan WHERE status = 'baru' AND dibuat < CASE cara WHEN 'wa' THEN ?1 ELSE ?2 END").bind(kini - 60 * HARI, kini - 7 * HARI).run().catch(e => console.error(e)));
  return json({ ...ringkas(p), kunci: p.kunci }, 201);
}
async function pesananPembeli(url, env) {
  const p = await env.DB.prepare(`SELECT ${KOLOM} FROM pesanan WHERE id = ?`).bind(url.searchParams.get('id') || '').first(); if (!p || !sama(p.kunci, url.searchParams.get('kunci'))) throw new Galat(404, 'Pesanan itu tidak ditemukan.');
  if (p.cara === 'midtrans' && p.status === 'baru' && Date.now() - p.dicek > 4000) p.status = await cekBayar(env, p); return p;
}
async function kabarBayar(req, url, env) {
  const p = await pesananPembeli(url, env); if (p.cara !== 'transfer' || !['baru', 'cek'].includes(p.status)) return json(ringkas(p));
  const f = await bacaFoto(req, BATAS_BUKTI), l = [env.DB.prepare("UPDATE pesanan SET status = 'cek', diubah = ? WHERE id = ? AND status IN ('baru', 'cek')").bind(Date.now(), p.id)];
  if (f) l.push(env.DB.prepare('INSERT INTO bukti (id, tipe, isi) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET tipe = ?2, isi = ?3').bind(p.id, f.tipe, f.isi)); await env.DB.batch(l); return json(ringkas({ ...p, status: 'cek' }));
}
async function daftarPesanan(env) {
  const l = (await env.DB.prepare('SELECT p.id, p.status, p.cara, p.nama, p.wa, p.alamat, p.catatan, p.barang, p.subtotal, p.ongkir, p.kurir, p.lewat, p.unik, p.total, p.dibuat, b.id AS bukti FROM pesanan p LEFT JOIN bukti b ON b.id = p.id ORDER BY p.dibuat DESC LIMIT 300').all()).results;
  return json({ pesanan: l.map(p => ({ ...p, barang: JSON.parse(p.barang), bukti: !!p.bukti })) });
}
async function ubahPesanan(req, env) {
  const b = await badan(req); if (!STATUS.includes(b.status)) throw new Galat(400, 'Status pesanan tidak dikenal.');
  if (!await env.DB.prepare('UPDATE pesanan SET status = ?, diubah = ? WHERE id = ? RETURNING id').bind(b.status, Date.now(), String(b.id || '')).first()) throw new Galat(404, 'Pesanan itu tidak ditemukan.'); return json({ ok: true });
}
async function lihatBukti(url, env) { const f = await env.DB.prepare('SELECT tipe, isi FROM bukti WHERE id = ?').bind(url.pathname.slice(11)).first(); if (!f) throw new Galat(404, 'Bukti bayar tidak ditemukan.'); return kirimFoto(f, 'private, no-store'); }

/* ---------- Kunci milik pemilik toko: Midtrans dan ongkir ----------
   Kuncinya disimpan terenkripsi di database toko dan tidak pernah dikirim kembali ke browser. */
const aes = async env => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode('midtrans:' + env.KUNCI)), 'AES-GCM', false, ['encrypt', 'decrypt']);
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), dari64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), alamatMid = (m, k) => `https://${k}${m.uji ? '.sandbox' : ''}.midtrans.com`;
const kepalaMid = m => ({ Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(m.kunci + ':') }), nomorMid = p => `${p.id}-${p.dibuat.toString(36)}`;
async function simpanRahasia(env, id, d) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(env), enc.encode(JSON.stringify(d)));
  await env.DB.prepare('INSERT INTO rahasia (id, isi) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?2').bind(id, `${b64(iv)}.${b64(c)}`).run();
}
const kunciMidtrans = env => bacaRahasia(env, 'midtrans');
async function bacaRahasia(env, id) {
  const r = await env.DB.prepare('SELECT isi FROM rahasia WHERE id = ?').bind(id).first(); if (!r) return null; const [iv, c] = r.isi.split('.');
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dari64(iv) }, await aes(env), dari64(c)))); } catch (e) { return null; }
}
async function pasangMidtrans(req, env) {
  const kunci = String((await badan(req)).kunci || '').trim(); if (!kunci) { await env.DB.prepare("DELETE FROM rahasia WHERE id = 'midtrans'").run(); return json({ aktif: false }); }
  if (!/^[\w-]{20,120}$/.test(kunci)) throw new Galat(400, 'Itu bukan Server Key Midtrans. Salin dari Pengaturan, Access Keys, di dasbor Midtrans.'); if (/client/i.test(kunci)) throw new Galat(400, 'Itu Client Key. Yang dipakai di sini Server Key.');
  // Tanyakan pesanan yang tidak ada: jawaban 401 berarti kuncinya salah
  let m = null; for (const uji of kunci.startsWith('SB-') ? [true] : [false, true]) {
    const r = await fetch(alamatMid({ uji }, 'api') + '/v2/cek-kunci/status', { headers: kepalaMid({ kunci }) }).catch(() => null), d = r && await r.json().catch(() => null); if (!d) throw new Galat(502, 'Midtrans tidak menjawab. Coba lagi sebentar.'); if (String(d.status_code) !== '401') { m = { kunci, uji }; break; }
  }
  if (!m) throw new Galat(400, 'Midtrans menolak kunci itu. Periksa lagi Server Key-nya.');
  await simpanRahasia(env, 'midtrans', m); return json({ aktif: true, uji: m.uji });
}
async function buatBayar(m, url, p, nama, wa) {
  const r = await fetch(alamatMid(m, 'app') + '/snap/v1/transactions', { method: 'POST', headers: { ...kepalaMid(m), 'X-Override-Notification': url.origin + '/api/midtrans' }, body: JSON.stringify({ transaction_details: { order_id: nomorMid(p), gross_amount: p.total }, customer_details: { first_name: nama.slice(0, 60), phone: wa }, expiry: { unit: 'hours', duration: 24 }, callbacks: { finish: url.origin + '/?pesanan=' + p.id } }) }).catch(() => null), d = r && await r.json().catch(() => ({}));
  if (!r || !r.ok || !/^https:\/\//.test(d.redirect_url || '')) { console.error('midtrans', r && r.status, JSON.stringify(d || '').slice(0, 300)); throw new Galat(502, 'Pembayaran otomatis sedang bermasalah. Coba lagi atau pilih cara lain.'); } return d.redirect_url;
}
// Status selalu ditanyakan langsung ke Midtrans, bukan dipercaya dari isi kabar yang masuk
async function cekBayar(env, p) {
  const m = await kunciMidtrans(env); if (!m) return p.status; await env.DB.prepare('UPDATE pesanan SET dicek = ? WHERE id = ?').bind(Date.now(), p.id).run();
  const r = await fetch(`${alamatMid(m, 'api')}/v2/${nomorMid(p)}/status`, { headers: kepalaMid(m) }).catch(() => null), d = r ? await r.json().catch(() => ({})) : {}, t = d.transaction_status; if (!t || d.order_id !== nomorMid(p)) return p.status;
  const lunas = (t === 'settlement' || (t === 'capture' && (!d.fraud_status || d.fraud_status === 'accept'))) && Math.round(Number(d.gross_amount)) === p.total, s = lunas ? 'lunas' : ['expire', 'cancel', 'deny', 'failure'].includes(t) ? 'batal' : p.status;
  if (s !== p.status) await env.DB.prepare("UPDATE pesanan SET status = ?, diubah = ? WHERE id = ? AND status = 'baru'").bind(s, Date.now(), p.id).run(); return s;
}
async function kabarMidtrans(req, env) { const id = String((await badan(req, 20000)).order_id || '').split('-')[0], p = await env.DB.prepare(`SELECT ${KOLOM} FROM pesanan WHERE id = ?`).bind(id).first(); if (p && p.cara === 'midtrans' && p.status === 'baru') await cekBayar(env, p); return json({ ok: true }); }

/* ---------- Halaman depan ----------
   Isi toko ditanam langsung di halaman supaya tampil tanpa permintaan kedua. Kalau database bermasalah, halaman asli tetap tampil. */
async function beranda(url, env) {
  const asli = await env.ASSETS.fetch(new URL('/', url)), t = await env.DB.prepare('SELECT isi FROM toko WHERE id = 1').first().catch(e => { console.error(e); return null; }); if (!t) return asli;
  const C = JSON.parse(t.isi), judul = C.nama + (C.tagline ? ' | ' + C.tagline : ''), ket = (C.hero && C.hero.teks) || C.tagline || C.nama, foto = (C.produk.find(p => !p.sembunyi && /^(foto\/|https:)/.test(p.foto || '')) || {}).foto;
  const meta = `<title>${aman(judul)}</title>\n<meta name="description" content="${aman(ket)}">\n<meta property="og:title" content="${aman(judul)}">\n<meta property="og:description" content="${aman(ket)}">\n<meta property="og:type" content="website">${foto ? `\n<meta property="og:image" content="${aman(new URL(foto, url.origin + '/').href)}">` : ''}`;
  const isi = t.isi.replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
  const html = (await asli.text()).replace(/<meta (?:name="description"|property="og:\w+") content="[^"]*">\n?/g, '').replace(/<title>[^<]*<\/title>/, () => meta).replace('<script src="config.js"></script>', () => `<script>window.TOKO = ${isi}</script>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), rute = req.method + ' ' + url.pathname;
    try {
      if (url.pathname === '/') return await beranda(url, env);
      if (url.pathname.startsWith('/foto/u/')) return await lihatFoto(req, url, env, ctx);
      if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
      if (!env.DB || !env.KUNCI) throw new Galat(503, 'Dasbor belum terpasang lengkap. Terbitkan ulang situs dari halaman pesananmu.');
      const asal = req.headers.get('Origin'); if (req.method !== 'GET' && asal && asal !== url.origin) throw new Galat(403, 'Asal permintaan tidak diizinkan.');
      if (rute === 'POST /api/masuk') return await masuk(req, env);
      if (rute === 'POST /api/sandi') return await gantiSandi(req, env);
      if (rute === 'POST /api/keluar') return json({ ok: true }, 200, kue('', 0));
      if (rute === 'POST /api/pesan') return await buatPesanan(req, url, env, ctx);
      if (rute === 'POST /api/tarif') return await cekOngkir(req, env);
      if (rute === 'GET /api/pesan') return json(ringkas(await pesananPembeli(url, env)));
      if (rute === 'POST /api/pesan/bukti') return await kabarBayar(req, url, env);
      if (rute === 'POST /api/midtrans') return await kabarMidtrans(req, env);
      const s = await ambilSandi(env), sah = await sudahMasuk(req, env, s);
      if (rute === 'GET /api/keadaan') return json({ siap: !!s, masuk: sah, garam: s ? s.garam : '' });
      if (!sah) throw new Galat(401, 'Sesi masukmu sudah berakhir. Masuk lagi.');
      if (rute === 'GET /api/isi') return json(await isiToko(req, env));
      if (rute === 'PUT /api/isi') return await simpanIsi(req, env, ctx);
      if (rute === 'POST /api/foto') return await unggahFoto(req, env);
      if (rute === 'GET /api/pesanan') return await daftarPesanan(env);
      if (rute === 'POST /api/pesanan') return await ubahPesanan(req, env);
      if (rute === 'PUT /api/midtrans') return await pasangMidtrans(req, env);
      if (rute === 'GET /api/midtrans') { const m = await kunciMidtrans(env); return json({ aktif: !!m, uji: !!(m && m.uji) }); }
      if (rute === 'PUT /api/ongkir') return await aturOngkir(req, env);
      if (rute === 'GET /api/ongkir') return json(await lihatOngkir(env));
      if (rute.startsWith('GET /api/bukti/')) return await lihatBukti(url, env);
      throw new Galat(404, 'Tidak ditemukan.');
    } catch (e) {
      if (!(e instanceof Galat)) console.error(e && e.stack || e);
      return json({ galat: e instanceof Galat ? e.message : 'Ada gangguan di server. Coba lagi sebentar.' }, e instanceof Galat ? e.status : 500);
    }
  }
};
