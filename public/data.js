// Daftar desain, palet, dan paket. Harga yang dipakai saat membayar tetap dihitung di server.
window.WF = {
  desain: [
    { id: 'kapas', nama: 'Kapas', untuk: 'Label pakaian dan butik', jenis: 'butik', foto: true, ket: 'Foto selebar layar dengan huruf kecil yang renggang. Semuanya tenang dan di tengah.', palet: [
      { nama: 'Krem', w: ['#f6f3ee', '#26211b', '#5b4a39', '#e2d8ca'] },
      { nama: 'Perak', w: ['#f3f4f5', '#20242a', '#3a4350', '#d9dde2'] },
      { nama: 'Zaitun', w: ['#f3f4ec', '#23271b', '#4e5a35', '#d8dcc6'] } ] },
    { id: 'blok', nama: 'Blok', untuk: 'Distro dan streetwear', jenis: 'distro', foto: true, ket: 'Gelap dan rapat. Barang baru berderet di rel yang bisa digeser.', palet: [
      { nama: 'Arang', w: ['#0e0f11', '#f1f2f3', '#f1f2f3', '#26292e'] },
      { nama: 'Malam biru', w: ['#0c1220', '#eaeef6', '#c9d6ee', '#1d2a44'] },
      { nama: 'Kertas', w: ['#f5f5f4', '#141414', '#141414', '#d8d8d5'] } ] },
    { id: 'sisi', nama: 'Sisi', untuk: 'Butik dan koleksi musiman', jenis: 'butik', foto: true, ket: 'Dua foto berdampingan yang bergerak berlawanan arah saat digulir.', palet: [
      { nama: 'Laut', w: ['#f7f8f8', '#1e2a33', '#234a63', '#cfdbe2'] },
      { nama: 'Tanah liat', w: ['#f8f5f3', '#33231d', '#8a4b35', '#e6d3c8'] },
      { nama: 'Lumut', w: ['#f5f7f4', '#1f2a22', '#3b5a45', '#cfdccf'] } ] },
    { id: 'bingkai', nama: 'Bingkai', untuk: 'Label dengan cerita', jenis: 'butik', foto: true, ket: 'Satu foto kecil di tengah yang membesar memenuhi layar.', palet: [
      { nama: 'Kertas', w: ['#f5f1ea', '#2a1d14', '#7a4a26', '#dccbb6'] },
      { nama: 'Nila', w: ['#f1f2f6', '#1c2138', '#3a4474', '#cdd2e4'] },
      { nama: 'Mawar', w: ['#f7f0f0', '#351f24', '#8b4453', '#e6cdd0'] } ] },
    { id: 'lari', nama: 'Lari', untuk: 'Pakaian olahraga dan harian', jenis: 'distro', foto: true, ket: 'Dua foto sampul bergantian, lalu satu rel untuk tiap kategori.', palet: [
      { nama: 'Abu', w: ['#f4f5f6', '#14171c', '#14171c', '#d5dade'] },
      { nama: 'Merah', w: ['#f6f5f4', '#1c1514', '#a92a22', '#dcd6d2'] },
      { nama: 'Malam', w: ['#101418', '#eef2f5', '#eef2f5', '#273038'] } ] },
    { id: 'pahat', nama: 'Pahat', untuk: 'Pakaian dasar dan basic wear', jenis: 'butik', foto: true, ket: 'Satu keluarga warna. Panel kategori saling menumpuk saat digulir.', palet: [
      { nama: 'Kulit', w: ['#f3ece7', '#32251f', '#6b4c3e', '#d7c1b3'] },
      { nama: 'Batu', w: ['#eeeeec', '#272826', '#4d504b', '#c9cac5'] },
      { nama: 'Sage', w: ['#edf0ea', '#242b23', '#4c5f4a', '#c3cfbe'] } ] },
    { id: 'senja', nama: 'Senja', untuk: 'Busana wanita dan hijab', jenis: 'butik', foto: true, ket: 'Latar berganti warna di tiap bagian, dengan baju utama membesar di tengah.', palet: [
      { nama: 'Senja', w: ['#fbf4ef', '#40252b', '#8a3b46', '#f1c9bd'] },
      { nama: 'Fajar', w: ['#f4f5fa', '#262b45', '#4b5690', '#cfd6ee'] },
      { nama: 'Kebun', w: ['#f6f7ef', '#2b3320', '#55703a', '#d3dfbb'] } ] },
    { id: 'katalog', nama: 'Katalog', untuk: 'Toko dengan banyak barang', jenis: 'banyak', foto: true, ket: 'Kotak pencarian, kategori di samping, dan urutan harga.', palet: [
      { nama: 'Biru', w: ['#ffffff', '#17202b', '#1f4fa3', '#e9edf2'] },
      { nama: 'Bata', w: ['#ffffff', '#251a18', '#a63d2a', '#f3eae6'] },
      { nama: 'Hijau', w: ['#ffffff', '#16241d', '#1f6a48', '#e7efe9'] } ] },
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
    { id: 'siap', nama: 'Siap pakai', harga: 55000, ket: 'Situs langsung online di hosting gratis milikmu, lengkap dengan dasbor untuk mengunggah produk.' },
    { id: 'template', nama: 'Template', harga: 49000, ket: 'File ZIP berisi situs jadi sesuai pilihanmu. Pasang sendiri di hosting mana pun, tanpa dasbor.' },
    { id: 'prompt', nama: 'Prompt mentah', harga: 15000, ket: 'Teks prompt lengkap untuk membuat situs ini dengan AI pilihanmu.' }
  ],
  rp: n => 'Rp' + Number(n).toLocaleString('id-ID')
};
