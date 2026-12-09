# BatikKita Frontend

React + Vite + Tailwind CSS. Saat development, Vite meneruskan permintaan API, Sanctum,
dan storage ke backend Laravel di `http://localhost:8000`.

## Menjalankan secara lokal

1. Jalankan backend di repository `Batikkita-be` mengikuti README backend.
2. Di folder frontend ini, pasang dependensi dan mulai Vite:

```bash
npm ci
npm run dev
```

3. Buka http://localhost:5173.

Buka lewat **localhost:5173** (bukan `127.0.0.1`) agar cookie login Sanctum berlaku. Tidak perlu
mengatur `VITE_API_URL` untuk development lokal karena request menggunakan proxy Vite.

Untuk build production:

```bash
npm run build
```

Frontend dan backend berada di repository Git yang terpisah. Pastikan file `.env` lokal tidak
di-commit; konfigurasi deployment production dikelola melalui environment variables hosting.

## Struktur

- `src/app`        routing dan konfigurasi aplikasi
- `src/layouts`    layout halaman
- `src/components` komponen UI
- `src/pages`      halaman aplikasi
- `src/services`   pemanggil API (Axios)
- `src/context`    state aplikasi
- `public/images`  aset gambar
