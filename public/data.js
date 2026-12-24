// Daftar desain, palet, dan paket. Harga yang dipakai saat membayar tetap dihitung di server.
window.WF = {
  desain: [
    { id: 'warna', nama: 'Warna', untuk: 'Label yang percaya warna', jenis: 'distro', gerak: true, foto: true, ket: 'Satu barang memenuhi layar dengan warnanya sendiri, lalu jatuh ke tempatnya di daftar.', palet: [
      { nama: 'Kapur', w: ['#f4f2ee', '#16171a', '#16171a', '#d8d2c6'] },
      { nama: 'Malam', w: ['#111216', '#f2f1ee', '#f2f1ee', '#2b2e38'] },
      { nama: 'Susu', w: ['#fbf6ea', '#2b2016', '#2b2016', '#ecdcb8'] } ] },
    { id: 'putar', nama: 'Putar', untuk: 'Butik dengan koleksi kecil', jenis: 'butik', gerak: true, foto: true, ket: 'Baju menggantung melingkar. Putar dengan jari, tekan satu, dan seluruh layar ikut warnanya.', palet: [
      { nama: 'Abu hangat', w: ['#eceae6', '#17181b', '#17181b', '#d3cdc3'] },
      { nama: 'Arang', w: ['#15161a', '#eeedf0', '#eeedf0', '#30333c'] },
      { nama: 'Embun', w: ['#e9efec', '#17231f', '#1f4a3d', '#c3d3ca'] } ] },
    { id: 'kibar', nama: 'Kibar', untuk: 'Linen dan pakaian santai', jenis: 'butik', gerak: true, foto: true, ket: 'Jemuran pagi. Bajunya bergoyang seperti kain sungguhan saat digulir atau disapu kursor.', palet: [
      { nama: 'Pagi', w: ['#f3f1ec', '#26302f', '#26302f', '#c4d3d6'] },
      { nama: 'Senja', w: ['#f6eee6', '#35231d', '#7a3f2b', '#ecc9b2'] },
      { nama: 'Kebun', w: ['#f1f3ea', '#25301f', '#40573a', '#c8d6b6'] } ] },
    { id: 'aksara', nama: 'Aksara', untuk: 'Streetwear dan label baru', jenis: 'distro', gerak: true, foto: true, ket: 'Nama toko menjadi gambar. Hurufnya melebar sendiri dan berisi foto.', palet: [
      { nama: 'Kertas', w: ['#f1efe9', '#12130f', '#12130f', '#cdd0bd'] },
      { nama: 'Tinta', w: ['#101113', '#f3f2ee', '#f3f2ee', '#2c2f36'] },
      { nama: 'Tomat', w: ['#f8ede6', '#3a1009', '#c23a1e', '#efc3b1'] } ] },
    { id: 'jatuh', nama: 'Jatuh', untuk: 'Distro dan toko yang ceria', jenis: 'distro', gerak: true, foto: true, ket: 'Barang berjatuhan, menumpuk, dan bisa dilempar ke mana saja.', palet: [
      { nama: 'Jeruk', w: ['#f3f2ef', '#17181a', '#e4572e', '#d7dbe0'] },
      { nama: 'Biru cat', w: ['#f1f3f8', '#141a2b', '#2746d8', '#ccd6f2'] },
      { nama: 'Daun', w: ['#f3f5ec', '#1a2414', '#2f7a43', '#d3e2c3'] } ] },
    { id: 'cair', nama: 'Cair', untuk: 'Label dengan foto kuat', jenis: 'butik', gerak: true, foto: true, ket: 'Foto selebar layar yang mencair menjadi foto berikutnya. Permukaannya beriak saat disentuh.', palet: [
      { nama: 'Lumut', w: ['#eef0ec', '#1d2624', '#1d2624', '#b9c6bf'] },
      { nama: 'Laut', w: ['#edf2f5', '#142431', '#1f4a66', '#b7ccda'] },
      { nama: 'Malam', w: ['#121716', '#e9eeeb', '#e9eeeb', '#2d3a37'] } ] },
    { id: 'tirai', nama: 'Tirai', untuk: 'Label busana dan lookbook', jenis: 'butik', gerak: true, foto: true, ket: 'Nama toko sebesar layar di balik foto yang terbelah menjadi bilah.', palet: [
      { nama: 'Asli', w: ['#f3f2ee', '#131417', '#131417', '#d4d1c8'] },
      { nama: 'Malam', w: ['#121214', '#efeef0', '#efeef0', '#2c2d33'] },
      { nama: 'Tanah', w: ['#f4ede4', '#2d2019', '#6e4128', '#dcc8b3'] } ] },
    { id: 'lorong', nama: 'Lorong', untuk: 'Koleksi musiman', jenis: 'butik', gerak: true, foto: true, ket: 'Berjalan masuk ke lorong foto tiga dimensi, lalu keluar lewat sebuah pintu.', palet: [
      { nama: 'Batu', w: ['#e9e8e5', '#1a1a1c', '#1a1a1c', '#cfccc6'] },
      { nama: 'Gelap', w: ['#131417', '#ececee', '#ececee', '#2d3036'] },
      { nama: 'Pasir', w: ['#f2ebe0', '#2d2318', '#6b4a2a', '#dfcfb6'] } ] },
    { id: 'mosaik', nama: 'Mosaik', untuk: 'Pakaian harian', jenis: 'banyak', gerak: true, foto: true, ket: 'Foto pecah menjadi ubin yang berbalik satu per satu menjadi foto berikutnya.', palet: [
      { nama: 'Kapur', w: ['#f5f5f2', '#141512', '#141512', '#d5d8cf'] },
      { nama: 'Langit', w: ['#f2f6f9', '#15222d', '#24557a', '#c8dae7'] },
      { nama: 'Arang', w: ['#131412', '#eeefe9', '#eeefe9', '#33362f'] } ] },
    { id: 'lensa', nama: 'Lensa', untuk: 'Batik, kerudung, dan bahan halus', jenis: 'butik', gerak: true, foto: true, ket: 'Lensa bulat mengikuti kursor, lalu tiap barang terbuka dari satu titik.', palet: [
      { nama: 'Lembayung', w: ['#efedf1', '#1b1920', '#1b1920', '#cdc6d3'] },
      { nama: 'Gading', w: ['#f6f2ea', '#2a2118', '#6f4c22', '#e2d3b8'] },
      { nama: 'Malam', w: ['#14131a', '#efedf4', '#efedf4', '#322f3f'] } ] },
    { id: 'lipat', nama: 'Lipat', untuk: 'Hampers dan busana wanita', jenis: 'butik', gerak: true, foto: true, ket: 'Foto terbuka seperti harmonika, dan tiap barang dibuka seperti peta kertas.', palet: [
      { nama: 'Kulit telur', w: ['#f4f0ea', '#2a211c', '#2a211c', '#d9c9b8'] },
      { nama: 'Mawar', w: ['#f8efee', '#38191f', '#8a3247', '#ebcbcd'] },
      { nama: 'Teh hijau', w: ['#f1f3ec', '#222a1e', '#475a38', '#cfd9bf'] } ] },
    { id: 'hampar', nama: 'Hampar', untuk: 'Toko dengan banyak foto', jenis: 'banyak', gerak: true, foto: true, ket: 'Bidang tanpa tepi yang bisa digeser ke segala arah, lalu mengecil saat digulir.', palet: [
      { nama: 'Kabut', w: ['#f2f1f4', '#15151b', '#15151b', '#cfd0dc'] },
      { nama: 'Hitam', w: ['#0f1013', '#f0f0f2', '#f0f0f2', '#292b33'] },
      { nama: 'Krem', w: ['#f7f1e7', '#2b2015', '#7b4a1e', '#e6d4b7'] } ] },
    { id: 'kapas', nama: 'Kapas', untuk: 'Label pakaian dan butik', jenis: 'butik', foto: true, ket: 'Foto selebar layar dengan huruf kecil yang renggang. Semuanya tenang dan di tengah.', palet: [
      { nama: 'Krem', w: ['#f6f3ee', '#26211b', '#5b4a39', '#e2d8ca'] },
      { nama: 'Perak', w: ['#f3f4f5', '#20242a', '#3a4350', '#d9dde2'] },
      { nama: 'Zaitun', w: ['#f3f4ec', '#23271b', '#4e5a35', '#d8dcc6'] } ] },
    { id: 'lengkung', nama: 'Lengkung', untuk: 'Gamis, abaya, dan kerudung', jenis: 'butik', foto: true, ket: 'Foto di dalam jendela melengkung yang terbuka sampai memenuhi layar.', palet: [
      { nama: 'Mauve', w: ['#f8f3ef', '#3a2a28', '#8a5a50', '#ecd9cf'] },
      { nama: 'Zaitun', w: ['#f6f5ee', '#2e3022', '#5d6340', '#dfe0c9'] },
      { nama: 'Biru pagi', w: ['#f4f6f9', '#25303f', '#4a6485', '#d6e0ec'] } ] },
    { id: 'blok', nama: 'Blok', untuk: 'Distro dan streetwear', jenis: 'distro', foto: true, ket: 'Gelap dan rapat. Barang baru berderet di rel yang bisa digeser.', palet: [
      { nama: 'Arang', w: ['#0e0f11', '#f1f2f3', '#f1f2f3', '#26292e'] },
      { nama: 'Malam biru', w: ['#0c1220', '#eaeef6', '#c9d6ee', '#1d2a44'] },
      { nama: 'Kertas', w: ['#f5f5f4', '#141414', '#141414', '#d8d8d5'] } ] },
    { id: 'majalah', nama: 'Majalah', untuk: 'Label busana dan lookbook', jenis: 'butik', foto: true, ket: 'Nama toko selebar sampul, lalu produk ditata seperti halaman majalah.', palet: [
      { nama: 'Madu', w: ['#f5f2ee', '#1f1814', '#7a3b22', '#e2d6c8'] },
      { nama: 'Hitam putih', w: ['#ffffff', '#111111', '#111111', '#e4e4e2'] },
      { nama: 'Anggur', w: ['#f6f1f2', '#26141a', '#6c2338', '#e4cfd5'] } ] },
    { id: 'serat', nama: 'Serat', untuk: 'Denim, kanvas, dan bahan khas', jenis: 'distro', foto: true, ket: 'Kaca pembesar menyusuri foto supaya kainnya terlihat dari dekat.', palet: [
      { nama: 'Nila', w: ['#f2f4f6', '#16202f', '#23395d', '#ccd6e2'] },
      { nama: 'Kanvas', w: ['#f6f3ee', '#2a2219', '#8a4f1d', '#e0d3c1'] },
      { nama: 'Malam', w: ['#0f1520', '#e9eef6', '#d7b98a', '#243248'] } ] },
    { id: 'mungil', nama: 'Mungil', untuk: 'Baju bayi dan anak', jenis: 'banyak', foto: true, ket: 'Petak bersudut lembut yang tersusun seperti kotak mainan.', palet: [
      { nama: 'Permen', w: ['#fbf7f2', '#2f3a45', '#3f6a70', '#f3d8cd'] },
      { nama: 'Langit', w: ['#f6f9fb', '#2a3644', '#35608c', '#cfe2ef'] },
      { nama: 'Kebun', w: ['#f8f9f2', '#2f3a2c', '#4d6b3d', '#dbe6c6'] } ] },
    { id: 'gulung', nama: 'Gulung', untuk: 'Rajut dan koleksi musiman', jenis: 'butik', foto: true, ket: 'Halaman bergeser ke samping seperti gulungan kain saat digulir.', palet: [
      { nama: 'Wol', w: ['#f4efe9', '#33251d', '#7b4a34', '#e0d1c1'] },
      { nama: 'Kabut', w: ['#f2f3f5', '#23282f', '#47566a', '#d5dbe2'] },
      { nama: 'Pinus', w: ['#f2f4ef', '#20291f', '#3f5c43', '#d0dac9'] } ] },
    { id: 'sisi', nama: 'Sisi', untuk: 'Butik dan koleksi musiman', jenis: 'butik', foto: true, ket: 'Dua foto berdampingan yang bergerak berlawanan arah saat digulir.', palet: [
      { nama: 'Laut', w: ['#f7f8f8', '#1e2a33', '#234a63', '#cfdbe2'] },
      { nama: 'Tanah liat', w: ['#f8f5f3', '#33231d', '#8a4b35', '#e6d3c8'] },
      { nama: 'Lumut', w: ['#f5f7f4', '#1f2a22', '#3b5a45', '#cfdccf'] } ] },
    { id: 'lari', nama: 'Lari', untuk: 'Pakaian olahraga dan harian', jenis: 'distro', foto: true, ket: 'Dua foto sampul bergantian, lalu satu rel untuk tiap kategori.', palet: [
      { nama: 'Abu', w: ['#f4f5f6', '#14171c', '#14171c', '#d5dade'] },
      { nama: 'Merah', w: ['#f6f5f4', '#1c1514', '#a92a22', '#dcd6d2'] },
      { nama: 'Malam', w: ['#101418', '#eef2f5', '#eef2f5', '#273038'] } ] },
    { id: 'motif', nama: 'Motif', untuk: 'Batik, tenun, dan kain', jenis: 'butik', foto: true, ket: 'Bilah kain berdiri berjajar dan melebar saat disentuh.', palet: [
      { nama: 'Sogan', w: ['#f4eee4', '#2b1a10', '#5f321a', '#dcc6a4'] },
      { nama: 'Nila', w: ['#eff1f4', '#161f35', '#263a66', '#c5cfe0'] },
      { nama: 'Mengkudu', w: ['#f6efec', '#2e1513', '#7c2a24', '#e3c6ba'] } ] },
    { id: 'senja', nama: 'Senja', untuk: 'Busana wanita dan hijab', jenis: 'butik', foto: true, ket: 'Latar berganti warna di tiap bagian, dengan baju utama membesar di tengah.', palet: [
      { nama: 'Senja', w: ['#fbf4ef', '#40252b', '#8a3b46', '#f1c9bd'] },
      { nama: 'Fajar', w: ['#f4f5fa', '#262b45', '#4b5690', '#cfd6ee'] },
      { nama: 'Kebun', w: ['#f6f7ef', '#2b3320', '#55703a', '#d3dfbb'] } ] },
    { id: 'kerah', nama: 'Kerah', untuk: 'Kemeja dan pakaian kerja', jenis: 'banyak', foto: true, ket: 'Daftar nama besar. Fotonya berganti mengikuti nama yang sedang dibaca.', palet: [
      { nama: 'Putih', w: ['#f6f6f4', '#1b1f24', '#1b1f24', '#d9dcdd'] },
      { nama: 'Langit', w: ['#f3f6f9', '#18222e', '#2c4f78', '#cfdbe8'] },
      { nama: 'Kopi', w: ['#f6f3ef', '#2a211b', '#5c4433', '#e0d5c9'] } ] },
    { id: 'dahan', nama: 'Dahan', untuk: 'Linen dan pakaian santai', jenis: 'butik', foto: true, ket: 'Ruang kosong yang lega, dengan tiga lajur foto yang bergerak bergantian.', palet: [
      { nama: 'Linen', w: ['#f1ede6', '#2f2b25', '#5f5748', '#dad1c3'] },
      { nama: 'Salju', w: ['#f6f7f7', '#262b2e', '#46545c', '#dce2e4'] },
      { nama: 'Teh', w: ['#eef0e8', '#2a2f23', '#545f42', '#d1d7c2'] } ] },
    { id: 'bingkai', nama: 'Bingkai', untuk: 'Label dengan cerita', jenis: 'butik', foto: true, ket: 'Satu foto kecil di tengah yang membesar memenuhi layar.', palet: [
      { nama: 'Kertas', w: ['#f5f1ea', '#2a1d14', '#7a4a26', '#dccbb6'] },
      { nama: 'Nila', w: ['#f1f2f6', '#1c2138', '#3a4474', '#cdd2e4'] },
      { nama: 'Mawar', w: ['#f7f0f0', '#351f24', '#8b4453', '#e6cdd0'] } ] },
    { id: 'katalog', nama: 'Katalog', untuk: 'Toko dengan banyak barang', jenis: 'banyak', foto: true, ket: 'Kotak pencarian, kategori di samping, dan urutan harga.', palet: [
      { nama: 'Biru', w: ['#ffffff', '#17202b', '#1f4fa3', '#e9edf2'] },
      { nama: 'Bata', w: ['#ffffff', '#251a18', '#a63d2a', '#f3eae6'] },
      { nama: 'Hijau', w: ['#ffffff', '#16241d', '#1f6a48', '#e7efe9'] } ] },
    { id: 'pahat', nama: 'Pahat', untuk: 'Pakaian dasar dan basic wear', jenis: 'butik', foto: true, ket: 'Satu keluarga warna. Panel kategori saling menumpuk saat digulir.', palet: [
      { nama: 'Kulit', w: ['#f3ece7', '#32251f', '#6b4c3e', '#d7c1b3'] },
      { nama: 'Batu', w: ['#eeeeec', '#272826', '#4d504b', '#c9cac5'] },
      { nama: 'Sage', w: ['#edf0ea', '#242b23', '#4c5f4a', '#c3cfbe'] } ] },
    { id: 'etalase', nama: 'Etalase', untuk: 'Kaos polos dan label baru', jenis: 'distro', ket: 'Satu baju per layar. Latarnya ikut berganti warna saat digulir.', palet: [
      { nama: 'Kabut', w: ['#f4f5f5', '#1c2126', '#1f2a35', '#d5dbdf'] },
      { nama: 'Pasir', w: ['#f3f0ed', '#2a2420', '#5a4636', '#dcd0c6'] },
      { nama: 'Embun', w: ['#eff4f1', '#1d2a25', '#2f4a40', '#cddbd3'] } ] },
    { id: 'lembar', nama: 'Lembar', untuk: 'Label pakaian dan butik', jenis: 'butik', ket: 'Tirai foto terbuka perlahan, lalu lookbook bergeser ke samping.', palet: [
      { nama: 'Lumut', w: ['#eceeec', '#22302c', '#38564b', '#c3cfd6'] },
      { nama: 'Bata senja', w: ['#f0ecec', '#34211f', '#8e4a3c', '#d9c4c0'] },
      { nama: 'Nila', w: ['#ebedf2', '#1f2440', '#3b4680', '#c9cde0'] } ] },
    { id: 'gantungan', nama: 'Gantungan', untuk: 'Distro dan toko kecil', jenis: 'distro', ket: 'Semua baju tergantung di satu rak dan berayun pelan saat digeser.', palet: [
      { nama: 'Mawar tanah', w: ['#ecdfda', '#35272a', '#7a4038', '#d3bdb5'] },
      { nama: 'Langit pagi', w: ['#dfe7ec', '#23303a', '#3c5a70', '#bccbd5'] },
      { nama: 'Daun sirih', w: ['#e1e7da', '#28301f', '#4d5f3a', '#c3cfb5'] } ] },
    { id: 'rilis', nama: 'Rilis', untuk: 'Rilisan terbatas dan pre-order', jenis: 'distro', ket: 'Lampu mengikuti kursor, lengkap dengan hitung mundur dan sisa stok.', palet: [
      { nama: 'Malam', w: ['#10151c', '#e8edf2', '#d3dde7', '#2c3c50'] },
      { nama: 'Hutan', w: ['#0f1715', '#e6eee9', '#c9dccf', '#274239'] },
      { nama: 'Anggur', w: ['#1a1015', '#f2e8ec', '#e3ccd4', '#4d2a39'] } ] }
  ],
  paket: [
    { id: 'ongkir', nama: 'Siap pakai + Ongkir', harga: 80000, ket: 'Semua isi Siap pakai, ditambah ongkir yang dihitung sendiri menurut alamat pembeli dan kurir pilihannya. Berlaku selamanya, sampai 1.000 cek per bulan.' },
    { id: 'siap', nama: 'Siap pakai', harga: 55000, ket: 'Situs langsung online di hosting gratis milikmu, lengkap dengan dasbor untuk mengunggah produk.' },
    { id: 'template', nama: 'Template', harga: 49000, ket: 'File ZIP berisi situs jadi sesuai pilihanmu. Pasang sendiri di hosting mana pun, tanpa dasbor.' },
    { id: 'prompt', nama: 'Prompt mentah', harga: 15000, ket: 'Teks prompt lengkap untuk membuat situs ini dengan AI pilihanmu.' }
  ],
  langganan: { nama: 'Langganan ongkir', harga: 200000, cek: 10000 },
  rp: n => 'Rp' + Number(n).toLocaleString('id-ID'),
  // Hitungan kunjungan untuk /admin/, sekali per sesi dan tanpa penanda pengunjung
  lihat: apa => { try { const k = 'lihat:' + apa; if (sessionStorage.getItem(k) || !/^https?:$/.test(location.protocol)) return; sessionStorage.setItem(k, '1'); fetch('/api/lihat', { method: 'POST', body: JSON.stringify({ apa }), keepalive: true }).catch(() => {}); } catch (e) { /* penyimpanan ditutup browser */ } }
};
