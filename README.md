# Sumedang TransLive — Tubes PABW (Monorepo)

Migrasi dan pengembangan dari proyek **Tubes_WebPro (Sumedang TransLive)** dengan arsitektur modern:
- **Backend:** PHP Laravel (REST API + Sanctum Auth + CORS)
- **Frontend:** React (Vite + Tailwind CSS + Lucide Icons)
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel (2 project Vercel dari 1 repository GitHub)

Tampilan antarmuka mempertahankan identitas visual `Tubes_WebPro` (skema warna **Biru `blue-600/500`**, **Oranye `orange-500`**, **Cyan `cyan-500`**, **Slate `#1e293b`**, sidebar `w-64`, kartu boarding pass QR code, dan live tracking Google Maps iframe) serta dilengkapi **Dashboard Admin** yang jauh lebih lengkap.

---

## Struktur Monorepo

```text
Tubes_PABW/
├── database/
│   └── supabase_schema.sql      # Skema PostgreSQL + seed data untuk Supabase
├── backend/                     # Laravel REST API (overlay file + config Vercel)
│   ├── api/index.php            # Entry point serverless Vercel
│   ├── vercel.json              # Config runtime vercel-php
│   ├── .env.example             # Template koneksi Supabase & CORS
│   ├── app/                     # Models, Middleware Admin, API Controllers
│   ├── config/cors.php          # Pengaturan CORS frontend <-> backend
│   ├── database/                # Migrations & Seeder Laravel
│   └── routes/api.php           # Daftar endpoint REST API
└── frontend/                    # React + Vite + Tailwind CSS
    ├── vercel.json              # Config SPA rewrite Vercel
    ├── .env.example             # Template VITE_API_URL
    └── src/                     # Pages, Components, Context, Axios API Client
```

---

## 1. Setup Database di Supabase

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor** → **New query**.
3. Copy-paste seluruh isi file `database/supabase_schema.sql`, lalu klik **Run**.
4. Buka **Project Settings → Database → Connection string** dan salin URI **Transaction Pooler / Session Pooler** (Host, Port `5432` atau `6543`, Database `postgres`, User `postgres.<project-ref>`, Password).

Akun demo bawaan dari SQL seed / seeder:
- **Admin (via SQL seed):** `admin@translive.id` / `password` *(atau `admin123` jika memakai `php artisan db:seed`)*
- **Penumpang (via SQL seed):** `rakha@translive.id` / `password` *(atau `password123` jika memakai `php artisan db:seed`)*

*(Semua password di-hash menggunakan `bcrypt`.)*

---

## 2. Setup Backend Laravel (Lokal di Windows / VS Code)

Folder `backend/` berisi **kode inti aplikasi** (`app/`, `routes/`, `config/`, `database/`, `api/`, `vercel.json`) agar ukuran repository ringan. Untuk menjalankan secara lokal:

1. Buat project Laravel baru di luar folder ini (atau langsung timpa file yang ada):
   ```bash
   composer create-project laravel/laravel temp-laravel
   ```
2. Salin folder `vendor/`, `artisan`, `composer.json`, `bootstrap/`, `public/`, `storage/` dari `temp-laravel` ke dalam `backend/` (jangan menimpa `routes/api.php`, `config/cors.php`, `app/`, `database/`, `api/`, dan `vercel.json`).
3. Install Laravel Sanctum:
   ```bash
   cd backend
   composer require laravel/sanctum
   php artisan install:api
   ```
4. Salin `.env.example` menjadi `.env`, isi kredensial PostgreSQL Supabase, lalu generate key:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
5. Jalankan server API:
   ```bash
   php artisan serve
   ```
   Backend berjalan di `http://127.0.0.1:8000/api`.

*(Jika kamu ingin mengisi database lewat Laravel Seeder alih-alih SQL Editor, jalankan `php artisan migrate --seed`.)*

---

## 3. Setup Frontend React (Lokal di Windows / VS Code)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend berjalan di `http://localhost:5173`.

---

## 4. Push ke GitHub (`Rakha12-s/Tubes_PABW`)

```bash
git init
git add .
git commit -m "feat: initial monorepo Sumedang TransLive Laravel React Supabase"
git branch -M main
git remote add origin https://github.com/Rakha12-s/Tubes_PABW.git
git push -u origin main
```

---

## 5. Deploy ke Vercel (2 Project dari 1 Repo)

### A. Project 1 — Backend API (`backend/`)
1. Buka Vercel → **Add New Project** → pilih repo `Rakha12-s/Tubes_PABW`.
2. Pada **Root Directory**, klik Edit dan pilih **`backend`**.
3. Framework Preset: **Other**.
4. Tambahkan **Environment Variables** dari `.env` (terutama `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSLMODE=require`, `FRONTEND_URL`, `SESSION_DRIVER=cookie`, `CACHE_STORE=array`).
5. Klik **Deploy**. Salin domain hasilnya (mis. `https://translive-api.vercel.app`).

### B. Project 2 — Frontend React (`frontend/`)
1. Buka Vercel → **Add New Project** → pilih repo `Rakha12-s/Tubes_PABW` yang sama.
2. Pada **Root Directory**, pilih **`frontend`**.
3. Framework Preset: **Vite**.
4. Tambahkan Environment Variable:
   - `VITE_API_URL` = `https://translive-api.vercel.app/api`
5. Klik **Deploy**. Salin domain hasilnya (mis. `https://translive-app.vercel.app`).
6. Kembali ke Project Backend di Vercel, pastikan `FRONTEND_URL` diisi domain frontend (`https://translive-app.vercel.app`), lalu **Redeploy** backend agar CORS langsung sinkron.

---

## Daftar Endpoint API Utama

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `POST` | `/api/auth/register` | Publik | Registrasi akun penumpang baru |
| `POST` | `/api/auth/login` | Publik | Login (mengembalikan Sanctum Bearer token) |
| `GET` | `/api/auth/me` | Auth | Cek profil user yang sedang login |
| `POST` | `/api/auth/logout` | Auth | Logout & hapus token aktif |
| `GET` | `/api/rute` | Publik | Daftar rute & jadwal (support `?search=`) |
| `GET` | `/api/rute/{id}` | Publik | Detail 1 rute & sisa kuota kursi |
| `GET` | `/api/tracking` | Publik | Status armada bus live tracking |
| `GET` | `/api/tiket/saya` | Auth | Riwayat tiket milik user login |
| `POST` | `/api/tiket/checkout` | Auth | Pesan tiket & kurangi kuota kursi atomik |
| `POST` | `/api/tiket/{id}/bayar` | Auth | Simulasi konfirmasi pembayaran user |
| `GET` | `/api/admin/stats` | Admin | KPI statistik dashboard & data grafik |
| `POST/PUT/DELETE` | `/api/admin/rute` | Admin | CRUD rute & jadwal bus |
| `GET` | `/api/admin/transaksi` | Admin | Semua transaksi tiket (support `?status=`) |
| `PATCH` | `/api/admin/transaksi/{id}/status` | Admin | Verifikasi/ubah status `Pending` ↔ `Lunas` |
| `GET` | `/api/admin/users` | Admin | Daftar penumpang & admin |
