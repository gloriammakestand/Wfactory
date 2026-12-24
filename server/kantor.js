/* Dasbor pemilik Wfactory di /admin/: penjualan, pembeli, harga, desain yang dijual, prompt, nomor bantuan, dan kabar ke HP.
   Masuk memakai SANDI_ADMIN, rahasia yang diisi langsung di Cloudflare. */
import { DESAIN } from './_isi.js';
import { Galat, json, hash, sama, badan, info, bayarSiap, modeUji, cekUlang, kuota, pakaiSemua } from './api.js';
const UMUR = 7 * 864e5, PROMPT = () => ['_umum', ...Object.keys(DESAIN)];

/* Kata sandi awal ada di SANDI_ADMIN. Setelah diganti dari /admin/, yang berlaku adalah sidiknya di tabel atur, dicampur rahasia server
   supaya isi database saja tidak cukup untuk menebaknya. Mengganti SANDI_ADMIN di Cloudflare membatalkan sidik itu, jadi berguna kalau lupa. */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), rahasia = env => env.KUNCI_BAYAR || env.MIDTRANS_SERVER_KEY || env.SANDI_ADMIN;
const hmac = async (kunci, isi) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(await hash('SHA-256', kunci)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(isi)));
const sidik = (env, s, garam) => hmac('wf-sandi:' + rahasia(env), garam + ':' + s);
async function sandiKini(env) {
  const awal = await sidik(env, env.SANDI_ADMIN, 'awal'), a = await env.DB.prepare("SELECT nilai FROM atur WHERE kunci = 'admin:sandi'").first(), d = a ? JSON.parse(a.nilai) : null;
  return d && d.awal === awal ? { garam: d.garam, isi: d.isi, awal, asli: false } : { garam: 'awal', isi: awal, awal, asli: true };
}
const cap = (env, sandi, habis) => hmac('wf-admin:' + sandi.isi + ':' + rahasia(env), 'admin:' + habis);
const kue = (isi, umur) => ({ 'Set-Cookie': `wf_admin=${isi}; Path=/api/admin; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
const sesi = async (env, sandi) => { const habis = Date.now() + UMUR; return kue(`${habis}.${await cap(env, sandi, habis)}`, UMUR / 1000); };
async function sah(req, env) { const m = (req.headers.get('Cookie') || '').match(/(?:^|; )wf_admin=(\d{13})\.([0-9a-f]{64})/); return !!(m && Number(m[1]) > Date.now() && sama(m[2], await cap(env, await sandiKini(env), m[1]))); }

// Sandi yang salah dibatasi 8 kali per jaringan dan 60 kali dari semua jaringan dalam 15 menit
async function cobaSandi(req, env, s) {
  const kini = Date.now(), ip = (await hash('SHA-256', 'admin' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), n = await env.DB.prepare('SELECT COUNT(*) AS semua, COUNT(CASE WHEN ip = ?1 THEN 1 END) AS ini FROM coba WHERE waktu > ?2').bind(ip, kini - 9e5).first();
  if (n.ini >= 8 || n.semua >= 60) throw new Galat(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  const k = await sandiKini(env); if (sama(await sidik(env, s, k.garam), k.isi)) return k;
  await env.DB.batch([env.DB.prepare('INSERT INTO coba (ip, waktu) VALUES (?, ?)').bind(ip, kini), env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(kini - 36e5)]); throw new Galat(401, 'Kata sandi salah.');
}
async function masuk(req, env) { return json({ ok: true }, 200, await sesi(env, await cobaSandi(req, env, String((await badan(req, 2000)).sandi || '')))); }
async function gantiSandi(req, env) {
  const b = await badan(req, 2000), baru = String(b.baru || ''); if (baru.length < 10) throw new Galat(400, 'Kata sandi baru minimal 10 huruf atau angka.'); if (baru === b.lama) throw new Galat(400, 'Kata sandi baru masih sama dengan yang lama.'); if (/^(.)\1+$|password|sandi|admin|wfactory|fucktherules/i.test(baru)) throw new Galat(400, 'Kata sandi itu mudah ditebak. Pakai gabungan beberapa kata yang hanya kamu tahu.');
  const k = await cobaSandi(req, env, String(b.lama || '')), garam = crypto.randomUUID(), isi = await sidik(env, baru, garam); await env.DB.prepare("INSERT INTO atur (kunci, nilai) VALUES ('admin:sandi', ?1) ON CONFLICT (kunci) DO UPDATE SET nilai = ?1").bind(JSON.stringify({ garam, isi, awal: k.awal })).run();
  return json({ ok: true }, 200, await sesi(env, { isi }));
}
async function data(env) {
  const [pesanan, hitung, prompt, i, tambahan, kunjung, kabar, sandi, jatah, terpakai] = await Promise.all([
    env.DB.prepare("SELECT kode, k, desain, paket, harga, nama, email, status, metode, dibuat, dibayar, alamat, langganan, catatan, json_extract(isi, '$.nama') AS toko, json_extract(isi, '$.wa') AS wa FROM pesanan ORDER BY dibuat DESC LIMIT 1000").all(),
    // Bulan berjalan dihitung menurut jam WIB
    env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(harga), 0) AS total, COALESCE(SUM(CASE WHEN dibayar >= ?1 THEN harga END), 0) AS bulan, COUNT(CASE WHEN dibayar >= ?1 THEN 1 END) AS nbulan FROM (SELECT harga, dibayar FROM pesanan WHERE status = 'lunas' UNION ALL SELECT harga, dibayar FROM tambahan WHERE status = 'lunas')").bind(awalBulan()).first(),
    env.DB.prepare("SELECT kunci, nilai FROM atur WHERE kunci LIKE 'prompt:%'").all(), info(env), env.DB.prepare("SELECT kode, untuk, ke, harga, metode, dibayar FROM tambahan WHERE status = 'lunas' ORDER BY dibayar DESC LIMIT 1000").all(),
    env.DB.prepare('SELECT hari, apa, n FROM kunjung WHERE hari >= ? ORDER BY hari').bind(hariWIB(Date.now() - 30 * 864e5)).all(), env.DB.prepare('SELECT COUNT(*) AS n FROM kabar').first(), sandiKini(env), kuota(env), pakaiSemua(env)]);
  return json({ pesanan: pesanan.results, tambahan: tambahan.results, kunjung: kunjung.results, kabar: kabar.n, hitung, prompt: Object.fromEntries(prompt.results.map(x => [x.kunci.slice(7), x.nilai])), desain: Object.keys(DESAIN), ...i, kuota: jatah, terpakai, sandiAwal: sandi.asli, uji: modeUji(env), midtrans: bayarSiap(env) });
}
export const hariWIB = t => new Date(t + 252e5).toISOString().slice(0, 10);
const awalBulan = () => { const d = new Date(Date.now() + 252e5); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - 252e5; };
async function atur(req, env) {
  const b = await badan(req, 60000), taruh = [], isi = (k, v) => taruh.push(env.DB.prepare('INSERT INTO atur (kunci, nilai) VALUES (?1, ?2) ON CONFLICT (kunci) DO UPDATE SET nilai = ?2').bind(k, v));
  for (const [p, n] of Object.entries(b.harga || {})) { if (!['siap', 'ongkir', 'plus', 'template', 'prompt', 'langganan'].includes(p) || !Number.isInteger(n) || n < 1000 || n > 1e6) throw new Galat(400, 'Harga dari Rp1.000 sampai Rp1.000.000, tanpa koma.'); isi('harga:' + p, String(n)); }
  if (b.sembunyi) { const l = b.sembunyi.filter(d => Object.hasOwn(DESAIN, d)); if (l.length >= Object.keys(DESAIN).length) throw new Galat(400, 'Minimal satu desain harus tetap dijual.'); isi('sembunyi', l.join(',')); }
  if (b.langganan !== undefined) isi('langganan', b.langganan ? '1' : '0');
  if (b.kuota !== undefined) { if (![1000, 10000, 25000, 100000].includes(b.kuota)) throw new Galat(400, 'Paket api.co.id tidak dikenal.'); isi('kuota', String(b.kuota)); }
  if (b.instagram !== undefined) { const ig = String(b.instagram).trim().replace(/^(https?:\/\/)?(www\.)?(instagram\.com|ig\.me\/m)\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); if (ig && !/^[\w.]{1,30}$/.test(ig)) throw new Galat(400, 'Nama akun Instagram belum benar.'); isi('instagram', ig); }
  if (b.bantuan !== undefined) { const w = String(b.bantuan).replace(/\D/g, '').replace(/^0/, '62'); if (w && (w.length < 9 || w.length > 16)) throw new Galat(400, 'Nomor WhatsApp belum benar.'); isi('bantuan', w); }
  for (const [k, v] of Object.entries(b.prompt || {})) { if (!PROMPT().includes(k) || typeof v !== 'string' || !v.trim()) throw new Galat(400, 'Prompt masih kosong.'); isi('prompt:' + k, v); }
  if (taruh.length) await env.DB.batch(taruh); return json({ ok: true, ...await info(env) });
}
/* ---------- Kabar ke HP ----------
   Web Push tanpa isi: HP hanya dibangunkan, lalu service worker di /admin/sw.js mengambil isinya dari sini memakai sesi yang sudah masuk.
   Jadi nama pembeli tidak pernah lewat server pihak lain. */
const LAYANAN = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com)\//, ES = { name: 'ECDSA', namedCurve: 'P-256' };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), teks64 = o => b64(new TextEncoder().encode(JSON.stringify(o)));
async function kunciKabar(env) {
  const baca = () => env.DB.prepare("SELECT nilai FROM atur WHERE kunci = 'kabar:kunci'").first(); let a = await baca();
  if (!a) { const k = await crypto.subtle.generateKey(ES, true, ['sign', 'verify']), n = JSON.stringify({ rahasia: await crypto.subtle.exportKey('jwk', k.privateKey), umum: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }); await env.DB.prepare("INSERT OR IGNORE INTO atur (kunci, nilai) VALUES ('kabar:kunci', ?)").bind(n).run(); a = await baca(); }
  return JSON.parse(a.nilai);
}
export async function beritahu(env) {
  const l = (await env.DB.prepare('SELECT ujung FROM kabar LIMIT 10').all()).results; if (!l.length) return 0; const k = await kunciKabar(env), kunci = await crypto.subtle.importKey('jwk', k.rahasia, ES, false, ['sign']);
  const r = await Promise.all(l.map(async ({ ujung }) => {
    const isi = `${teks64({ typ: 'JWT', alg: 'ES256' })}.${teks64({ aud: new URL(ujung).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: env.SITUS || 'https://web.fucktherules.my.id' })}`, cap = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kunci, new TextEncoder().encode(isi)));
    const h = await fetch(ujung, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', 'Content-Length': '0', Authorization: `vapid t=${isi}.${cap}, k=${k.umum}` }, signal: AbortSignal.timeout(4000) }).catch(() => ({ status: 0 }));
    if (h.status === 404 || h.status === 410) await env.DB.prepare('DELETE FROM kabar WHERE ujung = ?').bind(ujung).run(); return h.status >= 200 && h.status < 300;
  })); return r.filter(Boolean).length;
}
async function kabarTerbaru(env) {
  const p = await env.DB.prepare("SELECT paket, harga, dibayar, nama FROM (SELECT paket, harga, dibayar, nama FROM pesanan WHERE status = 'lunas' UNION ALL SELECT t.ke, t.harga, t.dibayar, p.nama FROM tambahan t JOIN pesanan p ON p.kode = t.untuk WHERE t.status = 'lunas') ORDER BY dibayar DESC LIMIT 1").first(); return json({ pesanan: p || null });
}
async function pasangKabar(req, env) {
  const ujung = String((await badan(req, 3000)).ujung || ''); if (!LAYANAN.test(ujung) || ujung.length > 1000) throw new Galat(400, 'Browser ini belum mendukung kabar ke HP. Coba lewat Chrome.');
  await env.DB.batch([env.DB.prepare('INSERT INTO kabar (ujung, dibuat) VALUES (?1, ?2) ON CONFLICT (ujung) DO UPDATE SET dibuat = ?2').bind(ujung, Date.now()), env.DB.prepare('DELETE FROM kabar WHERE ujung NOT IN (SELECT ujung FROM kabar ORDER BY dibuat DESC LIMIT 10)')]); return json({ ok: true });
}
export async function kantor(req, env, rute) {
  if (String(env.SANDI_ADMIN || '').length < 8) throw new Galat(503, 'Isi dulu SANDI_ADMIN di Cloudflare, minimal 8 huruf atau angka.');
  if (rute === 'POST /admin/masuk') return masuk(req, env);
  if (rute === 'POST /admin/keluar') return json({ ok: true }, 200, kue('', 0));
  if (!await sah(req, env)) throw new Galat(401, 'Masuk dulu.');
  if (rute === 'GET /admin/data') return data(env);
  if (rute === 'POST /admin/sandi') return gantiSandi(req, env);
  if (rute === 'PUT /admin/atur') return atur(req, env);
  if (rute === 'PUT /admin/catatan') { const b = await badan(req, 8000); await env.DB.prepare('UPDATE pesanan SET catatan = ? WHERE kode = ?').bind(String(b.catatan || '').trim().slice(0, 1000), String(b.kode || '')).run(); return json({ ok: true }); }
  if (rute === 'POST /admin/cek') return json({ status: await cekUlang(env, String((await badan(req, 500)).kode || '')) });
  if (rute === 'GET /admin/kabar') return kabarTerbaru(env);
  if (rute === 'GET /admin/kabar/kunci') return json({ kunci: (await kunciKabar(env)).umum });
  if (rute === 'POST /admin/kabar') return pasangKabar(req, env);
  if (rute === 'POST /admin/kabar/lepas') { await env.DB.prepare('DELETE FROM kabar WHERE ujung = ?').bind(String((await badan(req, 3000)).ujung || '')).run(); return json({ ok: true }); }
  if (rute === 'POST /admin/kabar/uji') return json({ terkirim: await beritahu(env) });
  throw new Galat(404, 'Tidak ditemukan.');
}
