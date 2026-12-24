// Daftar desain, palet, dan paket. Harga yang dipakai saat membayar tetap dihitung di server.
window.WF = {
  desain: [
    { id: 'etalase', nama: 'Etalase', untuk: 'Kaos polos dan label baru', ket: 'Satu baju per layar. Latarnya ikut berganti warna saat digulir.', palet: [
      { nama: 'Kabut', w: ['#f4f5f5', '#1c2126', '#1f2a35', '#d5dbdf'] },
      { nama: 'Pasir', w: ['#f3f0ed', '#2a2420', '#5a4636', '#dcd0c6'] },
      { nama: 'Embun', w: ['#eff4f1', '#1d2a25', '#2f4a40', '#cddbd3'] } ] },
    { id: 'lembar', nama: 'Lembar', untuk: 'Label pakaian dan butik', ket: 'Tirai foto terbuka perlahan, lalu lookbook bergeser ke samping.', palet: [
      { nama: 'Lumut', w: ['#eceeec', '#22302c', '#38564b', '#c3cfd6'] },
      { nama: 'Bata senja', w: ['#f0ecec', '#34211f', '#8e4a3c', '#d9c4c0'] },
      { nama: 'Nila', w: ['#ebedf2', '#1f2440', '#3b4680', '#c9cde0'] } ] },
    { id: 'gantungan', nama: 'Gantungan', untuk: 'Distro dan toko kecil', ket: 'Semua baju tergantung di satu rak dan berayun pelan saat digeser.', palet: [
      { nama: 'Mawar tanah', w: ['#ecdfda', '#35272a', '#7a4038', '#d3bdb5'] },
      { nama: 'Langit pagi', w: ['#dfe7ec', '#23303a', '#3c5a70', '#bccbd5'] },
      { nama: 'Daun sirih', w: ['#e1e7da', '#28301f', '#4d5f3a', '#c3cfb5'] } ] },
    { id: 'rilis', nama: 'Rilis', untuk: 'Rilisan terbatas dan pre-order', ket: 'Lampu mengikuti kursor, lengkap dengan hitung mundur dan sisa stok.', palet: [
      { nama: 'Malam', w: ['#10151c', '#e8edf2', '#d3dde7', '#2c3c50'] },
      { nama: 'Hutan', w: ['#0f1715', '#e6eee9', '#c9dccf', '#274239'] },
      { nama: 'Anggur', w: ['#1a1015', '#f2e8ec', '#e3ccd4', '#4d2a39'] } ] }
  ],
  paket: [
    { id: 'siap', nama: 'Siap pakai', harga: 55000, ket: 'Situs langsung online di akun Cloudflare gratis milikmu, plus file lengkapnya.' },
    { id: 'template', nama: 'Template', harga: 49000, ket: 'File ZIP berisi situs jadi sesuai pilihanmu. Pasang di hosting mana pun.' },
    { id: 'prompt', nama: 'Prompt mentah', harga: 15000, ket: 'Teks prompt lengkap untuk membuat situs ini dengan AI pilihanmu.' }
  ],
  rp: n => 'Rp' + Number(n).toLocaleString('id-ID')
};
