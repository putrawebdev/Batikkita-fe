# BatikKita - Frontend (Tahap 7)

React + Vite + Tailwind CSS. Terhubung ke backend Laravel lewat proxy Vite.

## Menjalankan

1. Jalankan backend (folder `backend`): `php artisan serve` (port 8000)
2. Di folder ini:

```bash
npm install
npm run dev
```

3. Buka http://localhost:5173

Buka lewat **localhost:5173** (bukan 127.0.0.1) agar cookie login Sanctum berlaku.

## Pengaturan backend yang dibutuhkan (.env backend)

```
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost
```

Setelah mengubah `.env`: `php artisan config:clear`

## Struktur

- `src/app/router`      daftar rute (halaman yang belum dibuat memakai ComingSoonPage)
- `src/layouts`         PublicLayout, AuthLayout
- `src/components`      navbar, footer, kartu, komponen umum
- `src/pages`           halaman publik dan autentikasi
- `src/services`        pemanggil API (Axios)
- `src/context`         AuthContext, SettingsContext
- `public/images`       foto heritage dari tim (hero, tentang, halaman masuk)
