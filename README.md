# Sumedang TransLive — Tubes PABW V1

Migrasi dan pengembangan dari proyek **Tubes_WebPro (Sumedang TransLive)** menggunakan arsitektur modern:
- **Backend:** PHP Laravel (REST API + Sanctum Auth + CORS)
- **Frontend:** React (Vite + Tailwind CSS + Lucide Icons)
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel

Aplikasi ini mempertahankan tampilan khas `Tubes_WebPro` (tema biru `blue-600/500`, oranye `orange-500`, cyan, sidebar `w-64`, kartu *boarding pass* QR code, dan *live tracking* Google Maps) serta dilengkapi **Dashboard Admin** untuk ringkasan statistik, CRUD rute & jadwal, verifikasi transaksi, dan data penumpang.

## Struktur File

```text
Tubes_PABW/
├── database/
│   └── supabase_schema.sql      # Skema PostgreSQL + seed data untuk Supabase
├── backend/                     # Laravel REST API + config Vercel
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