/* Saran ukuran dari tinggi (cm) dan berat (kg), rumusnya sama dengan "Cari ukuran" di Gloriam. tabel = [{ u, l: lebar cm, p: panjang cm }], urut dari yang terkecil.
   Berat menentukan lebar: lingkar dada diperkirakan dari berat, lalu dipilih ukuran terkecil yang masih lega 4 cm.
   Tinggi menentukan panjang: ukurannya dinaikkan kalau kaosnya kependekan. Jadi makin tinggi atau makin berat tidak pernah turun ukuran. */
function hitungUkuran({ t, b, longgar }, tabel) {
    const dada = 54.3 + .62 * b, akhir = tabel.length - 1;
    let i = tabel.findIndex(x => 2 * x.l >= dada + 4), karena = '';
    if (i < 0) {
        if (2 * tabel[akhir].l < dada) return { lewat: true };
        i = akhir; karena = 'ketat';
    }
    const cukup = tabel.findIndex(x => x.p >= .4 * t - 2), panjang = Math.min(cukup < 0 ? akhir : cukup, i + 2);
    if (panjang > i) { i = panjang; karena = 'tinggi'; }
    const sisa = 2 * tabel[i].l - dada;   // kelonggaran di dada
    if (i === 0 && sisa > 18) karena = 'besar';
    else if (longgar && sisa >= 10) karena = 'longgar';   // yang sudah longgar tidak dinaikkan lagi
    else if (longgar) { if (i < akhir) i++; else karena = karena || 'mentok'; }
    else if (i === 0 && sisa > 14) karena = 'kecil';
    return { i, karena };
}
