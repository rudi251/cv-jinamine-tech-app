# CV.JINAMINE.TECH — Fullstack App

Aplikasi fullstack sesuai mockup: login/daftar, dashboard, buat permintaan perbaikan, riwayat, notifikasi, hubungi teknisi via WhatsApp, status terakhir, dan upload laporan/bukti pekerjaan.

## Struktur
- `backend/` — Express + SQLite + Multer + JWT auth
- `frontend/` — React + Vite (SPA sederhana)

## Cara Menjalankan (Lokal)
1) Backend
- Buka terminal: `cd backend`
- `npm install`
- Salin `.env.example` menjadi `.env` lalu sesuaikan jika perlu
- Jalankan: `npm start` (default http://localhost:4000)

2) Frontend
- Buka terminal lain: `cd frontend`
- `npm install`
- Salin `.env.example` menjadi `.env` lalu sesuaikan `VITE_API_URL` (default http://localhost:4000)
- Jalankan: `npm run dev` (default http://localhost:5173)

Login bisa dengan email atau nomor HP. Untuk pertama kali gunakan menu "Daftar".

## Catatan
- Database tersimpan di `backend/app.db`.
- File bukti tersimpan di `backend/uploads/`.
- Nomor WhatsApp teknisi dapat diubah via variabel lingkungan `TECH_WHATSAPP` (format 62xxxxxxxxxx).
