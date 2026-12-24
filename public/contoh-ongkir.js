/* Toko contoh untuk halaman demo dan editor: cara bayar, tarif, dan servernya karangan, supaya alur pesannya bisa dicoba sampai selesai.
   /demo/<desain>/?contoh=ongkir langsung membuka pemesanan dengan ongkir otomatis. File ini tidak ikut ke situs pembeli. */
(() => {
  const langsung = new URLSearchParams(location.search).get('contoh') === 'ongkir', pilih = { ongkir: langsung, midtrans: false };
  window.WILAYAH = '/wilayah.json';
  window.CONTOH_TOKO = C => {
    const b = C.bayar; if (!b.qris && !b.rekening.length) { b.qris = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAB10lEQVR42u2bwWoDQQxDRf//n93S9VhyyCWggRY0ISHZ9emt0cgeB/XJQqITnehEJ/ovReNZhflZc4V3f9YXPlmJfrP4iJr3c3HA8254+3h3duNQh1w6X8Pbzfs3pfujNaXC+2p+t/rjSEt4X9Tvk9rDvKLfV3iLP3nzij8x8xZ3yAfQqrICQtClJ/zVpnt2Sxx9D29ffoPC3Z6weR+rkvy26ndTnoKy39W6juyXdv0eBTm6TWE5chLeJt4vBgWj6cWHEN7O/F5pzY+SLTS8jf676ACf1J60n15WePv05NUFFp33dFTC21lfljoRsD9IJQ9vox8c370lvWbrDG9vvwpCm03vseDRb7//Hq+NQS5qE97G/D67JKT7TdKI//bvl8O3tG2CSv/kTr1D1FgtrGNZwttcz69jnmK9KTdD0JbfEFWZQx1J/PD26jftt9Y7W8jD21jvlNoVPSbGTP6Et9MP8sQBWm2C/iW8bfWl1JGreTInPMlvc30purKmNSkq4e3cL/c0rHawMl91oV9VWutUbU+YeudK/4RdFO1VpV91j3fxiKE4FZHztDu8Z4JtEGPNRoS3V79rn13KUHL84CV/ovUPaMyzX97w3/kPWaITnehE/5vob8/96OQymC/KAAAAAElFTkSuQmCC'; b.atasNama = 'contoh, bukan untuk membayar'; b.rekening = [['Bank contoh', '0000000000'], ['Dompet digital contoh', '080000000000']].map(x => ({ bank: x[0], nomor: x[1], nama: C.nama })); }
    b.midtrans = pilih.midtrans; b.otomatis = pilih.ongkir; if (pilih.ongkir) b.asal = { kode: '340411', nama: 'Kec. Depok, Kabupaten Sleman' }; else b.ongkir = b.ongkir || 15000;
  };
  const tarif = (kode, barang) => {
    const p = Number(kode.slice(0, 2)), dasar = p === 34 ? 8000 : p >= 31 && p <= 36 ? 12000 + Math.abs(p - 34) * 3000 : p < 30 ? 32000 : p < 60 ? 28000 : p < 80 ? 45000 : 78000, hari = p === 34 ? '1' : p >= 31 && p <= 36 ? '1 sampai 3' : '3 sampai 6';
    const kilo = Math.max(1, Math.ceil(barang.reduce((a, x) => a + x.jumlah, 0) * .25 - .3));
    return [['sicepat', 'SiCepat REG', 0], ['jnt', 'J&T Express EZ', 1000], ['jne', 'JNE REG', 2000]].map(x => ({ id: x[0], nama: x[1] + ' (contoh)', lama: hari, harga: (dasar + x[2]) * kilo }));
  };
  window.SERVER_CONTOH = async (jalur, isi, C) => {
    if (jalur === 'tarif') { const b = JSON.parse(isi); return { layanan: tarif(b.tujuan, b.barang) }; }
    if (jalur.startsWith('pesan/bukti')) return { status: 'cek' }; if (jalur !== 'pesan') return null; const b = JSON.parse(isi);
    if (b.cara === 'midtrans') throw new Error('Ini halaman contoh. Di toko yang sudah terbit, pembeli langsung masuk ke halaman pembayaran Midtrans.');
    const subtotal = b.barang.reduce((a, x) => a + C.produk.find(p => p.nama === x.nama).harga * x.jumlah, 0), ongkir = b.layanan ? tarif(b.tujuan, b.barang).find(x => x.id === b.layanan).harga : C.bayar.ongkir, unik = 127;
    return { id: 'CONTOH', kunci: 'contoh', status: 'baru', cara: b.cara, subtotal, ongkir, unik, total: subtotal + ongkir + unik, bayar: '' };
  };
  // Saklar kecil untuk melihat alur tiap paket
  addEventListener('load', () => {
    const k = document.querySelector('#keranjang .k-langkah'); if (!k) return;
    k.insertAdjacentHTML('afterend', `<style>.k-contoh{display:flex;flex-wrap:wrap;gap:6px 20px;margin:0 0 20px;font-size:.88rem;color:var(--redup)}#keranjang .k-contoh label{display:flex;align-items:center;gap:8px;font-size:inherit;cursor:pointer}#keranjang .k-contoh input{appearance:none;-webkit-appearance:none;width:26px;height:14px;padding:0;border:1px solid var(--redup);border-radius:9px;background:radial-gradient(circle at 6px 50%,var(--redup) 3.5px,transparent 4px);transition:background .3s}#keranjang .k-contoh input:checked{border-color:var(--teks);background:radial-gradient(circle at 18px 50%,var(--teks) 3.5px,transparent 4px)}#keranjang .k-contoh input:focus-visible{outline:1.5px solid var(--teks);outline-offset:3px}#keranjang:has(.k-bayar:not([hidden])) .k-contoh{display:none}</style><div class="k-contoh"><span>Contoh</span><label><input type="checkbox" data-contoh="ongkir"${pilih.ongkir ? ' checked' : ''}>Ongkir otomatis</label><label><input type="checkbox" data-contoh="midtrans">Midtrans</label></div>`);
    k.parentElement.addEventListener('change', e => { const n = e.target.dataset.contoh; if (!n) return; pilih[n] = e.target.checked; dispatchEvent(new Event('toko-ulang')); });
    if (langsung) { const b = document.querySelector('[data-buka-keranjang]'); if (b) b.click(); const l = document.querySelector('[data-menuju="alamat"]'); if (l) l.click(); }
  });
  if (langsung && window.TOKO) { // satu barang di keranjang supaya pemesanannya langsung terlihat
    const k = 'keranjang:' + location.pathname.replace(/index\.html$/, ''), p = TOKO.produk.find(x => !x.habis && !x.sembunyi);
    try { if (!JSON.parse(localStorage.getItem(k) || '[]').length) localStorage.setItem(k, JSON.stringify([{ nama: p.nama, ukuran: (p.ukuran || TOKO.ukuran || ['M'])[0], jumlah: 1 }])); } catch (e) { /* mode privat */ }
  }
})();
