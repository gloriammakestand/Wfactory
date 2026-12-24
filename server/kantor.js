/* Dasbor pemilik Wfactory di /admin/: pesanan, harga, desain yang dijual, prompt, dan nomor bantuan.
   Masuk memakai SANDI_ADMIN, rahasia yang diisi langsung di Cloudflare. */
import { DESAIN } from './_isi.js';
import { Galat, json, hash, sama, badan, info, bayarSiap, modeUji } from './api.js';
const UMUR = 7 * 864e5, PROMPT = () => ['_umum', ...Object.keys(DESAIN)];

const kunciHmac = async env => crypto.subtle.importKey('raw', new TextEncoder().encode(await hash('SHA-256', 'wf-admin:' + env.SANDI_ADMIN + ':' + (env.KUNCI_BAYAR || env.MIDTRANS_SERVER_KEY || ''))), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const cap = async (env, habis) => [...new Uint8Array(await crypto.subtle.sign('HMAC', await kunciHmac(env), new TextEncoder().encode('admin:' + habis)))].map(x => x.toString(16).padStart(2, '0')).join('');
const kue = (isi, umur) => ({ 'Set-Cookie': `wf_admin=${isi}; Path=/api/admin; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
async function sah(req, env) { const m = (req.headers.get('Cookie') || '').match(/(?:^|; )wf_admin=(\d{13})\.([0-9a-f]{64})/); return !!(m && Number(m[1]) > Date.now() && sama(m[2], await cap(env, m[1]))); }

async function masuk(req, env) {
  const kini = Date.now(), ip = (await hash('SHA-256', 'admin' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), s = String((await badan(req, 2000)).sandi || '');
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM coba WHERE ip = ? AND waktu > ?').bind(ip, kini - 9e5).first()).n >= 8) throw new Galat(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  if (!sama(await hash('SHA-256', s), await hash('SHA-256', env.SANDI_ADMIN))) { await env.DB.batch([env.DB.prepare('INSERT INTO coba (ip, waktu) VALUES (?, ?)').bind(ip, kini), env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(kini - 36e5)]); throw new Galat(401, 'Kata sandi salah.'); }
  return json({ ok: true }, 200, kue(`${kini + UMUR}.${await cap(env, kini + UMUR)}`, UMUR / 1000));
}
async function data(env) {
  const [pesanan, hitung, prompt, i, tambahan] = await Promise.all([
    env.DB.prepare("SELECT kode, k, desain, paket, harga, nama, email, status, metode, dibuat, dibayar, alamat, langganan, json_extract(isi, '$.nama') AS toko, json_extract(isi, '$.wa') AS wa FROM pesanan ORDER BY dibuat DESC LIMIT 300").all(),
    // Bulan berjalan dihitung menurut jam WIB
    env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(harga), 0) AS total, COALESCE(SUM(CASE WHEN dibayar >= ?1 THEN harga END), 0) AS bulan, COUNT(CASE WHEN dibayar >= ?1 THEN 1 END) AS nbulan FROM (SELECT harga, dibayar FROM pesanan WHERE status = 'lunas' UNION ALL SELECT harga, dibayar FROM tambahan WHERE status = 'lunas')").bind(awalBulan()).first(),
    env.DB.prepare("SELECT kunci, nilai FROM atur WHERE kunci LIKE 'prompt:%'").all(), info(env), env.DB.prepare("SELECT kode, untuk, ke, harga, metode, dibayar FROM tambahan WHERE status = 'lunas' ORDER BY dibayar DESC LIMIT 300").all()]);
  return json({ pesanan: pesanan.results, tambahan: tambahan.results, hitung, prompt: Object.fromEntries(prompt.results.map(x => [x.kunci.slice(7), x.nilai])), desain: Object.keys(DESAIN), ...i, uji: modeUji(env), midtrans: bayarSiap(env) });
}
const awalBulan = () => { const d = new Date(Date.now() + 252e5); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - 252e5; };
async function atur(req, env) {
  const b = await badan(req, 60000), taruh = [], isi = (k, v) => taruh.push(env.DB.prepare('INSERT INTO atur (kunci, nilai) VALUES (?1, ?2) ON CONFLICT (kunci) DO UPDATE SET nilai = ?2').bind(k, v));
  for (const [p, n] of Object.entries(b.harga || {})) { if (!['siap', 'ongkir', 'template', 'prompt', 'langganan'].includes(p) || !Number.isInteger(n) || n < 1000 || n > 1e6) throw new Galat(400, 'Harga dari Rp1.000 sampai Rp1.000.000, tanpa koma.'); isi('harga:' + p, String(n)); }
  if (b.sembunyi) { const l = b.sembunyi.filter(d => Object.hasOwn(DESAIN, d)); if (l.length >= Object.keys(DESAIN).length) throw new Galat(400, 'Minimal satu desain harus tetap dijual.'); isi('sembunyi', l.join(',')); }
  if (b.langganan !== undefined) isi('langganan', b.langganan ? '1' : '0');
  if (b.bantuan !== undefined) { const w = String(b.bantuan).replace(/\D/g, '').replace(/^0/, '62'); if (w && (w.length < 9 || w.length > 16)) throw new Galat(400, 'Nomor WhatsApp belum benar.'); isi('bantuan', w); }
  for (const [k, v] of Object.entries(b.prompt || {})) { if (!PROMPT().includes(k) || typeof v !== 'string' || !v.trim()) throw new Galat(400, 'Prompt masih kosong.'); isi('prompt:' + k, v); }
  if (taruh.length) await env.DB.batch(taruh); return json({ ok: true, ...await info(env) });
}
export async function kantor(req, env, rute) {
  if (String(env.SANDI_ADMIN || '').length < 8) throw new Galat(503, 'Isi dulu SANDI_ADMIN di Cloudflare, minimal 8 huruf atau angka.');
  if (rute === 'POST /admin/masuk') return masuk(req, env);
  if (rute === 'POST /admin/keluar') return json({ ok: true }, 200, kue('', 0));
  if (!await sah(req, env)) throw new Galat(401, 'Masuk dulu.');
  if (rute === 'GET /admin/data') return data(env);
  if (rute === 'PUT /admin/atur') return atur(req, env);
  throw new Galat(404, 'Tidak ditemukan.');
}
