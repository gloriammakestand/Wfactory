# Wfactory

Toko template web untuk toko kaos dan pakaian, di `web.fucktherules.my.id`.

- `public/`: halaman toko, editor (`/atur/`), halaman pesanan (`/pesanan/`), dan dasbor pemilik Wfactory (`/admin/`).
- `desain/`: dua belas desain. `_inti/` dipakai bersama, isi contoh tiap desain ada di `config.js`.
- `desain/_dasbor/`: dasbor toko milik pembeli paket Siap pakai. `kelola/` halamannya, `_worker.js` servernya. Keduanya dipasang bersama situs di akun Cloudflare pembeli, dan datanya disimpan di database D1 pada akun yang sama. Contohnya bisa dicoba di `/demo/<desain>/kelola/`.
- `server/`: API pesanan, Midtrans, dan penerbitan ke Cloudflare milik pembeli. Skema database di `skema.sql`.

`npm run build` menyusun `dist/`. `npm test` menguji server tanpa jaringan.

## Pengaturan di Cloudflare Pages

Perintah build `node build.mjs`, folder hasil `dist`.

| Nama | Jenis | Isi |
| --- | --- | --- |
| `DB` | D1 | database `wfactory` |
| `SITUS` | teks | `https://web.fucktherules.my.id` |
| `MIDTRANS_SERVER_KEY` | rahasia | server key Midtrans. Awalan `SB-` otomatis memakai mode uji |
| `MIDTRANS_MODE` | teks | isi `sandbox` kalau server key mode uji tidak berawalan `SB-` |
| `SANDI_ADMIN` | rahasia | kata sandi untuk `/admin/`, minimal 8 huruf atau angka |
| `CF_CLIENT_ID`, `CF_CLIENT_SECRET` | rahasia | OAuth client untuk tombol "Terbitkan lewat Cloudflare". Izin yang diminta: `account-settings.read page.read page.write d1.read d1.write`. Tanpa ini pembeli menempel token |

Harga, desain yang dijual, prompt, dan nomor bantuan diubah dari `/admin/`. Semuanya tersimpan di tabel `atur`.

Isi prompt mentah tidak disimpan di repo ini. Letaknya di tabel `atur` dengan kunci `prompt:_umum` dan `prompt:<desain>`.

Foto di demo berasal dari Unsplash dan mengikuti lisensi Unsplash.

Template di repo ini dijual lewat Wfactory dan bukan perangkat lunak bebas.
