CREATE TABLE IF NOT EXISTS pesanan (
  kode TEXT PRIMARY KEY, k TEXT NOT NULL UNIQUE, desain TEXT NOT NULL, paket TEXT NOT NULL, harga INTEGER NOT NULL,
  nama TEXT NOT NULL, email TEXT NOT NULL, isi TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'tunggu', bayar TEXT, metode TEXT,
  ip TEXT, dibuat INTEGER NOT NULL, dibayar INTEGER, dicek INTEGER DEFAULT 0, izin TEXT, akun TEXT, proyek TEXT, alamat TEXT, basis TEXT, langganan INTEGER, catatan TEXT
);
CREATE INDEX IF NOT EXISTS pesanan_ip ON pesanan (ip, dibuat);
CREATE INDEX IF NOT EXISTS pesanan_status ON pesanan (status, dibuat);
-- Pembayaran sesudah pesanan pertama: naik paket (ke = nama paket) dan langganan ongkir per 30 hari (ke = langganan)
CREATE TABLE IF NOT EXISTS tambahan (
  kode TEXT PRIMARY KEY, untuk TEXT NOT NULL, dari TEXT NOT NULL, ke TEXT NOT NULL, harga INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'tunggu',
  bayar TEXT, metode TEXT, dicek INTEGER DEFAULT 0, dibuat INTEGER NOT NULL, dibayar INTEGER
);
CREATE INDEX IF NOT EXISTS tambahan_untuk ON tambahan (untuk, dibuat);
CREATE TABLE IF NOT EXISTS pakai (untuk TEXT NOT NULL, bulan TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (untuk, bulan));
CREATE TABLE IF NOT EXISTS atur (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS coba (ip TEXT NOT NULL, waktu INTEGER NOT NULL);
-- Untuk /admin/: hitungan kunjungan per hari, dan HP yang dikabari saat ada pembayaran
CREATE TABLE IF NOT EXISTS kunjung (hari TEXT NOT NULL, apa TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (hari, apa));
CREATE TABLE IF NOT EXISTS kabar (ujung TEXT PRIMARY KEY, dibuat INTEGER NOT NULL);
