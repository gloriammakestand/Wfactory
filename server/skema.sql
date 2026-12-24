CREATE TABLE IF NOT EXISTS pesanan (
  kode TEXT PRIMARY KEY, k TEXT NOT NULL UNIQUE, desain TEXT NOT NULL, paket TEXT NOT NULL, harga INTEGER NOT NULL,
  nama TEXT NOT NULL, email TEXT NOT NULL, isi TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'tunggu', bayar TEXT, metode TEXT,
  ip TEXT, dibuat INTEGER NOT NULL, dibayar INTEGER, dicek INTEGER DEFAULT 0, izin TEXT, akun TEXT, proyek TEXT, alamat TEXT, basis TEXT
);
CREATE INDEX IF NOT EXISTS pesanan_ip ON pesanan (ip, dibuat);
CREATE INDEX IF NOT EXISTS pesanan_status ON pesanan (status, dibuat);
CREATE TABLE IF NOT EXISTS atur (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS coba (ip TEXT NOT NULL, waktu INTEGER NOT NULL);
