// Daftar desain, palet, dan paket. Harga yang dipakai saat membayar tetap dihitung di server.
window.WF = {
  desain: [
    { id: 'cair', nama: 'Cair', untuk: 'Label dengan foto kuat', jenis: 'butik', gerak: true, foto: true, ket: 'Foto selebar layar yang mencair menjadi foto berikutnya. Permukaannya beriak saat disentuh.', palet: [
      { nama: 'Lumut', w: ['#eef0ec', '#1d2624', '#1d2624', '#b9c6bf'] },
      { nama: 'Laut', w: ['#edf2f5', '#142431', '#1f4a66', '#b7ccda'] },
      { nama: 'Malam', w: ['#121716', '#e9eeeb', '#e9eeeb', '#2d3a37'] } ] },
    { id: 'warna', nama: 'Warna', untuk: 'Label yang percaya warna', jenis: 'distro', gerak: true, foto: true, ket: 'Satu barang memenuhi layar dengan warnanya sendiri, lalu jatuh ke tempatnya di daftar.', palet: [
      { nama: 'Kapur', w: ['#f4f2ee', '#16171a', '#16171a', '#d8d2c6'] },
      { nama: 'Malam', w: ['#111216', '#f2f1ee', '#f2f1ee', '#2b2e38'] },
      { nama: 'Susu', w: ['#fbf6ea', '#2b2016', '#2b2016', '#ecdcb8'] } ] },
    { id: 'klise', nama: 'Klise', untuk: 'Baju jalanan dan rilisan terbatas', jenis: 'distro', gerak: true, foto: true, ket: 'Gulungan film berjalan di layar. Tiap foto datang sebagai negatif, lalu warnanya naik.', palet: [
      { nama: 'Asli', w: ['#150b0a', '#f7e9df', '#ff5a36', '#3a1a12'] },
      { nama: 'Kertas foto', w: ['#f3efe8', '#1d1512', '#b8321a', '#d9cdbd'] },
      { nama: 'Malam', w: ['#0b1016', '#e8eef2', '#ffb347', '#1d2c3a'] } ] },
    { id: 'kuas', nama: 'Kuas', untuk: 'Label baju berwarna', jenis: 'butik', gerak: true, foto: true, ket: 'Tiap barang disapukan ke kertas dengan cat sewarna bajunya, lalu fotonya menyusul.', palet: [
      { nama: 'Asli', w: ['#fbfaf6', '#1c1b2b', '#1c1b2b', '#dcd9ea'] },
      { nama: 'Mentega', w: ['#fff6df', '#33210f', '#a33b1f', '#f1d9a4'] },
      { nama: 'Malam', w: ['#14151c', '#f3f1ea', '#f3f1ea', '#2f3140'] } ] },
    { id: 'cermin', nama: 'Cermin', untuk: 'Batik, kain, dan kerudung', jenis: 'butik', gerak: true, foto: true, ket: 'Foto kain dipantulkan menjadi kaleidoskop yang bisa diputar, lalu membuka sampai utuh.', palet: [
      { nama: 'Asli', w: ['#101a3c', '#f6ecda', '#e9b44c', '#2b3f7c'] },
      { nama: 'Gading', w: ['#f7f0e2', '#2a1a12', '#9c3d1f', '#e0cba6'] },
      { nama: 'Daun', w: ['#0f2a24', '#f0f1e2', '#f0a05a', '#24524a'] } ] },
    { id: 'tirai', nama: 'Tirai', untuk: 'Label busana dan lookbook', jenis: 'butik', gerak: true, foto: true, ket: 'Nama toko sebesar layar di balik foto yang terbelah menjadi bilah.', palet: [
      { nama: 'Asli', w: ['#f3f2ee', '#131417', '#131417', '#d4d1c8'] },
      { nama: 'Malam', w: ['#121214', '#efeef0', '#efeef0', '#2c2d33'] },
      { nama: 'Tanah', w: ['#f4ede4', '#2d2019', '#6e4128', '#dcc8b3'] } ] },
    { id: 'roda', nama: 'Roda', untuk: 'Kemeja, kain, dan barang pilihan', jenis: 'butik', gerak: true, foto: true, ket: 'Nama barang menjadi jari-jari roda besar. Yang berhenti di tengah, fotonya terbuka.', palet: [
      { nama: 'Asli', w: ['#10231c', '#f0ead9', '#dba943', '#23463a'] },
      { nama: 'Pualam', w: ['#f3f1ec', '#1d1c1a', '#a3522f', '#ddd6c8'] },
      { nama: 'Anggur', w: ['#2a1220', '#f6e9ea', '#e79aa0', '#54273f'] } ] },
    { id: 'majalah', nama: 'Majalah', untuk: 'Label busana dan lookbook', jenis: 'butik', foto: true, ket: 'Nama toko selebar sampul, lalu produk ditata seperti halaman majalah.', palet: [
      { nama: 'Madu', w: ['#f5f2ee', '#1f1814', '#7a3b22', '#e2d6c8'] },
      { nama: 'Hitam putih', w: ['#ffffff', '#111111', '#111111', '#e4e4e2'] },
      { nama: 'Anggur', w: ['#f6f1f2', '#26141a', '#6c2338', '#e4cfd5'] } ] },
    { id: 'kubus', nama: 'Kubus', untuk: 'Koleksi kecil yang padat', jenis: 'distro', gerak: true, foto: true, ket: 'Enam barang di enam sisi kubus yang bisa diputar, lalu dibuka menjadi lembaran datar.', palet: [
      { nama: 'Asli', w: ['#f0efec', '#15161b', '#2b39c9', '#c9ccd8'] },
      { nama: 'Tanah', w: ['#f3eee6', '#2a1f18', '#a4502b', '#dcccb8'] },
      { nama: 'Malam', w: ['#13141b', '#ecedf4', '#8b9bff', '#2e3142'] } ] },
    { id: 'kaca', nama: 'Kaca', untuk: 'Atasan, luaran, dan kemeja', jenis: 'butik', gerak: true, foto: true, ket: 'Foto selebar layar di balik kaca bergaris. Kursor atau jari membeningkannya.', palet: [
      { nama: 'Asli', w: ['#eef1f2', '#12181b', '#33525f', '#bccad0'] },
      { nama: 'Malam', w: ['#111518', '#eaeff1', '#9fc0cc', '#2b363b'] },
      { nama: 'Tembaga', w: ['#f4eeea', '#241a16', '#8a4b2f', '#dcc6ba'] } ] },
    { id: 'tenun', nama: 'Tenun', untuk: 'Batik, tenun, dan kerudung', jenis: 'butik', gerak: true, foto: true, ket: 'Dua foto dipotong menjadi pita lalu dianyam menjadi satu.', palet: [
      { nama: 'Asli', w: ['#34151c', '#f7eadb', '#e3a463', '#6d2c37'] },
      { nama: 'Gading', w: ['#f5efe4', '#2b1c16', '#8d3b2a', '#dcc7a8'] },
      { nama: 'Nila', w: ['#16203a', '#eef0f6', '#d9b36c', '#31426d'] } ] },
    { id: 'motif', nama: 'Motif', untuk: 'Batik, tenun, dan kain', jenis: 'butik', foto: true, ket: 'Bilah kain berdiri berjajar dan melebar saat disentuh.', palet: [
      { nama: 'Sogan', w: ['#f4eee4', '#2b1a10', '#5f321a', '#dcc6a4'] },
      { nama: 'Nila', w: ['#eff1f4', '#161f35', '#263a66', '#c5cfe0'] },
      { nama: 'Mengkudu', w: ['#f6efec', '#2e1513', '#7c2a24', '#e3c6ba'] } ] },
    { id: 'senja', nama: 'Senja', untuk: 'Busana wanita dan hijab', jenis: 'butik', foto: true, ket: 'Latar berganti warna di tiap bagian, dengan baju utama membesar di tengah.', palet: [
      { nama: 'Senja', w: ['#fbf4ef', '#40252b', '#8a3b46', '#f1c9bd'] },
      { nama: 'Fajar', w: ['#f4f5fa', '#262b45', '#4b5690', '#cfd6ee'] },
      { nama: 'Kebun', w: ['#f6f7ef', '#2b3320', '#55703a', '#d3dfbb'] } ] },
    { id: 'selam', nama: 'Selam', untuk: 'Linen, rajut, dan tenun', jenis: 'butik', gerak: true, foto: true, ket: 'Di dalam setiap foto tergantung foto berikutnya. Guliran menyelam terus ke dalamnya.', palet: [
      { nama: 'Asli', w: ['#e1e8de', '#1e2a22', '#3d6a4e', '#b4c6b1'] },
      { nama: 'Kertas', w: ['#f3efe7', '#241f1a', '#7a4a2b', '#d8cbb6'] },
      { nama: 'Laut malam', w: ['#131b24', '#e8eef3', '#8fb7d6', '#2a3947'] } ] },
    { id: 'bingkai', nama: 'Bingkai', untuk: 'Label dengan cerita', jenis: 'butik', foto: true, ket: 'Satu foto kecil di tengah yang membesar memenuhi layar.', palet: [
      { nama: 'Kertas', w: ['#f5f1ea', '#2a1d14', '#7a4a26', '#dccbb6'] },
      { nama: 'Nila', w: ['#f1f2f6', '#1c2138', '#3a4474', '#cdd2e4'] },
      { nama: 'Mawar', w: ['#f7f0f0', '#351f24', '#8b4453', '#e6cdd0'] } ] },
    { id: 'buku', nama: 'Buku', untuk: 'Label dengan koleksi musiman', jenis: 'butik', gerak: true, foto: true, ket: 'Katalog yang dibuka lembar demi lembar. Kertasnya melengkung saat dibalik.', palet: [
      { nama: 'Asli', w: ['#fbf9f4', '#23211d', '#7d2f2a', '#cfc6b8'] },
      { nama: 'Biru tinta', w: ['#f8f9fb', '#19212e', '#24406e', '#c3ccd8'] },
      { nama: 'Hijau buku', w: ['#f9f8f1', '#1f261d', '#2f5a3f', '#c7cfb9'] } ] },
    { id: 'lipat', nama: 'Lipat', untuk: 'Hampers dan busana wanita', jenis: 'butik', gerak: true, foto: true, ket: 'Foto terbuka seperti harmonika, dan tiap barang dibuka seperti peta kertas.', palet: [
      { nama: 'Kulit telur', w: ['#f4f0ea', '#2a211c', '#2a211c', '#d9c9b8'] },
      { nama: 'Mawar', w: ['#f8efee', '#38191f', '#8a3247', '#ebcbcd'] },
      { nama: 'Teh hijau', w: ['#f1f3ec', '#222a1e', '#475a38', '#cfd9bf'] } ] },
    { id: 'resleting', nama: 'Resleting', untuk: 'Jaket dan perlengkapan luar', jenis: 'distro', gerak: true, foto: true, ket: 'Setiap lapisan dibuka dengan ritsleting, dan barang berikutnya sudah menunggu di dalam.', palet: [
      { nama: 'Asli', w: ['#f2f2ef', '#16181a', '#e0532b', '#c6cbcb'] },
      { nama: 'Biru kerja', w: ['#f1f3f6', '#121a26', '#2456c9', '#c4cddb'] },
      { nama: 'Hitam', w: ['#141517', '#eff0ee', '#c8f04b', '#303337'] } ] },
    { id: 'blok', nama: 'Blok', untuk: 'Distro dan streetwear', jenis: 'distro', foto: true, ket: 'Gelap dan rapat. Barang baru berderet di rel yang bisa digeser.', palet: [
      { nama: 'Arang', w: ['#0e0f11', '#f1f2f3', '#f1f2f3', '#26292e'] },
      { nama: 'Malam biru', w: ['#0c1220', '#eaeef6', '#c9d6ee', '#1d2a44'] },
      { nama: 'Kertas', w: ['#f5f5f4', '#141414', '#141414', '#d8d8d5'] } ] },
    { id: 'mosaik', nama: 'Mosaik', untuk: 'Pakaian harian', jenis: 'banyak', gerak: true, foto: true, ket: 'Foto pecah menjadi ubin yang berbalik satu per satu menjadi foto berikutnya.', palet: [
      { nama: 'Kapur', w: ['#f5f5f2', '#141512', '#141512', '#d5d8cf'] },
      { nama: 'Langit', w: ['#f2f6f9', '#15222d', '#24557a', '#c8dae7'] },
      { nama: 'Arang', w: ['#131412', '#eeefe9', '#eeefe9', '#33362f'] } ] },
    { id: 'kapas', nama: 'Kapas', untuk: 'Label pakaian dan butik', jenis: 'butik', foto: true, ket: 'Foto selebar layar dengan huruf kecil yang renggang. Semuanya tenang dan di tengah.', palet: [
      { nama: 'Krem', w: ['#f6f3ee', '#26211b', '#5b4a39', '#e2d8ca'] },
      { nama: 'Perak', w: ['#f3f4f5', '#20242a', '#3a4350', '#d9dde2'] },
      { nama: 'Zaitun', w: ['#f3f4ec', '#23271b', '#4e5a35', '#d8dcc6'] } ] },
    { id: 'gulung', nama: 'Gulung', untuk: 'Rajut dan koleksi musiman', jenis: 'butik', foto: true, ket: 'Halaman bergeser ke samping seperti gulungan kain saat digulir.', palet: [
      { nama: 'Wol', w: ['#f4efe9', '#33251d', '#7b4a34', '#e0d1c1'] },
      { nama: 'Kabut', w: ['#f2f3f5', '#23282f', '#47566a', '#d5dbe2'] },
      { nama: 'Pinus', w: ['#f2f4ef', '#20291f', '#3f5c43', '#d0dac9'] } ] },
    { id: 'pahat', nama: 'Pahat', untuk: 'Pakaian dasar dan basic wear', jenis: 'butik', foto: true, ket: 'Satu keluarga warna. Panel kategori saling menumpuk saat digulir.', palet: [
      { nama: 'Kulit', w: ['#f3ece7', '#32251f', '#6b4c3e', '#d7c1b3'] },
      { nama: 'Batu', w: ['#eeeeec', '#272826', '#4d504b', '#c9cac5'] },
      { nama: 'Sage', w: ['#edf0ea', '#242b23', '#4c5f4a', '#c3cfbe'] } ] },
    { id: 'dinding', nama: 'Dinding', untuk: 'Toko dengan banyak foto', jenis: 'banyak', gerak: true, foto: true, ket: 'Lajur foto miring yang terus berjalan berlawanan arah, lalu berdiri tegak saat digulir.', palet: [
      { nama: 'Asli', w: ['#f4f4f1', '#141614', '#d9401f', '#cfd2ca'] },
      { nama: 'Biru', w: ['#f1f4fa', '#131b30', '#2450d8', '#cbd5ec'] },
      { nama: 'Arang', w: ['#141414', '#efeeea', '#f0b33c', '#34332f'] } ] },
    { id: 'lari', nama: 'Lari', untuk: 'Pakaian olahraga dan harian', jenis: 'distro', foto: true, ket: 'Dua foto sampul bergantian, lalu satu rel untuk tiap kategori.', palet: [
      { nama: 'Abu', w: ['#f4f5f6', '#14171c', '#14171c', '#d5dade'] },
      { nama: 'Merah', w: ['#f6f5f4', '#1c1514', '#a92a22', '#dcd6d2'] },
      { nama: 'Malam', w: ['#101418', '#eef2f5', '#eef2f5', '#273038'] } ] },
    { id: 'kipas', nama: 'Kipas', untuk: 'Gaun, blus, dan kardigan', jenis: 'butik', gerak: true, foto: true, ket: 'Kartu foto terbuka seperti kipas di tangan. Ambil satu, kartunya naik sendiri.', palet: [
      { nama: 'Asli', w: ['#f7f3ea', '#1f2a24', '#1f4d3a', '#cfdccb'] },
      { nama: 'Mawar', w: ['#faf0ee', '#33191d', '#a33d4c', '#ecc9c6'] },
      { nama: 'Biru tua', w: ['#141c2b', '#edf0f6', '#e2b77c', '#2f3d57'] } ] },
    { id: 'sisi', nama: 'Sisi', untuk: 'Butik dan koleksi musiman', jenis: 'butik', foto: true, ket: 'Dua foto berdampingan yang bergerak berlawanan arah saat digulir.', palet: [
      { nama: 'Laut', w: ['#f7f8f8', '#1e2a33', '#234a63', '#cfdbe2'] },
      { nama: 'Tanah liat', w: ['#f8f5f3', '#33231d', '#8a4b35', '#e6d3c8'] },
      { nama: 'Lumut', w: ['#f5f7f4', '#1f2a22', '#3b5a45', '#cfdccf'] } ] },
    { id: 'lorong', nama: 'Lorong', untuk: 'Koleksi musiman', jenis: 'butik', gerak: true, foto: true, ket: 'Berjalan masuk ke lorong foto tiga dimensi, lalu keluar lewat sebuah pintu.', palet: [
      { nama: 'Batu', w: ['#e9e8e5', '#1a1a1c', '#1a1a1c', '#cfccc6'] },
      { nama: 'Gelap', w: ['#131417', '#ececee', '#ececee', '#2d3036'] },
      { nama: 'Pasir', w: ['#f2ebe0', '#2d2318', '#6b4a2a', '#dfcfb6'] } ] },
    { id: 'sehari', nama: 'Sehari', untuk: 'Pakaian harian dan kasual', jenis: 'banyak', gerak: true, foto: true, ket: 'Satu hari penuh dalam satu guliran. Matahari melintas dan bayangannya memanjang.', palet: [
      { nama: 'Asli', w: ['#fdf2e2', '#1d2342', '#e8703a', '#a6cde2'] },
      { nama: 'Hutan', w: ['#f3f3e6', '#17271f', '#d98a3d', '#b3d3c0'] },
      { nama: 'Mawar', w: ['#fbeeee', '#2f1b33', '#d8566f', '#c9c6e6'] } ] },
    { id: 'putar', nama: 'Putar', untuk: 'Butik dengan koleksi kecil', jenis: 'butik', gerak: true, foto: true, ket: 'Baju menggantung melingkar. Putar dengan jari, tekan satu, dan seluruh layar ikut warnanya.', palet: [
      { nama: 'Abu hangat', w: ['#eceae6', '#17181b', '#17181b', '#d3cdc3'] },
      { nama: 'Arang', w: ['#15161a', '#eeedf0', '#eeedf0', '#30333c'] },
      { nama: 'Embun', w: ['#e9efec', '#17231f', '#1f4a3d', '#c3d3ca'] } ] },
    { id: 'aksara', nama: 'Aksara', untuk: 'Streetwear dan label baru', jenis: 'distro', gerak: true, foto: true, ket: 'Nama toko menjadi gambar. Hurufnya melebar sendiri dan berisi foto.', palet: [
      { nama: 'Kertas', w: ['#f1efe9', '#12130f', '#12130f', '#cdd0bd'] },
      { nama: 'Tinta', w: ['#101113', '#f3f2ee', '#f3f2ee', '#2c2f36'] },
      { nama: 'Tomat', w: ['#f8ede6', '#3a1009', '#c23a1e', '#efc3b1'] } ] },
    { id: 'benang', nama: 'Benang', untuk: 'Jahitan tangan dan batik', jenis: 'butik', gerak: true, foto: true, ket: 'Satu helai benang menjahit judul, lalu berjalan melewati setiap barang.', palet: [
      { nama: 'Asli', w: ['#f1ede2', '#2a2a26', '#b8472e', '#d5cdb8'] },
      { nama: 'Biru jin', w: ['#eef1f4', '#1c2736', '#2f5d9c', '#cbd6e2'] },
      { nama: 'Zaitun', w: ['#f1f0e2', '#272a1c', '#6b7a2c', '#d3d6b6'] } ] },
    { id: 'lensa', nama: 'Lensa', untuk: 'Batik, kerudung, dan bahan halus', jenis: 'butik', gerak: true, foto: true, ket: 'Lensa bulat mengikuti kursor, lalu tiap barang terbuka dari satu titik.', palet: [
      { nama: 'Lembayung', w: ['#efedf1', '#1b1920', '#1b1920', '#cdc6d3'] },
      { nama: 'Gading', w: ['#f6f2ea', '#2a2118', '#6f4c22', '#e2d3b8'] },
      { nama: 'Malam', w: ['#14131a', '#efedf4', '#efedf4', '#322f3f'] } ] },
    { id: 'papan', nama: 'Papan', untuk: 'Pakaian bepergian dan harian', jenis: 'banyak', gerak: true, foto: true, ket: 'Papan jadwal stasiun yang hurufnya berbalik satu per satu menjadi daftar barang.', palet: [
      { nama: 'Asli', w: ['#e8e6df', '#17191d', '#f0a51e', '#c6c3b8'] },
      { nama: 'Hijau bandara', w: ['#e6ebe6', '#10231c', '#e8d44a', '#bccabf'] },
      { nama: 'Senja', w: ['#f3e6dd', '#2a1420', '#ff8a4c', '#dcbfae'] } ] },
    { id: 'titik', nama: 'Titik', untuk: 'Kaos dan merek jalanan', jenis: 'distro', gerak: true, foto: true, ket: 'Foto tersusun dari titik cetak seperti di koran, lalu berubah menjadi foto asli.', palet: [
      { nama: 'Asli', w: ['#f3efe6', '#1b1a17', '#c8372d', '#d9d0bd'] },
      { nama: 'Biru koran', w: ['#eef0f4', '#1a2350', '#3448c5', '#cdd4e6'] },
      { nama: 'Hijau tua', w: ['#f1f2e8', '#14301f', '#c9762b', '#d0d8c0'] } ] },
    { id: 'susun', nama: 'Susun', untuk: 'Pakaian rumah dan harian', jenis: 'banyak', gerak: true, foto: true, ket: 'Setiap barang selembar layar penuh yang naik menutupi lembar sebelumnya.', palet: [
      { nama: 'Asli', w: ['#f4f2fb', '#1d1a2e', '#5642d4', '#cdc4f1'] },
      { nama: 'Jeruk', w: ['#fdf4ee', '#2b1a12', '#e2602c', '#f3cdb6'] },
      { nama: 'Hutan', w: ['#f0f4ee', '#16241b', '#256b47', '#bfd6c4'] } ] },
    { id: 'lengkung', nama: 'Lengkung', untuk: 'Gamis, abaya, dan kerudung', jenis: 'butik', foto: true, ket: 'Foto di dalam jendela melengkung yang terbuka sampai memenuhi layar.', palet: [
      { nama: 'Mauve', w: ['#f8f3ef', '#3a2a28', '#8a5a50', '#ecd9cf'] },
      { nama: 'Zaitun', w: ['#f6f5ee', '#2e3022', '#5d6340', '#dfe0c9'] },
      { nama: 'Biru pagi', w: ['#f4f6f9', '#25303f', '#4a6485', '#d6e0ec'] } ] },
    { id: 'serat', nama: 'Serat', untuk: 'Denim, kanvas, dan bahan khas', jenis: 'distro', foto: true, ket: 'Kaca pembesar menyusuri foto supaya kainnya terlihat dari dekat.', palet: [
      { nama: 'Nila', w: ['#f2f4f6', '#16202f', '#23395d', '#ccd6e2'] },
      { nama: 'Kanvas', w: ['#f6f3ee', '#2a2219', '#8a4f1d', '#e0d3c1'] },
      { nama: 'Malam', w: ['#0f1520', '#e9eef6', '#d7b98a', '#243248'] } ] },
    { id: 'dahan', nama: 'Dahan', untuk: 'Linen dan pakaian santai', jenis: 'butik', foto: true, ket: 'Ruang kosong yang lega, dengan tiga lajur foto yang bergerak bergantian.', palet: [
      { nama: 'Linen', w: ['#f1ede6', '#2f2b25', '#5f5748', '#dad1c3'] },
      { nama: 'Salju', w: ['#f6f7f7', '#262b2e', '#46545c', '#dce2e4'] },
      { nama: 'Teh', w: ['#eef0e8', '#2a2f23', '#545f42', '#d1d7c2'] } ] },
    { id: 'kerah', nama: 'Kerah', untuk: 'Kemeja dan pakaian kerja', jenis: 'banyak', foto: true, ket: 'Daftar nama besar. Fotonya berganti mengikuti nama yang sedang dibaca.', palet: [
      { nama: 'Putih', w: ['#f6f6f4', '#1b1f24', '#1b1f24', '#d9dcdd'] },
      { nama: 'Langit', w: ['#f3f6f9', '#18222e', '#2c4f78', '#cfdbe8'] },
      { nama: 'Kopi', w: ['#f6f3ef', '#2a211b', '#5c4433', '#e0d5c9'] } ] },
    { id: 'kolase', nama: 'Kolase', untuk: 'Anak muda, tas, dan barang ceria', jenis: 'distro', gerak: true, foto: true, ket: 'Guntingan kertas yang bergerak patah-patah seperti film potongan.', palet: [
      { nama: 'Asli', w: ['#cfe2ee', '#1d2030', '#ee4f36', '#ffd048'] },
      { nama: 'Mangga', w: ['#ffe9b8', '#2a1a12', '#2f6fde', '#ff8f5a'] },
      { nama: 'Mint', w: ['#d6efe0', '#17251f', '#e4507a', '#ffd34e'] } ] },
    { id: 'jejak', nama: 'Jejak', untuk: 'Pakaian untuk bepergian', jenis: 'butik', gerak: true, foto: true, ket: 'Halaman yang nyaris kosong. Setiap gerakan jari meninggalkan jejak foto.', palet: [
      { nama: 'Asli', w: ['#fbfaf7', '#1a1a18', '#1a1a18', '#dcd8cc'] },
      { nama: 'Malam', w: ['#131313', '#f1efe9', '#f1efe9', '#33312c'] },
      { nama: 'Langit', w: ['#eff4f8', '#16232e', '#1f5478', '#c5d8e5'] } ] },
    { id: 'kibar', nama: 'Kibar', untuk: 'Linen dan pakaian santai', jenis: 'butik', gerak: true, foto: true, ket: 'Jemuran pagi. Bajunya bergoyang seperti kain sungguhan saat digulir atau disapu kursor.', palet: [
      { nama: 'Pagi', w: ['#f3f1ec', '#26302f', '#26302f', '#c4d3d6'] },
      { nama: 'Senja', w: ['#f6eee6', '#35231d', '#7a3f2b', '#ecc9b2'] },
      { nama: 'Kebun', w: ['#f1f3ea', '#25301f', '#40573a', '#c8d6b6'] } ] },
    { id: 'jatuh', nama: 'Jatuh', untuk: 'Distro dan toko yang ceria', jenis: 'distro', gerak: true, foto: true, ket: 'Barang berjatuhan, menumpuk, dan bisa dilempar ke mana saja.', palet: [
      { nama: 'Jeruk', w: ['#f3f2ef', '#17181a', '#e4572e', '#d7dbe0'] },
      { nama: 'Biru cat', w: ['#f1f3f8', '#141a2b', '#2746d8', '#ccd6f2'] },
      { nama: 'Daun', w: ['#f3f5ec', '#1a2414', '#2f7a43', '#d3e2c3'] } ] },
    { id: 'sablon', nama: 'Sablon', untuk: 'Kaos sablon dan studio cetak', jenis: 'distro', gerak: true, foto: true, ket: 'Tiga tinta ditarik satu per satu di depan mata, lalu warna aslinya menyusul.', palet: [
      { nama: 'Asli', w: ['#f6dfe2', '#201c46', '#e5402d', '#ffc640'] },
      { nama: 'Biru merah', w: ['#eef1f6', '#16204a', '#e2402f', '#8ec5f2'] },
      { nama: 'Hijau kota', w: ['#f1efe2', '#12382d', '#f0642f', '#a9d86a'] } ] },
    { id: 'hampar', nama: 'Hampar', untuk: 'Toko dengan banyak foto', jenis: 'banyak', gerak: true, foto: true, ket: 'Bidang tanpa tepi yang bisa digeser ke segala arah, lalu mengecil saat digulir.', palet: [
      { nama: 'Kabut', w: ['#f2f1f4', '#15151b', '#15151b', '#cfd0dc'] },
      { nama: 'Hitam', w: ['#0f1013', '#f0f0f2', '#f0f0f2', '#292b33'] },
      { nama: 'Krem', w: ['#f7f1e7', '#2b2015', '#7b4a1e', '#e6d4b7'] } ] },
    { id: 'pilin', nama: 'Pilin', untuk: 'Rajut, linen, dan bahan halus', jenis: 'butik', gerak: true, foto: true, ket: 'Foto melilit satu poros seperti untaian benang, lewat di depan dan di belakang judul.', palet: [
      { nama: 'Asli', w: ['#f5f1ee', '#2a2327', '#6b3f55', '#ddccd2'] },
      { nama: 'Salju', w: ['#f2f5f6', '#1d2629', '#3c6470', '#cad8dc'] },
      { nama: 'Kopi', w: ['#1e1714', '#f3ebe4', '#d8a57c', '#43342c'] } ] },
    { id: 'mungil', nama: 'Mungil', untuk: 'Baju bayi dan anak', jenis: 'banyak', foto: true, ket: 'Petak bersudut lembut yang tersusun seperti kotak mainan.', palet: [
      { nama: 'Permen', w: ['#fbf7f2', '#2f3a45', '#3f6a70', '#f3d8cd'] },
      { nama: 'Langit', w: ['#f6f9fb', '#2a3644', '#35608c', '#cfe2ef'] },
      { nama: 'Kebun', w: ['#f8f9f2', '#2f3a2c', '#4d6b3d', '#dbe6c6'] } ] },
    { id: 'katalog', nama: 'Katalog', untuk: 'Toko dengan banyak barang', jenis: 'banyak', foto: true, ket: 'Kotak pencarian, kategori di samping, dan urutan harga.', palet: [
      { nama: 'Biru', w: ['#ffffff', '#17202b', '#1f4fa3', '#e9edf2'] },
      { nama: 'Bata', w: ['#ffffff', '#251a18', '#a63d2a', '#f3eae6'] },
      { nama: 'Hijau', w: ['#ffffff', '#16241d', '#1f6a48', '#e7efe9'] } ] },
    { id: 'rilis', nama: 'Rilis', untuk: 'Rilisan terbatas dan pre-order', jenis: 'distro', ket: 'Lampu mengikuti kursor, lengkap dengan hitung mundur dan sisa stok.', palet: [
      { nama: 'Malam', w: ['#10151c', '#e8edf2', '#d3dde7', '#2c3c50'] },
      { nama: 'Hutan', w: ['#0f1715', '#e6eee9', '#c9dccf', '#274239'] },
      { nama: 'Anggur', w: ['#1a1015', '#f2e8ec', '#e3ccd4', '#4d2a39'] } ] },
    { id: 'gantungan', nama: 'Gantungan', untuk: 'Distro dan toko kecil', jenis: 'distro', ket: 'Semua baju tergantung di satu rak dan berayun pelan saat digeser.', palet: [
      { nama: 'Mawar tanah', w: ['#ecdfda', '#35272a', '#7a4038', '#d3bdb5'] },
      { nama: 'Langit pagi', w: ['#dfe7ec', '#23303a', '#3c5a70', '#bccbd5'] },
      { nama: 'Daun sirih', w: ['#e1e7da', '#28301f', '#4d5f3a', '#c3cfb5'] } ] },
    { id: 'etalase', nama: 'Etalase', untuk: 'Kaos polos dan label baru', jenis: 'distro', ket: 'Satu baju per layar. Latarnya ikut berganti warna saat digulir.', palet: [
      { nama: 'Kabut', w: ['#f4f5f5', '#1c2126', '#1f2a35', '#d5dbdf'] },
      { nama: 'Pasir', w: ['#f3f0ed', '#2a2420', '#5a4636', '#dcd0c6'] },
      { nama: 'Embun', w: ['#eff4f1', '#1d2a25', '#2f4a40', '#cddbd3'] } ] },
    { id: 'lembar', nama: 'Lembar', untuk: 'Label pakaian dan butik', jenis: 'butik', ket: 'Tirai foto terbuka perlahan, lalu lookbook bergeser ke samping.', palet: [
      { nama: 'Lumut', w: ['#eceeec', '#22302c', '#38564b', '#c3cfd6'] },
      { nama: 'Bata senja', w: ['#f0ecec', '#34211f', '#8e4a3c', '#d9c4c0'] },
      { nama: 'Nila', w: ['#ebedf2', '#1f2440', '#3b4680', '#c9cde0'] } ] }
  ],
  /* Pengelompokan menurut jenis usaha di halaman depan. Dua id pertama tiap kelompok adalah pilihan yang tampil lebih dulu,
     dan hanya empat kelompok teratas yang tampil sebelum "Lihat semua". Tiap desain harus ada di tepat satu kelompok, npm test memeriksanya */
  usaha: [
    { id: 'distro', nama: 'Kaos dan distro', desain: ['blok', 'sablon', 'titik', 'kolase', 'klise', 'aksara', 'warna', 'kubus', 'jatuh', 'rilis', 'etalase', 'gantungan'] },
    { id: 'hijab', nama: 'Batik, gamis, dan kerudung', desain: ['lengkung', 'motif', 'cermin', 'lensa', 'tenun', 'senja', 'benang'] },
    { id: 'butik', nama: 'Butik dan busana wanita', desain: ['sisi', 'majalah', 'kapas', 'kipas', 'lipat', 'kuas', 'cair', 'bingkai', 'buku', 'lorong', 'tirai', 'putar', 'roda', 'lembar'] },
    { id: 'harian', nama: 'Baju harian dan anak', desain: ['mungil', 'kerah', 'mosaik', 'sehari', 'pahat', 'kaca', 'susun'] },
    { id: 'linen', nama: 'Linen dan rajut', desain: ['dahan', 'gulung', 'kibar', 'pilin', 'selam'] },
    { id: 'luar', nama: 'Olahraga, jaket, dan denim', desain: ['lari', 'resleting', 'serat', 'jejak', 'papan'] },
    { id: 'banyak', nama: 'Toko dengan banyak barang', desain: ['katalog', 'dinding', 'hampar'] }
  ],
  paket: [
    { id: 'ongkir', nama: 'Siap pakai + Ongkir', harga: 80000, ket: 'Semua isi Siap pakai, ditambah ongkir yang dihitung sendiri menurut alamat pembeli dan kurir pilihannya. Berlaku selamanya, sampai 1.000 cek per bulan.' },
    // {bulanan} diganti harga langganan yang berlaku
    { id: 'plus', nama: 'Siap pakai + Ongkir Plus', harga: 150000, lalu: 'di awal, lalu {bulanan} per bulan', ket: 'Untuk toko yang ramai, sampai 10.000 cek ongkir per bulan tanpa perlu akun api.co.id sendiri. Bulan pertama sudah termasuk.' },
    { id: 'siap', nama: 'Siap pakai', harga: 55000, ket: 'Situs langsung online di hosting gratis milikmu, lengkap dengan dasbor untuk mengunggah produk. Perlu akun Cloudflare gratis, langkahnya kami pandu.' },
    { id: 'template', nama: 'Template', harga: 49000, ket: 'File ZIP berisi situs jadi sesuai pilihanmu. Pasang sendiri di hosting mana pun, tanpa dasbor.' },
    { id: 'prompt', nama: 'Prompt mentah', harga: 15000, ket: 'Teks prompt lengkap untuk membuat situs ini dengan AI pilihanmu.' }
  ],
  langganan: { nama: 'Langganan ongkir', harga: 70000, cek: 10000 },
  rp: n => 'Rp' + Number(n).toLocaleString('id-ID'),
  // Keterangan kecil di bawah harga paket
  lalu: (p, bulanan) => (p.lalu || 'sekali bayar').replace('{bulanan}', window.WF.rp(bulanan || window.WF.langganan.harga)),
  // Kartu paket di halaman depan. Dipakai build.mjs untuk HTML awal, lalu toko.js setelah harga dari /admin/ terbaca
  // Tombol tanya hanya ada kalau nomor bantuan di /admin/ terisi, jadi HTML awal tidak memuatnya
  kartu: (p, h = {}, bulanan, bantuan = '') => `<article data-paket="${p.id}"><h3>${p.nama}</h3><p class="harga">${window.WF.rp(h[p.id] || p.harga)}</p><p class="lalu">${window.WF.lalu(p, bulanan)}</p><p class="ket">${p.ket}</p><div class="aksi"><a class="tombol${p.id === 'ongkir' ? '' : ' garis'}" href="#desain">Pilih desain</a>${/^\d{9,16}$/.test(bantuan) ? `<a class="tombol garis" target="_blank" rel="noopener" href="https://wa.me/${bantuan}?text=${encodeURIComponent(`Halo Wfactory, saya mau tanya soal paket ${p.nama}.`)}">Tanya lewat WhatsApp</a>` : ''}</div></article>`,
  // Hitungan kunjungan dan tombol yang ditekan untuk /admin/, sekali per sesi dan tanpa penanda pengunjung
  lihat: apa => { try { const k = 'lihat:' + apa; if (sessionStorage.getItem(k) || !/^https?:$/.test(location.protocol)) return; sessionStorage.setItem(k, '1'); fetch('/api/lihat', { method: 'POST', body: JSON.stringify({ apa }), keepalive: true }).catch(() => {}); } catch (e) { /* penyimpanan ditutup browser */ } }
};
