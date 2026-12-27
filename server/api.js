/* API Wfactory: pesanan, Midtrans, dan penerbitan ke Cloudflare milik pembeli.
   Pekerjaan berat (menyusun ZIP, menghitung hash) dilakukan di browser supaya server tetap ringan.
   Rahasia di Cloudflare: KUNCI_BAYAR (atau MIDTRANS_SERVER_KEY), SANDI_ADMIN, CF_CLIENT_ID, CF_CLIENT_SECRET. Database: DB (D1). */
import { DESAIN, INTI, DASBOR } from './_isi.js';
import { kantor, beritahu, hariWIB } from './kantor.js';
import { isiPrompt } from './prompt.js';

const HARGA = { siap: 55000, ongkir: 80000, plus: 150000, template: 49000, prompt: 15000, langganan: 70000 };
const NAMA_PAKET = { siap: 'Siap pakai', ongkir: 'Siap pakai + Ongkir', plus: 'Siap pakai + Ongkir Plus', template: 'Template', prompt: 'Prompt mentah', langganan: 'Langganan ongkir' };
/* Urutan paket dari yang paling sederhana. Naik paket membayar selisih harganya.
   Paket plus adalah paket ongkir yang bulan pertama langganannya sudah termasuk. Sesudahnya diperpanjang per bulan dengan harga langganan. */
const URUT = ['prompt', 'template', 'siap', 'ongkir', 'plus'], SIAP = ['siap', 'ongkir', 'plus'], ONGKIR = ['ongkir', 'plus'], LANGGANAN = { hari: 30, batas: 10000 };
// Semua langganan memakai akun api.co.id yang sama dengan toko baju. Sekian cek per bulan selalu disisakan untuk toko baju
const SISA_TOKO = 500, BULAN = LANGGANAN.hari * 864e5;
const BATAS_ISI = 1700000, CF = 'https://api.cloudflare.com/client/v4';

export class Galat extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
export const json = (d, status = 200, h = {}) => new Response(typeof d === 'string' ? d : JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const acak = n => hex(crypto.getRandomValues(new Uint8Array(n)));
export const hash = async (algo, s) => hex(await crypto.subtle.digest(algo, new TextEncoder().encode(s)));
const situs = (env, req) => (env.SITUS || new URL(req.url).origin).replace(/\/$/, '');
export const sama = (a, b) => { a = String(a || ''); b = String(b || ''); if (a.length !== b.length) return false; let n = 0; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };

export async function daftarHarga(env) {
  const r = await env.DB.prepare("SELECT kunci, nilai FROM atur WHERE kunci LIKE 'harga:%'").all(), h = { ...HARGA };
  for (const x of r.results || []) { const p = x.kunci.slice(6), n = Number(x.nilai); if (h[p] && Number.isInteger(n) && n >= 1000) h[p] = n; }
  return h;
}

/* Pengaturan yang terlihat pembeli: harga, desain yang disembunyikan, dan nomor bantuan. Diubah dari /admin/ */
export async function info(env) {
  const r = (await env.DB.prepare("SELECT kunci, nilai FROM atur WHERE kunci IN ('sembunyi', 'bantuan', 'instagram', 'langganan')").all()).results, a = Object.fromEntries(r.map(x => [x.kunci, x.nilai]));
  return { harga: await daftarHarga(env), sembunyi: (a.sembunyi || '').split(',').filter(Boolean), bantuan: a.bantuan || '', instagram: a.instagram || '', langganan: a.langganan === '1' };
}

/* Isi toko dari editor. Semua teks diamankan lagi saat ditampilkan, di sini cukup bentuk dan ukurannya. */
function periksaIsi(isi) {
  if (!isi || typeof isi !== 'object' || Array.isArray(isi)) throw new Galat(400, 'Isi toko tidak terbaca. Muat ulang halaman lalu coba lagi.');
  if (typeof isi.nama !== 'string' || !isi.nama.trim()) throw new Galat(400, 'Nama toko masih kosong.');
  if (!Array.isArray(isi.produk) || isi.produk.length > 40) throw new Galat(400, 'Produk maksimal 40 di editor. Sisanya bisa ditambah dari dasbor tokomu.');
  if (isi.produk.some(p => !p || typeof p !== 'object' || typeof (p.nama ?? '') !== 'string')) throw new Galat(400, 'Ada produk yang tidak terbaca.');
  const s = JSON.stringify(isi); if (s.length > BATAS_ISI) throw new Galat(413, 'Foto terlalu banyak atau terlalu besar. Hapus beberapa foto lalu coba lagi.');
  return s;
}
export async function badan(req, batas = BATAS_ISI + 5000) {
  if (Number(req.headers.get('Content-Length') || 0) > batas * 1.2) throw new Galat(413, 'Kiriman terlalu besar.');
  const t = await req.text(); if (t.length > batas) throw new Galat(413, 'Foto terlalu banyak atau terlalu besar. Hapus beberapa foto lalu coba lagi.');
  try { return JSON.parse(t); } catch (e) { throw new Galat(400, 'Kiriman tidak terbaca.'); }
}

/* ---------- Midtrans ---------- */
const sandbox = env => String(env.MIDTRANS_SERVER_KEY || '').startsWith('SB-') || env.MIDTRANS_MODE === 'sandbox';
const kunciDasbor = k => hash('SHA-256', 'wf-dasbor:' + k); // tautan dasbor pemilik toko, diturunkan dari kunci pesanannya
const midAuth = env => 'Basic ' + btoa(env.MIDTRANS_SERVER_KEY + ':');
/* Kunci Midtrans disimpan di API pembayaran toko baju (GERBANG_BAYAR), dan permintaan ke sana ditandatangani dengan KUNCI_BAYAR.
   Kalau GERBANG_BAYAR kosong, toko ini bicara langsung ke Midtrans memakai MIDTRANS_SERVER_KEY. */
const lewatGerbang = env => !!(env.GERBANG_BAYAR && env.KUNCI_BAYAR);
export const bayarSiap = env => lewatGerbang(env) || !!env.MIDTRANS_SERVER_KEY;
export const modeUji = env => !lewatGerbang(env) && sandbox(env);
async function gerbang(env, jalur, isi) {
  const t = JSON.stringify(isi), waktu = Date.now(), kunci = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(env.KUNCI_BAYAR), c => c.charCodeAt(0)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const s = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kunci, new TextEncoder().encode(`${waktu}.${new URL(env.GERBANG_BAYAR).pathname + jalur}.${t}`));
  const r = await fetch(env.GERBANG_BAYAR + jalur, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tanda': `${waktu}.${btoa(String.fromCharCode(...new Uint8Array(s)))}` }, body: t }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`gerbang ${r.status} ${String(d.error || '').slice(0, 200)}`); return d;
}
async function buatBayar(env, req, p) {
  const alamat = situs(env, req), barang = `Wfactory ${NAMA_PAKET[p.paket]}${p.desain ? ', ' + p.desain : ''}`.slice(0, 50), selesai = `${alamat}/pesanan/?k=${p.k}`, tunda = 'Pembayaran sedang tidak bisa dibuat. Coba beberapa menit lagi.';
  if (lewatGerbang(env)) { const d = await gerbang(env, '/snap', { kode: p.kode, jumlah: p.harga, barang, nama: p.nama, email: p.email, selesai }).catch(e => { console.error(e.message); throw new Galat(502, tunda); }); if (!d.url) throw new Galat(502, tunda); return d.url; }
  const r = await fetch(`https://app.${sandbox(env) ? 'sandbox.' : ''}midtrans.com/snap/v1/transactions`, {
    method: 'POST',
    // Kabar pembayaran Wfactory dikirim ke sini, tanpa mengubah pengaturan toko lain di akun Midtrans yang sama
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: midAuth(env), 'X-Override-Notification': alamat + '/api/notif' },
    body: JSON.stringify({ transaction_details: { order_id: p.kode, gross_amount: p.harga }, item_details: [{ id: `${p.paket}-${p.desain || 'tambahan'}`, price: p.harga, quantity: 1, name: barang }], customer_details: { first_name: p.nama, email: p.email }, expiry: { unit: 'hours', duration: 24 }, callbacks: { finish: selesai } })
  }).catch(e => { console.error('midtrans', e.message); throw new Galat(502, tunda); });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.redirect_url) { console.error('midtrans', r.status, JSON.stringify(d).slice(0, 300)); throw new Galat(502, tunda); }
  return d.redirect_url;
}
/* Status selalu ditanyakan langsung ke Midtrans, bukan dipercaya dari isi kabar yang masuk */
async function cekBayar(env, p) {
  const d = lewatGerbang(env) ? await gerbang(env, '/status', { kode: p.kode }).then(x => ({ ...x, order_id: x.kode })).catch(e => { console.error(e.message); return {}; })
    : await fetch(`https://api.${sandbox(env) ? 'sandbox.' : ''}midtrans.com/v2/${encodeURIComponent(p.kode)}/status`, { headers: { Accept: 'application/json', Authorization: midAuth(env) } }).then(r => r.json()).catch(() => ({}));
  const t = d.transaction_status; if (!t || d.order_id !== p.kode) return p.status;
  const lunas = (t === 'settlement' || (t === 'capture' && (!d.fraud_status || d.fraud_status === 'accept'))) && Math.round(Number(d.gross_amount)) === p.harga;
  let s = p.status;
  if (lunas) s = 'lunas'; else if (['refund', 'chargeback', 'partial_refund'].includes(t)) s = 'kembali'; else if (p.status === 'tunggu' && ['expire', 'cancel', 'deny', 'failure'].includes(t)) s = 'batal';
  if (s !== p.status) { if (p.untuk) await terapkan(env, p, s, d.payment_type || ''); else await env.DB.prepare("UPDATE pesanan SET langganan = CASE WHEN ?1 = 'lunas' AND status <> 'lunas' AND paket = 'plus' THEN ?5 + ?6 ELSE langganan END, status = ?1, metode = ?2, dibayar = COALESCE(dibayar, ?3) WHERE kode = ?4").bind(s, d.payment_type || '', s === 'lunas' ? Date.now() : null, p.kode, Date.now(), BULAN).run(); if (s === 'lunas') await beritahu(env).catch(e => console.error('kabar', e.message)); }
  return s;
}
export async function cekUlang(env, kode) {
  const p = await env.DB.prepare('SELECT kode, harga, status FROM pesanan WHERE kode = ?').bind(kode).first(); if (!p) throw new Galat(404, 'Pesanan tidak ditemukan.'); if (!bayarSiap(env)) throw new Galat(503, 'Pembayaran belum tersambung.');
  const s = await cekBayar(env, p); for (const t of (await env.DB.prepare("SELECT * FROM tambahan WHERE untuk = ? AND status = 'tunggu'").bind(kode).all()).results) await cekBayar(env, t); return s;
}
/* ---------- Naik paket dan langganan ongkir ----------
   Dijalankan sebagai satu transaksi, dan hanya kalau status di database belum berubah, supaya dua kabar yang datang bersamaan tidak menambah langganan dua kali. */
async function terapkan(env, t, s, metode) {
  const kini = Date.now(), belum = 'EXISTS (SELECT 1 FROM tambahan WHERE kode = ?1 AND status = ?2)', l = [], q = (sql, ...v) => l.push(env.DB.prepare(sql).bind(t.kode, t.status, t.untuk, ...v));
  if (s === 'lunas') { if (t.ke === 'langganan') q(`UPDATE pesanan SET langganan = MAX(COALESCE(langganan, 0), ?4) + ?5 WHERE kode = ?3 AND ${belum}`, kini, BULAN); else q(`UPDATE pesanan SET paket = ?4, langganan = CASE WHEN ?4 = 'plus' THEN MAX(COALESCE(langganan, 0), ?6) + ?7 ELSE langganan END WHERE kode = ?3 AND paket = ?5 AND ${belum}`, t.ke, t.dari, kini, BULAN); }
  if (s === 'kembali' && t.status === 'lunas') { if (t.ke === 'langganan') q(`UPDATE pesanan SET langganan = langganan - ?4 WHERE kode = ?3 AND ${belum}`, BULAN); else q(`UPDATE pesanan SET paket = ?4, langganan = CASE WHEN ?5 = 'plus' THEN langganan - ?6 ELSE langganan END WHERE kode = ?3 AND paket = ?5 AND ${belum}`, t.dari, t.ke, BULAN); }
  l.push(env.DB.prepare('UPDATE tambahan SET status = ?3, metode = ?4, dibayar = COALESCE(dibayar, ?5) WHERE kode = ?1 AND status = ?2').bind(t.kode, t.status, s, metode, s === 'lunas' ? kini : null)); await env.DB.batch(l);
}
// Pemilik paket ongkir tidak perlu naik ke plus, cukup membayar langganannya
const pilihanNaik = (p, h, buka) => URUT.slice(URUT.indexOf(p.paket) + 1).filter(ke => ke !== 'plus' || (buka && p.paket !== 'ongkir')).map(ke => ({ ke, harga: Math.max(1000, h[ke] - h[p.paket]) }));
async function naik(req, env, k) {
  if (!bayarSiap(env)) throw new Galat(503, 'Pembayaran belum dibuka. Coba lagi nanti.');
  const p = await cariLunas(env, k, URUT, 'kode, k, paket, nama, email, status'), ke = String((await badan(req, 2000)).ke || ''), i = await info(env), kini = Date.now(); let harga;
  if (ke === 'langganan') { if (!ONGKIR.includes(p.paket)) throw new Galat(400, 'Langganan ini untuk paket Siap pakai + Ongkir. Naik paket dulu.'); if (!i.langganan) throw new Galat(409, 'Langganan belum dibuka. Hubungi kami dulu.'); harga = i.harga.langganan; }
  else { const x = pilihanNaik(p, i.harga, i.langganan).find(x => x.ke === ke); if (!x) throw new Galat(400, 'Paket itu tidak bisa dipilih dari paketmu sekarang.'); harga = x.harga; }
  // Halaman bayar yang belum dipakai dibuka lagi, supaya pembeli tidak membayar dua kali
  const ada = await env.DB.prepare("SELECT bayar FROM tambahan WHERE untuk = ? AND dari = ? AND ke = ? AND harga = ? AND status = 'tunggu' AND dibuat > ?").bind(p.kode, p.paket, ke, harga, kini - 20 * 36e5).first(); if (ada) return json({ bayar: ada.bayar });
  const t = { kode: 'WF-' + acak(5).toUpperCase(), k: p.k, paket: ke, harga, nama: p.nama, email: p.email }, bayar = await buatBayar(env, req, t);
  await env.DB.batch([env.DB.prepare('INSERT INTO tambahan (kode, untuk, dari, ke, harga, bayar, dibuat) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(t.kode, p.kode, p.paket, ke, harga, bayar, kini), env.DB.prepare("DELETE FROM tambahan WHERE status IN ('tunggu', 'batal') AND dibuat < ?").bind(kini - 7 * 864e5)]);
  return json({ bayar }, 201);
}
/* Kuota paket api.co.id yang diisi di /admin/, dan jumlah cek semua pelanggan bulan ini */
export const kuota = async env => Number(((await env.DB.prepare("SELECT nilai FROM atur WHERE kunci = 'kuota'").first()) || {}).nilai) || 1000, pakaiSemua = async env => (await env.DB.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM pakai WHERE bulan = ?').bind(bulanIni()).first()).n;
const bulanIni = () => new Date(Date.now() + 252e5).toISOString().slice(0, 7), pakaiBulan = async (env, kode) => ((await env.DB.prepare('SELECT n FROM pakai WHERE untuk = ? AND bulan = ?').bind(kode, bulanIni()).first()) || { n: 0 }).n;
/* Server toko pembeli bertanya ke sini memakai kode pesanan dan kunci dasbornya sendiri: apa saja haknya, dan tarif ongkir kalau berlangganan */
async function toko(req, url, env, rute) {
  const [kode, kunci] = (req.headers.get('X-Toko') || '').split('.'), p = await env.DB.prepare('SELECT kode, k, paket, status, langganan FROM pesanan WHERE kode = ?').bind(kode || '').first(); if (!p || p.status !== 'lunas' || !sama(kunci, await kunciDasbor(p.k))) throw new Galat(403, 'Toko ini tidak dikenal.');
  const punya = ONGKIR.includes(p.paket), aktif = punya && (p.langganan || 0) > Date.now(), n = await pakaiBulan(env, p.kode);
  if (rute === 'GET /toko/hak') { const i = await info(env); return json({ ongkir: punya, sampai: punya ? p.langganan || 0 : 0, terpakai: n, batas: LANGGANAN.batas, bantuan: i.bantuan, harga: { ongkir: Math.max(1000, i.harga.ongkir - i.harga.siap), langganan: i.harga.langganan }, langganan: i.langganan, pesanan: `${situs(env, req)}/pesanan/?k=${p.k}#naik` }); }
  if (!aktif) throw new Galat(402, 'Langganan ongkir tidak aktif.'); if (n >= LANGGANAN.batas) throw new Galat(429, 'Jatah cek ongkir bulan ini habis.'); if (await pakaiSemua(env) >= await kuota(env) - SISA_TOKO) { console.error('kuota api.co.id untuk pelanggan habis'); throw new Galat(429, 'Jatah cek ongkir sedang penuh.'); }
  const b = await badan(req, 2000), kec = v => /^\d{6}$/.test(v || ''); if (!kec(b.asal) || !kec(b.tujuan) || !(b.gram > 0 && b.gram <= 50000)) throw new Galat(400, 'Permintaan ongkir tidak lengkap.'); if (!lewatGerbang(env)) throw new Galat(503, 'Layanan ongkir belum tersambung.');
  const d = await gerbang(env, '/ongkir', { kode: p.kode, asal: b.asal, tujuan: b.tujuan, gram: Math.round(b.gram) }).catch(e => { console.error(e.message); throw new Galat(502, 'Layanan ongkir sedang gangguan.'); });
  await env.DB.prepare('INSERT INTO pakai (untuk, bulan, n) VALUES (?, ?, 1) ON CONFLICT (untuk, bulan) DO UPDATE SET n = n + 1').bind(p.kode, bulanIni()).run(); return json({ rates: d.rates || [] });
}

/* Kabar dari Midtrans hanya pemicu untuk mengecek ulang. Sejak Midtrans memisahkan Signature Secret Key dari server key,
   tanda tangannya tidak selalu bisa dicocokkan di sini, jadi kabar yang tidak cocok tetap dicek tetapi dibatasi jaraknya. */
async function kabarBayar(b, env) {
  const no = String(b.order_id || ''), t = await env.DB.prepare('SELECT * FROM tambahan WHERE kode = ?').bind(no).first(), p = t || await env.DB.prepare('SELECT kode, harga, status, dicek FROM pesanan WHERE kode = ?').bind(no).first(); if (!p) return json({ ok: true });
  if (!env.MIDTRANS_SERVER_KEY || !sama(b.signature_key, await hash('SHA-512', `${b.order_id}${b.status_code}${b.gross_amount}${env.MIDTRANS_SERVER_KEY}`))) {
    const kini = Date.now(); if (kini - p.dicek < 2000) throw new Galat(429, 'Terlalu sering. Coba lagi sebentar.');
    await env.DB.prepare(`UPDATE ${t ? 'tambahan' : 'pesanan'} SET dicek = ? WHERE kode = ?`).bind(kini, p.kode).run();
  }
  await cekBayar(env, p); return json({ ok: true });
}

/* ---------- Pesanan ---------- */
async function cari(env, k, kolom = 'kode, k, desain, paket, harga, nama, status, bayar, dicek, dibuat, akun, proyek, alamat, basis, langganan') {
  if (!/^[0-9a-f]{40}$/.test(k || '')) throw new Galat(404, 'Pesanan tidak ditemukan. Periksa lagi tautannya.');
  const p = await env.DB.prepare(`SELECT ${kolom} FROM pesanan WHERE k = ?`).bind(k).first();
  if (!p) throw new Galat(404, 'Pesanan tidak ditemukan. Periksa lagi tautannya.'); return p;
}
async function cariLunas(env, k, paket, kolom) {
  const p = await cari(env, k, kolom); if (p.status !== 'lunas') throw new Galat(402, 'Pesanan ini belum lunas.');
  if (!paket.includes(p.paket)) throw new Galat(403, 'Paket pesanan ini tidak mencakup bagian itu.'); return p;
}
async function pesananBaru(req, env) {
  if (!bayarSiap(env)) throw new Galat(503, 'Pembayaran belum dibuka. Coba lagi nanti.');
  const b = await badan(req), nama = String(b.nama || '').trim().slice(0, 60), email = String(b.email || '').trim().toLowerCase().slice(0, 120);
  if (!Object.hasOwn(DESAIN, String(b.desain)) || !URUT.includes(b.paket)) throw new Galat(400, 'Desain atau paket tidak dikenal.');
  const { harga, sembunyi, langganan } = await info(env); if (b.paket === 'plus' && !langganan) throw new Galat(409, 'Paket ini belum dibuka. Pilih Siap pakai + Ongkir dulu.'); if (sembunyi.includes(b.desain)) throw new Galat(400, 'Desain ini sedang tidak dijual. Pilih desain lain.');
  // Desain baru bisa tayang sebelum prompt-nya ditulis. Tanpa ini pembeli membayar untuk teks yang belum ada
  if (b.paket === 'prompt' && !await env.DB.prepare('SELECT 1 FROM atur WHERE kunci = ?').bind('prompt:' + b.desain).first()) throw new Galat(409, 'Prompt untuk desain ini belum tersedia. Pilih paket lain atau desain lain.');
  if (!nama) throw new Galat(400, 'Nama belum diisi.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Galat(400, 'Alamat email belum benar.');
  const isi = periksaIsi(b.isi), kini = Date.now(), ip = (await hash('SHA-256', 'wf' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM pesanan WHERE ip = ? AND dibuat > ?').bind(ip, kini - 36e5).first();
  if (n.n >= 12) throw new Galat(429, 'Terlalu banyak pesanan baru dari jaringan ini. Coba lagi satu jam lagi.');
  const p = { kode: 'WF-' + acak(5).toUpperCase(), k: acak(20), desain: b.desain, paket: b.paket, harga: harga[b.paket], nama, email };
  const bayar = await buatBayar(env, req, p);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO pesanan (kode, k, desain, paket, harga, nama, email, isi, bayar, ip, dibuat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(p.kode, p.k, p.desain, p.paket, p.harga, nama, email, isi, bayar, ip, kini),
    env.DB.prepare("DELETE FROM pesanan WHERE status IN ('tunggu', 'batal') AND dibuat < ?").bind(kini - 7 * 864e5)
  ]);
  return json({ kode: p.kode, k: p.k, bayar }, 201);
}
/* Isi prompt hanya ada di database, karena repo ini bisa dibaca umum */
async function lihatPrompt(k, env) {
  const p = await cariLunas(env, k, ['prompt'], 'desain, paket, status, isi'), r = await env.DB.prepare('SELECT kunci, nilai FROM atur WHERE kunci IN (?, ?)').bind('prompt:_umum', 'prompt:' + p.desain).all();
  const P = Object.fromEntries(r.results.map(x => [x.kunci.slice(7), x.nilai])); if (!P._umum || !P[p.desain]) throw new Galat(503, 'Prompt sedang diperbarui. Coba lagi sebentar.');
  return new Response(isiPrompt(P, p.desain, JSON.parse(p.isi)), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
/* Hitungan harian kunjungan dan tombol yang ditekan untuk /admin/: depan, demo:<desain>, desain:<desain> (editor), beli (daftar paket), paket:<paket>, bayar:<paket>, wa, ig. Hanya angka, tanpa alamat IP atau penanda pengunjung. */
async function lihat(req, env) {
  const a = String((await badan(req, 200)).apa || ''); const [jenis, id = ''] = a.split(/:(.*)/s), boleh = ['depan', 'beli', 'wa', 'ig'].includes(a) || (['desain', 'demo'].includes(jenis) && Object.hasOwn(DESAIN, id)) || (['paket', 'bayar'].includes(jenis) && URUT.includes(id));
  if (!boleh) throw new Galat(400, 'Tidak dikenal.');
  await env.DB.prepare('INSERT INTO kunjung (hari, apa, n) VALUES (?, ?, 1) ON CONFLICT (hari, apa) DO UPDATE SET n = n + 1').bind(hariWIB(Date.now()), a).run(); return new Response(null, { status: 204 });
}
async function lihatPesanan(url, env) {
  const k = url.searchParams.get('k');
  if (url.searchParams.has('isi')) { const p = await cariLunas(env, k, URUT, 'desain, paket, status, isi'); return json(`{"desain":${JSON.stringify(p.desain)},"isi":${p.isi}}`); }
  const p = await cari(env, k), kini = Date.now();
  if (p.status === 'tunggu' && bayarSiap(env) && kini - p.dicek > 4000) { await env.DB.prepare('UPDATE pesanan SET dicek = ? WHERE kode = ?').bind(kini, p.kode).run(); p.status = await cekBayar(env, p); }
  // Naik paket atau langganan yang baru dibayar
  let tunggu = null; if (p.status === 'lunas') { const t = await env.DB.prepare("SELECT * FROM tambahan WHERE untuk = ? AND status = 'tunggu' AND dibuat > ? ORDER BY dibuat DESC LIMIT 1").bind(p.kode, kini - 864e5).first(); if (t) {
    if (bayarSiap(env) && kini - t.dicek > 4000) { await env.DB.prepare('UPDATE tambahan SET dicek = ? WHERE kode = ?').bind(kini, t.kode).run(); t.status = await cekBayar(env, t); }
    if (t.status === 'tunggu') tunggu = { ke: t.ke, harga: t.harga, bayar: t.bayar }; else Object.assign(p, await env.DB.prepare('SELECT paket, langganan FROM pesanan WHERE kode = ?').bind(p.kode).first()); } }
  if (p.status === 'lunas') p.harga += (await env.DB.prepare("SELECT COALESCE(SUM(harga), 0) AS n FROM tambahan WHERE untuk = ? AND status = 'lunas' AND ke <> 'langganan'").bind(p.kode).first()).n; // total yang sudah dibayar untuk paketnya
  const i = p.status === 'lunas' ? await info(env) : null, L = i && ONGKIR.includes(p.paket) ? { harga: i.harga.langganan, buka: i.langganan, sampai: p.langganan || 0, terpakai: await pakaiBulan(env, p.kode), batas: LANGGANAN.batas } : null;
  return json({ kode: p.kode, desain: p.desain, paket: p.paket, harga: p.harga, nama: p.nama, status: p.status, bayar: p.status === 'tunggu' ? p.bayar : '', alamat: p.alamat || '', tombolIzin: !!klienCF(env), tunggu, naik: i ? pilihanNaik(p, i.harga, i.langganan) : [], bulanan: i ? i.harga.langganan : 0, langganan: L, bantuan: i ? i.bantuan : '', dasbor: p.status === 'lunas' && p.alamat && p.basis ? `${p.alamat}/kelola/#kunci=${await kunciDasbor(p.k)}` : '' });
}

/* ---------- Penerbitan ke Cloudflare pembeli ----------
   Izin pembeli hanya disimpan di cookie browsernya sendiri selama 15 menit, tidak di database. */
const COOKIE = 'wf_izin';
const kunciAes = async env => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wf-izin:' + (env.KUNCI_BAYAR || env.MIDTRANS_SERVER_KEY))), 'AES-GCM', false, ['encrypt', 'decrypt']);
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_'), dariB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function kunciCookie(env, k, token) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(k) }, await kunciAes(env), new TextEncoder().encode(token)); return `${COOKIE}=${b64(iv)}.${b64(new Uint8Array(c))}; Path=/api/terbit; Max-Age=900; HttpOnly; Secure; SameSite=Lax`; }
async function bukaCookie(req, env, k) {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|; )wf_izin=([\w=-]+)\.([\w=-]+)/); if (!m) throw new Galat(401, 'Izin Cloudflare sudah berakhir. Beri izin sekali lagi.');
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dariB64(m[1]), additionalData: new TextEncoder().encode(k) }, await kunciAes(env), dariB64(m[2]))); } catch (e) { throw new Galat(401, 'Izin Cloudflare sudah berakhir. Beri izin sekali lagi.'); }
}
async function cf(token, jalur, opsi = {}) {
  const r = await fetch(CF + jalur, { ...opsi, headers: { Authorization: 'Bearer ' + token, ...(opsi.body && typeof opsi.body === 'string' ? { 'Content-Type': 'application/json' } : {}) } });
  const d = await r.json().catch(() => ({})); if (!r.ok || d.success === false) { const e = new Galat(502, 'Cloudflare menolak: ' + ((d.errors || []).map(x => x.message).join(', ') || r.status) + ((d.errors || []).some(x => /verif/i.test(x.message) && /e-?mail/i.test(x.message)) ? '. Buka email dari Cloudflare, tekan tautan verifikasinya, lalu terbitkan lagi.' : '')); e.asli = r.status; e.kode = (d.errors || []).map(x => x.code); throw e; } return d.result;
}
/* Tombol "Terbitkan lewat Cloudflare" baru tampil kalau ID dan secret OAuth client sudah terisi keduanya. Spasi yang ikut tertempel dari HP dibuang */
const klienCF = env => { const [id, rahasia] = [env.CF_CLIENT_ID, env.CF_CLIENT_SECRET].map(x => String(x || '').trim()); return id && rahasia ? { id, rahasia } : null; };
async function izinMulai(req, url, env) {
  const p = await cariLunas(env, url.searchParams.get('k'), SIAP, 'kode, k, paket, status'), c = klienCF(env); if (!c) throw new Galat(503, 'Tombol izin belum aktif.');
  const s = acak(16); await env.DB.prepare('UPDATE pesanan SET izin = ? WHERE kode = ?').bind(s, p.kode).run();
  const u = new URL('https://dash.cloudflare.com/oauth2/auth'); Object.entries({ response_type: 'code', client_id: c.id, redirect_uri: situs(env, req) + '/api/terbit/kembali', scope: env.CF_SCOPE || 'account-settings.read page.read page.write d1.read d1.write', state: s }).forEach(x => u.searchParams.set(...x));
  // Satu jam, karena pembeli yang belum punya akun mendaftar dulu di tengah jalan
  return new Response(null, { status: 302, headers: { Location: u.href, 'Set-Cookie': `wf_state=${s}; Path=/api/terbit; Max-Age=3600; HttpOnly; Secure; SameSite=Lax`, 'Cache-Control': 'no-store' } });
}
async function izinKembali(req, url, env) {
  const s = url.searchParams.get('state') || '', c = ((req.headers.get('Cookie') || '').match(/(?:^|; )wf_state=([0-9a-f]+)/) || [])[1];
  const p = s && sama(s, c) ? await env.DB.prepare('SELECT kode, k FROM pesanan WHERE izin = ?').bind(s).first() : null, o = klienCF(env);
  // Izin basi, atau dibuka di browser lain. Kunci pesanannya tidak disebut di sini, jadi pembeli membuka lagi pesanannya sendiri
  if (!p) return Response.redirect(situs(env, req) + '/pesanan/?izin=basi', 302);
  await env.DB.prepare('UPDATE pesanan SET izin = NULL WHERE kode = ?').bind(p.kode).run(); const pulang = `${situs(env, req)}/pesanan/?k=${p.k}`;
  if (!o) return Response.redirect(pulang + '&izin=gagal', 302); if (!url.searchParams.get('code')) return Response.redirect(pulang + '&izin=batal', 302);
  const r = await fetch('https://dash.cloudflare.com/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + btoa(`${o.id}:${o.rahasia}`) }, body: new URLSearchParams({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: situs(env, req) + '/api/terbit/kembali' }) });
  const d = await r.json().catch(() => ({})); if (!r.ok || !d.access_token) { console.error('oauth', r.status, d.error || ''); return Response.redirect(pulang + '&izin=gagal', 302); }
  return new Response(null, { status: 302, headers: { Location: pulang + '&izin=ok', 'Set-Cookie': await kunciCookie(env, p.k, d.access_token), 'Cache-Control': 'no-store' } });
}
/* Jalan lain tanpa tombol izin: pembeli menempel token API buatannya sendiri */
async function izinToken(req, url, env) {
  const p = await cariLunas(env, url.searchParams.get('k'), SIAP, 'k, paket, status'), t = String((await badan(req, 2000)).token || '').trim(); if (!/^[\w-]{30,200}$/.test(t)) throw new Galat(400, 'Token itu belum benar. Salin lagi seluruhnya dari Cloudflare.');
  const a = await cf(t, '/accounts').catch(() => []); if (!a.length) throw new Galat(400, 'Token itu ditolak Cloudflare. Pastikan dibuat dari tautan di atas.');
  return json({ ok: true }, 200, { 'Set-Cookie': await kunciCookie(env, p.k, t) });
}
const SKEMA_TOKO = `CREATE TABLE IF NOT EXISTS toko (id INTEGER PRIMARY KEY CHECK (id = 1), isi TEXT NOT NULL, versi INTEGER NOT NULL, diubah INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sandi (id INTEGER PRIMARY KEY CHECK (id = 1), garam TEXT NOT NULL, hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS foto (id TEXT PRIMARY KEY, tipe TEXT NOT NULL, isi TEXT NOT NULL, dibuat INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS coba (ip TEXT NOT NULL, waktu INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS pesanan (id TEXT PRIMARY KEY, kunci TEXT NOT NULL, status TEXT NOT NULL, cara TEXT NOT NULL, nama TEXT NOT NULL, wa TEXT NOT NULL, alamat TEXT NOT NULL, catatan TEXT, barang TEXT NOT NULL, subtotal INTEGER NOT NULL, ongkir INTEGER NOT NULL, unik INTEGER NOT NULL, total INTEGER NOT NULL, bayar TEXT, dicek INTEGER NOT NULL DEFAULT 0, ip TEXT, dibuat INTEGER NOT NULL, diubah INTEGER NOT NULL, kurir TEXT, lewat TEXT);
CREATE INDEX IF NOT EXISTS pesanan_waktu ON pesanan (dibuat);
CREATE TABLE IF NOT EXISTS bukti (id TEXT PRIMARY KEY, tipe TEXT NOT NULL, isi TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS rahasia (id TEXT PRIMARY KEY, isi TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tarif (id TEXT PRIMARY KEY, isi TEXT NOT NULL, dibuat INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS pakai (bulan TEXT PRIMARY KEY, n INTEGER NOT NULL);`;
const RUTE_TOKO = JSON.stringify({ version: 1, include: ['/', '/api/*', '/foto/u/*'], exclude: [] }), HEADER_TOKO = '/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n/kelola/*\n  Referrer-Policy: no-referrer\n';
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'toko';
async function siapkanProyek(req, url, env) {
  const p = await cariLunas(env, url.searchParams.get('k'), SIAP, "kode, k, paket, status, akun, proyek, basis, alamat, json_extract(isi, '$.nama') AS toko"), t = await bukaCookie(req, env, p.k), daftar = await cf(t, '/accounts');
  if (!daftar.length) throw new Galat(400, 'Tidak ada akun Cloudflare yang diizinkan.'); const akun = (daftar.find(a => a.id === p.akun) || daftar[0]).id;
  let pr = null; if (p.proyek && p.akun === akun) pr = await cf(t, `/accounts/${akun}/pages/projects/${p.proyek}`).catch(e => { if (e.asli === 404) return null; throw e; });
  for (let i = 0; !pr && i < 4; i++) { const name = slug(p.toko) + (i ? '-' + acak(2) : ''); try { pr = await cf(t, `/accounts/${akun}/pages/projects`, { method: 'POST', body: JSON.stringify({ name, production_branch: 'main' }) }); } catch (e) { if (i === 3 || !(e.asli === 409 || e.kode.includes(8000002) || /already exists/i.test(e.message))) throw e; } }
  await env.DB.prepare('UPDATE pesanan SET akun = ?, proyek = ? WHERE kode = ?').bind(akun, pr.name, p.kode).run();
  // Database produk toko, juga di akun pembeli. Kalau pernah dibuat, isinya tetap dipakai
  let basis = p.akun === akun && p.basis ? await cf(t, `/accounts/${akun}/d1/database/${p.basis}`).then(d => d.uuid, e => { if (e.asli === 404) return ''; throw e; }) : '';
  if (!basis) basis = (await cf(t, `/accounts/${akun}/d1/database`, { method: 'POST', body: JSON.stringify({ name: `toko-${pr.name}-${acak(2)}`, primary_location_hint: 'apac' }) })).uuid;
  await cf(t, `/accounts/${akun}/d1/database/${basis}/query`, { method: 'POST', body: JSON.stringify({ sql: SKEMA_TOKO }) });
  const setelan = { d1_databases: { DB: { id: basis } }, env_vars: { KUNCI: { type: 'secret_text', value: await kunciDasbor(p.k) }, KODE: { type: 'plain_text', value: p.kode }, WFACTORY: { type: 'plain_text', value: situs(env, req) }, ONGKIR: { type: 'plain_text', value: ONGKIR.includes(p.paket) ? '1' : '' } }, compatibility_date: '2026-12-01' };
  await cf(t, `/accounts/${akun}/pages/projects/${pr.name}`, { method: 'PATCH', body: JSON.stringify({ deployment_configs: { production: setelan } }) });
  await env.DB.prepare('UPDATE pesanan SET basis = ? WHERE kode = ?').bind(basis, p.kode).run();
  return json({ jwt: (await cf(t, `/accounts/${akun}/pages/projects/${pr.name}/upload-token`)).jwt, alamat: 'https://' + pr.subdomain });
}
async function teruskan(req, url, env) {
  await cariLunas(env, url.searchParams.get('k'), SIAP, 'paket, status'); const l = { cek: 'check-missing', unggah: 'upload', catat: 'upsert-hashes' }[url.searchParams.get('langkah')]; if (!l) throw new Galat(400, 'Langkah tidak dikenal.');
  const r = await fetch(`${CF}/pages/assets/${l}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (req.headers.get('X-Unggah') || '') }, body: await req.arrayBuffer() });
  return new Response(r.body, { status: r.ok ? 200 : 502, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
/* Bentuk kiriman kode server yang sama dengan alat resmi Cloudflare: formulir di dalam formulir */
const bungkus = kode => { const f = new FormData(); f.append('metadata', JSON.stringify({ main_module: '_worker.js' })); f.append('_worker.js', new File([kode], '_worker.js', { type: 'application/javascript+module' })); return new Response(f).blob(); };
async function rilis(req, url, env) {
  const p = await cariLunas(env, url.searchParams.get('k'), SIAP, 'kode, k, paket, status, akun, proyek, basis'), t = await bukaCookie(req, env, p.k), m = (await badan(req, 20000)).manifest;
  if (!m || !m['/index.html'] || Object.entries(m).some(([a, b]) => !/^\/[\w./-]{1,80}$/.test(a) || !/^[0-9a-f]{32}$/.test(b))) throw new Galat(400, 'Daftar file tidak terbaca.'); if (!p.proyek || !p.basis) throw new Galat(409, 'Proyek belum disiapkan.');
  const f = new FormData(); f.append('manifest', JSON.stringify(m)); f.append('branch', 'main');
  f.append('_headers', new File([HEADER_TOKO], '_headers')); f.append('_routes.json', new File([RUTE_TOKO], '_routes.json')); f.append('_worker.bundle', new File([await bungkus(DASBOR.server)], '_worker.bundle'));
  await cf(t, `/accounts/${p.akun}/pages/projects/${p.proyek}/deployments`, { method: 'POST', body: f });
  const pr = await cf(t, `/accounts/${p.akun}/pages/projects/${p.proyek}`), alamat = 'https://' + pr.subdomain; await env.DB.prepare('UPDATE pesanan SET alamat = ? WHERE kode = ?').bind(alamat, p.kode).run();
  return json({ alamat });
}

export async function tangani(req, env) {
  const url = new URL(req.url), rute = req.method + ' ' + url.pathname.replace(/^\/api/, '').replace(/\/$/, ''), k = url.searchParams.get('k');
  try {
    // Permintaan yang mengubah data hanya diterima dari halaman Wfactory sendiri. Kabar Midtrans datang tanpa Origin.
    const asal = req.headers.get('Origin'); if (req.method !== 'GET' && asal && asal !== url.origin && asal !== situs(env, req)) throw new Galat(403, 'Asal permintaan tidak diizinkan.');
    switch (rute) {
      case 'GET /harga': return json(await daftarHarga(env));
      case 'GET /info': return json(await info(env));
      case 'POST /lihat': return await lihat(req, env);
      case 'POST /pesanan': return await pesananBaru(req, env);
      case 'GET /pesanan': return await lihatPesanan(url, env);
      case 'PUT /pesanan': { const p = await cariLunas(env, k, URUT, 'kode, paket, status, alamat, basis'); if (p.basis && p.alamat) throw new Galat(409, 'Toko ini sudah online. Ubah isinya dari dasbor tokomu.'); await env.DB.prepare('UPDATE pesanan SET isi = ? WHERE kode = ?').bind(periksaIsi((await badan(req)).isi), p.kode).run(); return json({ ok: true }); }
      case 'POST /cari': { const b = await badan(req, 2000), p = await env.DB.prepare('SELECT k FROM pesanan WHERE kode = ? AND email = ?').bind(String(b.kode || '').trim().toUpperCase(), String(b.email || '').trim().toLowerCase()).first(); if (!p) throw new Galat(404, 'Tidak ada pesanan dengan kode dan email itu.'); return json({ k: p.k }); }
      case 'POST /naik': return await naik(req, env, k);
      case 'GET /toko/hak': case 'POST /toko/tarif': return await toko(req, url, env, rute);
      case 'POST /notif': return await kabarBayar(await badan(req, 20000), env);
      case 'GET /berkas': { const p = await cariLunas(env, k, URUT.slice(1), 'desain, paket, status, isi'); const berkas = { ...INTI, ...DESAIN[p.desain] }; if (!berkas['index.html'].includes('gerak.js')) delete berkas['gerak.js']; return json(`{"desain":${JSON.stringify(p.desain)},"berkas":${JSON.stringify(berkas)},"dasbor":${JSON.stringify(SIAP.includes(p.paket) ? DASBOR.berkas : {})},"isi":${p.isi}}`); }
      case 'GET /prompt': return await lihatPrompt(k, env);
      case 'GET /terbit/mulai': return await izinMulai(req, url, env);
      case 'GET /terbit/kembali': return await izinKembali(req, url, env);
      case 'POST /terbit/token': return await izinToken(req, url, env);
      case 'POST /terbit/proyek': return await siapkanProyek(req, url, env);
      case 'POST /terbit/unggah': return await teruskan(req, url, env);
      case 'POST /terbit/rilis': return await rilis(req, url, env);
    }
    if (url.pathname.startsWith('/api/admin/')) return await kantor(req, env, rute);
    throw new Galat(404, 'Tidak ditemukan.');
  } catch (e) {
    if (!(e instanceof Galat)) console.error(e && e.stack || e);
    return json({ galat: e instanceof Galat ? e.message : 'Ada gangguan di server. Coba lagi sebentar.' }, e instanceof Galat ? e.status : 500);
  }
}
