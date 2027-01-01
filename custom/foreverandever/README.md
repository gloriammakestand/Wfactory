# Forever and Ever

Toko custom untuk pelanggan, alamat https://foreverandever.my.id (cadangan: https://foreverandever.foreverandever-id.workers.dev). Semuanya di akun Cloudflare milik pelanggan (lihat `wrangler.jsonc`) dan terpisah dari Gloriam.

- `server.js`: API, pesanan, stok, admin. `coba.js`: coba kaos AI. `skema.sql`: tabel D1. `publik/`: halaman toko dan `/admin/`.
- Foto dan video di Cloudinary pelanggan. Bukti bayar di D1, dihapus otomatis 90 hari setelah pesanan selesai atau batal.
- Pembayaran memakai QRIS statis, dicek manual dari admin. Kalau Server Key Midtrans diisi di admin, pembayaran beralih ke Midtrans dan terkonfirmasi sendiri; kalau diputus, kembali ke QRIS statis. Semua API key diisi lewat admin.
- Notifikasi pesanan ke HP admin memakai Web Push (`publik/admin/sw.js`), dinyalakan per perangkat di tab Pesanan.
- Worker memerlukan D1 `DB`, AI, `ASSETS`, rahasia `KUNCI` (pengaman API key, jangan diganti setelah dipakai) dan `AWAL` (kode membuat kata sandi admin pertama), serta cron tiap jam.
- Setelah mengubah `.js` atau `.css`, naikkan `?v=` di `halaman.html` dan `admin/index.html`.
- `publik/wilayah.json` disalin dari `public/wilayah.json` sebelum dipasang: `cp ../../public/wilayah.json publik/`.
- Tes: `node --test uji.test.mjs`.
