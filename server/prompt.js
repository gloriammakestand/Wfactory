// Mengisi prompt mentah dengan nama, warna, dan produk pilihan pembeli
const JENIS = { kaos: 'kaos', panjang: 'kaos lengan panjang', hoodie: 'hoodie', topi: 'topi', tas: 'tas kanvas' };
const HURUF = { etalase: 'Tenor Sans dan Instrument Sans', lembar: 'Italiana dan Figtree', gantungan: 'Urbanist, tebal 300 untuk judul dan 400 untuk isi', rilis: 'Julius Sans One dan Mulish', ramping: 'Jost, tebal 300 untuk judul dan 400 untuk isi', klasik: 'Bodoni Moda dan Karla', tegas: 'Archivo, tebal 500 untuk judul dan 400 untuk isi', mesin: 'Chivo Mono tebal 300 dan Chivo' };
const GERAK = { penuh: 'penuh, seperti yang dijelaskan di bawah', halus: 'halus, perpindahan pendek tanpa hentakan', mati: 'tanpa animasi' };
const satu = s => String(s ?? '').replace(/\s+/g, ' ').trim();
export function isiPrompt(P, desain, C) {
  const w = C.warna || {}, h = C.hero || {}, t = C.tentang || {}, rp = n => 'Rp' + (Number(n) || 0).toLocaleString('id-ID');
  const produk = (C.produk || []).map((p, i) => `${i + 1}. ${satu(p.nama)}, ${JENIS[p.jenis] || 'kaos'}, ${rp(p.harga)}${p.coret > p.harga ? ` (harga coret ${rp(p.coret)})` : ''}, warna ${satu(p.warna) || 'bebas'}${p.habis ? ', stok habis' : ''}${p.stok > 0 ? `, dibuat ${Number(p.stok)}, sisa ${Number(p.sisa) || 0}` : ''}${p.label ? `, label "${satu(p.label)}"` : ''}.${p.ket ? ' ' + satu(p.ket) : ''}`).join('\n');
  const kontak = [['WhatsApp', C.wa], ['Instagram', C.instagram], ['TikTok', C.tiktok], ['Marketplace', C.marketplace], ['Alamat', C.alamat], ['Jam buka', C.jam], ['Waktu rilis', C.rilis]].filter(x => x[1]).map(x => `- ${x[0]}: ${satu(x[1])}`).join('\n');
  const v = { nama: satu(C.nama), tagline: satu(C.tagline), latar: w.latar, teks: w.teks, aksen: w.aksen, kedua: w.kedua, huruf: HURUF[C.huruf] || HURUF.etalase, gerak: GERAK[C.animasi] || GERAK.penuh, judul: satu(h.judul), pembuka: satu(h.teks), tombol: satu(h.tombol), pengumuman: (C.pengumuman || []).map(satu).join(' / '), tentang: satu(t.judul), cerita: satu(t.teks), ukuran: (C.ukuran || []).map(satu).join(', '), produk, kontak };
  return (P._umum || '').replace('{{desain}}', () => P[desain] || '').replace(/\{\{(\w+)\}\}/g, (a, k) => v[k] ?? '');
}
