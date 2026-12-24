# Wfactory

Toko template web untuk toko kaos dan pakaian, di `web.fucktherules.my.id`.

- `public/`: halaman toko, editor (`/atur/`), dan halaman pesanan (`/pesanan/`).
- `desain/`: empat desain. `_inti/` dipakai bersama, isi toko tiap desain ada di `config.js`.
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
| `CF_CLIENT_ID`, `CF_CLIENT_SECRET` | rahasia | OAuth client untuk tombol "Terbitkan lewat Cloudflare". Tanpa ini pembeli menempel token |

Harga bisa diganti tanpa mengubah kode lewat tabel `atur`, misalnya `harga:prompt` dengan nilai `15000`.

Isi prompt mentah tidak disimpan di repo ini. Letaknya di tabel `atur` dengan kunci `prompt:_umum`, `prompt:etalase`, `prompt:lembar`, `prompt:gantungan`, dan `prompt:rilis`.

Template di repo ini dijual lewat Wfactory dan bukan perangkat lunak bebas.
