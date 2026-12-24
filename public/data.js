// Daftar desain, palet, dan paket. Harga yang dipakai saat membayar tetap dihitung di server.
window.WF = {
  desain: [
    { id: 'tribun', nama: 'Tribun', untuk: 'Kaos bola dan streetwear', ket: 'Judul raksasa yang menghentak masuk, syal berjalan, dan kartu stiker pemain.', palet: [
      { nama: 'Marun langit', w: ['#eef1f2', '#1c0f18', '#8a1538', '#a6d3ec'] },
      { nama: 'Hijau kapur', w: ['#f1f3ea', '#12231b', '#146b43', '#f3c63f'] },
      { nama: 'Biru oranye', w: ['#eef0f6', '#131a3a', '#21409a', '#ff8a3d'] } ] },
    { id: 'lembar', nama: 'Lembar', untuk: 'Label pakaian yang tenang', ket: 'Tirai foto terbuka perlahan, lalu lookbook bergeser ke samping saat digulir.', palet: [
      { nama: 'Lumut', w: ['#eceeec', '#22302c', '#38564b', '#c3cfd6'] },
      { nama: 'Bata senja', w: ['#f0ecec', '#34211f', '#8e4a3c', '#d9c4c0'] },
      { nama: 'Nila', w: ['#ebedf2', '#1f2440', '#3b4680', '#c9cde0'] } ] },
    { id: 'gantungan', nama: 'Gantungan', untuk: 'Distro dan kaos warna-warni', ket: 'Baju tergantung di rak sungguhan dan berayun waktu raknya digeser.', palet: [
      { nama: 'Nanas', w: ['#ffd23f', '#231a4c', '#e4402f', '#7fd1c7'] },
      { nama: 'Permen karet', w: ['#ffc2d6', '#3a1440', '#d1286a', '#8fd6f2'] },
      { nama: 'Daun muda', w: ['#cdeb8b', '#143a34', '#ee6b3b', '#fff3c9'] } ] },
    { id: 'rilis', nama: 'Rilis', untuk: 'Rilisan terbatas dan pre-order', ket: 'Lampu sorot mengikuti kursor, hitung mundur, dan sisa stok yang terus terlihat.', palet: [
      { nama: 'Ungu malam', w: ['#150f2b', '#f4eefb', '#ffb22e', '#5a3bc9'] },
      { nama: 'Laut dalam', w: ['#06202b', '#e6f4f4', '#ff7a59', '#0f7f8c'] },
      { nama: 'Merah panggung', w: ['#27080f', '#fdeeea', '#ffd1a8', '#b01f35'] } ] }
  ],
  paket: [
    { id: 'siap', nama: 'Siap pakai', harga: 55000, ket: 'Situs langsung online di akun Cloudflare gratis milikmu, plus file lengkapnya.' },
    { id: 'template', nama: 'Template', harga: 49000, ket: 'File ZIP berisi situs jadi sesuai pilihanmu. Pasang di hosting mana pun.' },
    { id: 'prompt', nama: 'Prompt mentah', harga: 15000, ket: 'Teks prompt lengkap untuk membuat situs ini dengan AI pilihanmu.' }
  ],
  rp: n => 'Rp' + Number(n).toLocaleString('id-ID')
};
