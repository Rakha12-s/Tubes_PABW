-- =====================================================================
-- Sumedang TransLive — Supabase (PostgreSQL) Schema & Seed Data
-- Kompatibel dengan Laravel REST API (bcrypt password hashing)
-- =====================================================================

-- Hapus tabel lama jika ingin reset (hati-hati: data akan terhapus)
-- DROP TABLE IF EXISTS transaksi_tiket CASCADE;
-- DROP TABLE IF EXISTS armada_bus CASCADE;
-- DROP TABLE IF EXISTS rute_jadwal CASCADE;
-- DROP TABLE IF EXISTS personal_access_tokens CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    nama VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'penumpang' CHECK (role IN ('admin', 'penumpang')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabel Personal Access Tokens (untuk Laravel Sanctum)
CREATE TABLE IF NOT EXISTS personal_access_tokens (
    id BIGSERIAL PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT NOT NULL,
    name TEXT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    abilities TEXT NULL,
    last_used_at TIMESTAMP WITH TIME ZONE NULL,
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pat_tokenable ON personal_access_tokens (tokenable_type, tokenable_id);

-- 3. Tabel Rute & Jadwal Bus
CREATE TABLE IF NOT EXISTS rute_jadwal (
    id BIGSERIAL PRIMARY KEY,
    titik_asal VARCHAR(150) NOT NULL,
    titik_tujuan VARCHAR(150) NOT NULL,
    jam_berangkat TIME NOT NULL,
    jam_tiba TIME NOT NULL,
    harga INTEGER NOT NULL CHECK (harga >= 0),
    kuota_kursi INTEGER NOT NULL DEFAULT 30 CHECK (kuota_kursi >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Transaksi Tiket
CREATE TABLE IF NOT EXISTS transaksi_tiket (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rute_id BIGINT NOT NULL REFERENCES rute_jadwal(id) ON DELETE RESTRICT,
    kode_qr VARCHAR(64) NOT NULL UNIQUE,
    metode_pembayaran VARCHAR(50) NOT NULL DEFAULT 'QRIS / E-Wallet',
    total_harga INTEGER NOT NULL DEFAULT 0,
    status_pembayaran VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status_pembayaran IN ('Pending', 'Lunas')),
    tanggal_transaksi TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabel Armada Bus (untuk Live Tracking dinamis)
CREATE TABLE IF NOT EXISTS armada_bus (
    id BIGSERIAL PRIMARY KEY,
    kode_armada VARCHAR(60) NOT NULL UNIQUE,
    rute_label VARCHAR(150) NOT NULL,
    lokasi_terakhir VARCHAR(150) NOT NULL,
    estimasi_menit INTEGER NOT NULL DEFAULT 5,
    status VARCHAR(20) NOT NULL DEFAULT 'BEROPERASI' CHECK (status IN ('BEROPERASI', 'ISTIRAHAT')),
    warna_aksen VARCHAR(20) NOT NULL DEFAULT 'blue',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================================
-- SEED DATA AWAL
-- =====================================================================
-- Catatan: Password bcrypt di bawah adalah:
--   admin@translive.id -> password
--   rakha@translive.id -> password
-- Jika ingin hash yang dibuat langsung oleh PHP/Laravel, jalankan `php artisan db:seed`.

INSERT INTO users (nama, email, password, role)
VALUES
    ('Admin TransLive', 'admin@translive.id', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
    ('Rakha Rifan', 'rakha@translive.id', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'penumpang')
ON CONFLICT (email) DO NOTHING;

INSERT INTO rute_jadwal (titik_asal, titik_tujuan, jam_berangkat, jam_tiba, harga, kuota_kursi)
VALUES
    ('Halte Merdeka', 'Halte Kampus', '07:00', '07:35', 5000, 28),
    ('Sumedang Kota', 'Bandung (Dipatiukur)', '08:00', '09:30', 10000, 24),
    ('Terminal Jatinangor', 'Halte Kampus', '09:15', '09:40', 3000, 30),
    ('Terminal Cimalaka', 'Alun-Alun Sumedang', '10:00', '10:25', 4000, 22),
    ('Alun-Alun Sumedang', 'Terminal Jatinangor', '13:30', '14:30', 8000, 26);

INSERT INTO armada_bus (kode_armada, rute_label, lokasi_terakhir, estimasi_menit, status, warna_aksen)
VALUES
    ('TransBus 01', 'Halte Merdeka → Halte Kampus', 'Jl. Mayor Abdurrahman (Depan GRI)', 4, 'BEROPERASI', 'blue'),
    ('TransKampus 04', 'Terminal Jatinangor → Halte Kampus', 'Simpang Cibeusi Jatinangor', 7, 'BEROPERASI', 'orange'),
    ('TransBus 02', 'Sumedang Kota → Bandung (Dipatiukur)', 'Pool Terminal Cimalaka', 0, 'ISTIRAHAT', 'gray')
ON CONFLICT (kode_armada) DO NOTHING;
