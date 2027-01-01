/* Coba kaos di foto pembeli, mengikuti cara kerja toko Gloriam tapi memakai jatah Workers AI akun ini.
   Foto hanya lewat di memori: tidak ditulis ke database, log, atau penyimpanan lain.
   Berhenti sebelum jatah gratis harian (10.000 neuron) habis, jadi tidak menimbulkan biaya. */
import { Galat } from './server.js';
const GAMBAR = '@cf/black-forest-labs/flux-2-klein-4b', LIHAT = '@cf/google/gemma-4-26b-a4b-it';
const BIAYA_GAMBAR = 115, BIAYA_LIHAT = 15, BATAS = 9000;
const SABLON = 'Keep the printed graphic identical to image 1: same lettering, same colours, same size relative to the shirt, same position on the chest. Natural fabric folds and shading that match the light of the scene.';
const TETAP = 'Keep the face, hair, expression, body shape, pose, hands, phone, background, framing and lighting of image 0 exactly unchanged.';
const PERINTAH = {
    biasa: `Virtual try-on photo edit. Replace the top worn by the person in image 0 with the exact t-shirt shown in image 1. ${SABLON} Oversized boxy fit. Keep skirt and trousers as they are. ${TETAP}`,
    jaket: `Virtual try-on photo edit. The person in image 0 wears an open jacket or hoodie. Keep that jacket with its long sleeves exactly as it is and replace only the shirt under it with the exact t-shirt shown in image 1. ${SABLON} ${TETAP}`,
    tertutup: `Virtual try-on photo edit. The person in image 0 wears a headscarf and modest clothing with fully covered arms. Add the exact t-shirt shown in image 1 on top of the clothing they already wear, like a loose oversized layer. The original long sleeves stay fully visible, in their original colour, from the t-shirt sleeve down to the wrist, on both arms, with no bare skin. The headscarf keeps its colour, plain fabric and length, covers neck and shoulders, and its front end is swept over one shoulder so that the graphic on the chest of the t-shirt is visible. No graphic on the headscarf. The skirt or trousers stay as they are. ${SABLON} ${TETAP}`,
    tertutup2: `Virtual try-on photo edit. Dress the person in image 0 in the exact t-shirt shown in image 1. ${SABLON} Oversized boxy fit. Never show more skin than in image 0: the arms are covered in image 0, so a long sleeve undershirt in the original sleeve colour stays visible from the t-shirt sleeve down to the wrist. Keep the headscarf with the same length, drape and colour, lying over the t-shirt. Keep skirt and trousers as they are. ${TETAP}`
};
const TANYA_FOTO = 'Look at this photo. Answer with JSON only, no other text: {"people": number of people clearly in the foreground, "upper_body": true if the shoulders and chest of the main person are visible, "headscarf": true if the main person wears a hijab or headscarf, "scarf_over_chest": true if that headscarf hangs down over the middle of the chest so that it would hide a print on a shirt, "open_jacket": true if the main person wears an open jacket, hoodie or shirt over another shirt, "indecent": true if there is nudity or underwear, "small_child": true if the main person looks younger than about 13, "face_box": [ymin, xmin, ymax, xmax] of the face of the main person, scaled 0 to 1000}';
const PANJANG = p => p === 'tertutup' || p === 'tertutup2'
    ? `Virtual try-on photo edit. Dress the person in image 0 in the exact long sleeve t-shirt shown in image 1, with sleeves down to the wrists and no bare arms. ${SABLON} Oversized boxy fit. Keep the headscarf with the same length, drape and colour. Keep skirt and trousers as they are. ${TETAP}`
    : PERINTAH[p].replaceAll('t-shirt', 'long sleeve t-shirt') + ' The sleeves of that t-shirt reach down to the wrists.';
const base64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };

const batasi = (janji, ms) => Promise.race([janji, new Promise((_, no) => setTimeout(() => no(new Error('lama')), ms))]);
async function lihat(env, foto, tanya, ulang = 1) {
    try {
        const r = await batasi(env.AI.run(LIHAT, { max_tokens: 160, temperature: 0, chat_template_kwargs: { enable_thinking: false }, messages: [{ role: 'user', content: [{ type: 'text', text: tanya }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + base64(foto) } }] }] }), 7000);
        const t = r?.choices?.[0]?.message?.content ?? r?.response ?? '';
        return typeof t === 'object' ? t : JSON.parse(String(t).match(/\{[\s\S]*\}/)[0]);
    } catch (e) { return ulang ? lihat(env, foto, tanya, ulang - 1) : { gagal: String(e && e.message || e).slice(0, 200) }; }
}
async function pakaikan(env, perintah, foto, kaos, lebar, tinggi) {
    const m = new FormData();
    m.append('prompt', perintah); m.append('width', String(lebar)); m.append('height', String(tinggi));
    m.append('input_image_0', new Blob([foto], { type: 'image/jpeg' }), 'foto.jpg'); m.append('input_image_1', new Blob([kaos], { type: 'image/jpeg' }), 'kaos.jpg');
    const b = new Response(m), r = await env.AI.run(GAMBAR, { multipart: { body: b.body, contentType: b.headers.get('content-type') } });
    return Uint8Array.from(atob(r.image), c => c.charCodeAt(0));
}

const TOLAK = { tidak_cocok: "That photo can't be used. Try another one.", tidak_ada_orang: "There's no person in that photo.", kurang_terlihat: "Your shoulders and chest must be visible.", jilbab_panjang: "The hijab covers the chest, so the print won't show. Try another photo." };
export async function cobaFoto(req, env, produk, url, catat) {
    if (Number(req.headers.get('content-length') || 9e9) > 1.5e6) throw new Galat(413, "That photo is too large.");
    const foto = new Uint8Array(await req.arrayBuffer()); if (foto[0] !== 0xff || foto[1] !== 0xd8) throw new Galat(400, "We can't read that photo.");
    const apa = 'ai:' + new Date().toISOString().slice(0, 10);
    // jatah dipesan dulu sebelum AI dipanggil, jadi banyak pembeli sekaligus pun tidak bisa melewati batas
    const pesan = async n => !!(await env.DB.prepare('INSERT INTO pakai (apa, n) VALUES (?1, ?2) ON CONFLICT (apa) DO UPDATE SET n = n + ?2 WHERE n + ?2 <= ?3 RETURNING n').bind(apa, n, BATAS).first());
    const kembalikan = n => env.DB.prepare('UPDATE pakai SET n = n - ?2 WHERE apa = ?1').bind(apa, n).run();
    if (!await pesan(BIAYA_LIHAT + BIAYA_GAMBAR)) throw new Galat(429, "Today's try-ons are used up. Try again tomorrow.");
    await catat();
    const warna = (produk.warna || []).find(w => w.nama === url.searchParams.get('warna')), asli = (warna && warna.foto) || [].concat(produk.foto)[0] || '';
    const ambil = asli.startsWith('/') ? env.ASSETS.fetch('https://aset' + asli) : /^https:\/\/res\.cloudinary\.com\//.test(asli) ? fetch(asli.replace('/upload/', '/upload/f_jpg,q_90,w_900,c_limit/')) : Promise.resolve(new Response(null, { status: 404 }));
    const [g, isi] = await Promise.all([ambil, lihat(env, foto, TANYA_FOTO)]);
    const tolak = isi.gagal ? '' : isi.indecent || isi.small_child ? 'tidak_cocok' : isi.people === 0 ? 'tidak_ada_orang' : isi.upper_body === false ? 'kurang_terlihat' : isi.headscarf && isi.scarf_over_chest ? 'jilbab_panjang' : '';
    if (!g.ok || isi.gagal || tolak) { await kembalikan(BIAYA_GAMBAR); if (isi.gagal) console.error('coba', isi.gagal); throw new Galat(tolak ? 422 : 502, TOLAK[tolak] || "Try-on isn't working right now. Try again in a moment."); }
    const kaos = await g.arrayBuffer(), urutan = isi.headscarf ? ['tertutup', 'tertutup2'] : isi.open_jacket ? ['jaket', 'biasa'] : ['biasa', 'biasa'];
    for (const [i, p] of urutan.entries()) {
        if (i && !await pesan(BIAYA_GAMBAR)) break;
        try { return new Response(await pakaikan(env, produk.lenganPanjang ? PANJANG(p) : PERINTAH[p], foto, kaos, 768, 1024), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } }); } catch (e) { console.error('coba', String(e && e.message || e).slice(0, 160)); }
    }
    throw new Galat(502, "Try-on isn't working right now. Try again in a moment.");
}
