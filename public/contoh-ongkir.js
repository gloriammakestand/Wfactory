/* Contoh checkout dengan ongkir otomatis di halaman demo: /demo/<desain>/?contoh=ongkir. Tarifnya karangan dan file ini tidak ikut ke situs pembeli. */
if (/[?&]contoh=ongkir/.test(location.search) && window.TOKO) {
  window.WILAYAH = '/wilayah.json';
  TOKO.bayar = { ...(TOKO.bayar || {}), otomatis: true, asal: { kode: '340411', nama: 'Kec. Depok, Kabupaten Sleman' }, rekening: [{ bank: 'Bank contoh', nomor: '0000000000', nama: 'Toko contoh' }] };
  window.TARIF_CONTOH = (kode, barang) => {
    const p = Number(kode.slice(0, 2)), dasar = p === 34 ? 8000 : p >= 31 && p <= 36 ? 12000 + Math.abs(p - 34) * 3000 : p < 30 ? 32000 : p < 60 ? 28000 : p < 80 ? 45000 : 78000, hari = p === 34 ? '1' : p >= 31 && p <= 36 ? '1 sampai 3' : '3 sampai 6';
    const kilo = Math.max(1, Math.ceil(barang.reduce((a, x) => a + x.jumlah, 0) * .25 - .3));
    return { layanan: [['sicepat', 'SiCepat REG', 0], ['jnt', 'J&T Express EZ', 1000], ['jne', 'JNE REG', 2000]].map(x => ({ id: x[0], nama: x[1] + ' (contoh)', lama: hari, harga: (dasar + x[2]) * kilo })) };
  };
  // Langsung perlihatkan checkout dengan satu barang di keranjang
  const k = 'keranjang:' + location.pathname.replace(/index\.html$/, ''), p = TOKO.produk.find(x => !x.habis && !x.sembunyi);
  try { if (!JSON.parse(localStorage.getItem(k) || '[]').length) localStorage.setItem(k, JSON.stringify([{ nama: p.nama, ukuran: (p.ukuran || TOKO.ukuran || ['M'])[0], jumlah: 1 }])); } catch (e) { /* mode privat */ }
  addEventListener('load', () => { const b = document.querySelector('[data-buka-keranjang]'); if (b) b.click(); });
}
