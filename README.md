# Wfactory

Toko template web untuk toko kaos dan pakaian, di `web.fucktherules.my.id`.

- `public/`: halaman toko, editor (`/atur/`), halaman pesanan (`/pesanan/`), dan dasbor pemilik Wfactory (`/admin/`).
- `desain/`: 53 desain. `_inti/` dipakai bersama, isi contoh tiap desain ada di `config.js`.
- `desain/_dasbor/`: dasbor toko milik pembeli paket Siap pakai. `kelola/` halamannya, `_worker.js` servernya. Keduanya dipasang bersama situs di akun Cloudflare pembeli, dan datanya disimpan di database D1 pada akun yang sama. Contohnya bisa dicoba di `/demo/<desain>/kelola/`.
- Alur pesan di toko pembeli: keranjang, data penerima dan alamat, ringkasan dengan harga dan ongkir, lalu pembayaran. Kalau tokonya memasang Midtrans, pembeli langsung diarahkan ke sana. Toko tanpa cara bayar mengirim pesanannya lewat WhatsApp.
- Pembayaran di toko pembeli: QRIS statis dan daftar rekening yang diisi di editor atau dasbor, dengan bukti bayar yang dicek manual. Pembeli paket Siap pakai juga bisa memasang server key Midtrans miliknya sendiri di dasbor. Kunci itu disimpan terenkripsi di D1 milik pembeli, dan uangnya tidak melewati Wfactory.
- `server/`: API pesanan, Midtrans, dan penerbitan ke Cloudflare milik pembeli. Skema database di `skema.sql`.
- `public/wilayah.json`: provinsi, kota, dan kecamatan beserta kodenya, dari [emsifa/api-wilayah-indonesia](https://github.com/emsifa/api-wilayah-indonesia). Ikut dipasang di semua situs pembeli untuk formulir alamat.
- `public/contoh-ongkir.js`: cara bayar, tarif, dan server contoh supaya alur pesannya bisa dicoba di halaman demo dan editor. `/demo/<desain>/?contoh=ongkir` langsung membuka pemesanan dengan ongkir otomatis. Tidak ikut dipasang di situs pembeli.

`npm run build` menyusun `dist/`. `npm test` menguji server tanpa jaringan.

## Foto produk

Tiap produk memakai `foto` (foto utama, tampil di daftar dan animasi) dan `galeri` (foto lainnya). Editor dan dasbor membatasi lima foto per produk. Produk lama yang hanya punya `foto` tampil seperti biasa.

Panduan foto per template ada di `desain/_dasbor/kelola/panduan.js`, dipakai bersama oleh editor (`/panduan.js`) dan dasbor. Menambah template berarti menambah barisnya di sana juga, dan `npm test` gagal kalau lupa.

Nama foto contoh: `-lain` adalah pemotretan lain dari barang yang sama, `-asli` foto yang latarnya belum dihapus, `-dekat` dan `-detail` potongan dari foto barang itu sendiri. Jangan memakai foto barang lain sebagai sudut lain.

## Paket dan cek ongkir

| Paket | Harga | Isi |
| --- | --- | --- |
| Prompt mentah | Rp15.000 | teks prompt |
| Template | Rp49.000 | ZIP situs |
| Siap pakai | Rp55.000 | situs online dan dasbor |
| Siap pakai + Ongkir | Rp80.000 | ditambah cek ongkir, berlaku selamanya |
| Siap pakai + Ongkir Plus | Rp150.000, lalu Rp70.000 per 30 hari | sampai 10.000 cek per bulan. 30 hari pertama sudah termasuk, sesudahnya diperpanjang manual |

Pemilik paket Siap pakai + Ongkir naik ke jatah yang sama dengan membayar langganannya saja (Rp70.000 per 30 hari).

Naik paket membayar selisih harga (`POST /api/naik`) dan dicatat di tabel `tambahan`. Situs pembeli tidak perlu diterbitkan ulang, karena servernya menanyakan haknya ke `GET /api/toko/hak`.

Paket Siap pakai + Ongkir memakai akun api.co.id gratis milik pembeli (1.000 cek per bulan). Kuncinya disimpan terenkripsi di D1 pembeli. Selama berlangganan, tarif diambil lewat `POST /api/toko/tarif`, yang meneruskannya ke `GERBANG_BAYAR/ongkir` dan memakai kuota api.co.id toko baju. Besarnya kuota itu dipilih di `/admin/` (baku 1.000), dan 500 cek per bulan selalu disisakan untuk toko baju. Paket Plus dan perpanjangannya hanya dijual selama dinyalakan di `/admin/`.

Situs pembeli diterbitkan dengan variabel `KUNCI` (kunci dasbor), `KODE` (kode pesanan), `WFACTORY` (alamat toko ini), dan `ONGKIR` (`1` kalau paketnya sudah termasuk ongkir saat diterbitkan).

## Pengaturan di Cloudflare Pages

Proyek Pages `wfactory` menerima unggahan langsung dan tidak tersambung ke GitHub. Menggabungkan ke `main` belum menerbitkan apa pun, dan perubahan rahasia baru berlaku setelah penerbitan berikutnya. Isi yang diterbitkan adalah folder `dist` hasil `node build.mjs`, ditambah `server/` sebagai fungsi untuk `/api/*`.

| Nama | Jenis | Isi |
| --- | --- | --- |
| `DB` | D1 | database `wfactory` |
| `SITUS` | teks | `https://web.fucktherules.my.id` |
| `GERBANG_BAYAR` | teks | `https://fvck-pay.gooletok.workers.dev/wfactory`, API pembayaran toko baju (repo `fcktherules`, `payment-worker/wfactory.js`). Kunci Midtrans hanya disimpan di sana |
| `KUNCI_BAYAR` | rahasia | kunci ECDSA P-256 (PKCS8, base64) untuk menandatangani permintaan ke `GERBANG_BAYAR`. Pasangan umumnya `WFACTORY_KUNCI` di `payment-worker/wrangler.toml` |
| `MIDTRANS_SERVER_KEY` | rahasia | pilihan lain kalau `GERBANG_BAYAR` atau `KUNCI_BAYAR` kosong: server key dengan izin Write untuk Snap Checkout dan Read untuk Core API. Awalan `SB-` otomatis memakai mode uji |
| `MIDTRANS_MODE` | teks | isi `sandbox` kalau `MIDTRANS_SERVER_KEY` adalah kunci mode uji tanpa awalan `SB-`. Tidak berlaku untuk `GERBANG_BAYAR` |
| `SANDI_ADMIN` | rahasia | kata sandi awal untuk `/admin/`. Setelah diganti dari `/admin/`, kata sandi baru yang berlaku. Mengisi nilai lain di sini membatalkannya, jadi bisa dipakai kalau lupa |
| `CF_CLIENT_ID`, `CF_CLIENT_SECRET` | rahasia | OAuth client untuk tombol "Terbitkan lewat Cloudflare". Izin yang diminta: `account-settings.read page.read page.write d1.read d1.write`. Alamat baliknya `https://web.fucktherules.my.id/api/terbit/kembali`. Tombolnya baru tampil kalau keduanya terisi. Tanpa ini pembeli menempel token |

### OAuth client untuk terbit tanpa token

Dibuat di dashboard Cloudflare, akun yang memegang proyek Pages ini: Manage Account, OAuth clients, Create client. Response type `code`, grant type `authorization_code`, token authentication `client_secret_basic`, alamat balik seperti di tabel. Client yang masih Private hanya bisa dipakai anggota akun itu sendiri. Supaya semua pembeli bisa memakainya, buktikan kepemilikan domain lewat TXT, lalu ubah menjadi Public. Public tidak bisa dibatalkan, dan domain client URL terkunci sesudah terbukti. Secret-nya hanya disimpan di pengaturan Pages, jangan pernah di repo ini karena repo ini publik.

Toko pembeli dipasang di akun Cloudflare milik pembeli, jadi tidak memakai kuota atau biaya akun Wfactory.

Lewat `GERBANG_BAYAR` pembayarannya memakai mode Midtrans toko baju, yaitu Production, jadi uangnya asli.

Harga, desain yang dijual, prompt, langganan ongkir, nomor bantuan, dan akun Instagram diubah dari `/admin/`. Nomor bantuan dipakai semua tombol WhatsApp, termasuk Website custom, yang juga punya tombol DM Instagram. Website custom tidak tampil selama keduanya kosong. Semuanya tersimpan di tabel `atur`.

`/admin/` berisi ringkasan penjualan, pesanan, pembeli, harga, dan prompt. Kunjungan dan tombol yang ditekan (demo, editor, daftar paket, paket, Bayar, WhatsApp, Instagram) dihitung per hari di tabel `kunjung` lewat `POST /api/lihat`, tanpa penanda pengunjung. Kabar ke HP memakai Web Push tanpa isi: HP dibangunkan, lalu `/admin/sw.js` mengambil isinya dari `/api/admin/kabar` memakai sesi yang sudah masuk. Kunci VAPID dibuat sendiri dan disimpan di tabel `atur`.

Isi prompt mentah tidak disimpan di repo ini. Letaknya di tabel `atur` dengan kunci `prompt:_umum` dan `prompt:<desain>`.

Foto di demo berasal dari Unsplash dan mengikuti lisensi Unsplash.

Template di repo ini dijual lewat Wfactory dan bukan perangkat lunak bebas.
