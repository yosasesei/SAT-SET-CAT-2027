# SAT-SET-CAT — Mobile, Web & GitHub Build Guide

Aplikasi Try Out SKD CPNS HOTS (2.040 soal JSON terverifikasi, Materi & Kisi-Kisi KepmenPAN-RB 321/2024, Mini Try Out, Simulasi CAT BKN 110 Soal, serta Tutor & Generator Soal Gemini AI) yang langsung bisa dipakai semua pengguna tanpa login, siap dijalankan sebagai **Android APK (Capacitor)**, **iOS App**, maupun **PWA Offline-First**.

## 1. Upload ke GitHub & Build APK Otomatis (GitHub Actions)

Repositori ini sudah dilengkapi workflow `.github/workflows/build-android.yml`.

1. Buat repositori baru di GitHub, lalu push seluruh kode:
   ```bash
   git init
   git add .
   git commit -m "Setup SAT-SET-CAT mobile, PWA, and Gemini AI Tutor"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sat-set-cat.git
   git push -u origin main
   ```
2. Buka tab **Actions** di repositori GitHub Anda.
3. Workflow **Build Android APK (SAT-SET-CAT)** akan berjalan otomatis untuk melakukan:
   - Typecheck & Unit Test (`npm run lint && npm test`)
   - Build web bundle & Service Worker (`npm run build`)
   - Generate & sinkronisasi project Android Capacitor (`npx cap add android && npx cap sync android`)
   - Compile file `.apk` (`./gradlew assembleDebug`)
4. Setelah selesai (centang hijau), buka hasil run tersebut lalu unduh **Artifact `SAT-SET-CAT-debug-apk`** untuk langsung diinstal di HP Android.

## 2. Build Manual Android / iOS di Komputer Lokal

Pastikan Anda sudah menginstal Node.js 24+ dan Android Studio (untuk Android) atau Xcode (untuk iOS di macOS).

```bash
# 1. Install dependencies
npm install

# 2. Build aplikasi web + PWA
npm run build

# 3. Tambahkan platform Android (cukup sekali)
npm run cap:add:android

# 4. Sinkronkan web bundle ke Android & buka Android Studio
npm run mobile:android
```

Untuk iOS (macOS + Xcode):
```bash
npm run cap:add:ios
npm run cap:sync
npm run cap:open:ios
```

## 3. Konfigurasi Server & Gemini API

Aplikasi menyediakan endpoint server-side Express (`server.ts`) untuk fitur **Tutor AI & Generator Soal Tambahan**:
- `POST /api/gemini/explain` — pembahasan mendalam & tanya jawab lanjutan soal CPNS
- `POST /api/gemini/generate` — pembuatan soal HOTS baru sesuai kategori dan permintaan user

Atur `GEMINI_API_KEY` di environment server (atau panel Secrets) sebelum menjalankan `npm run dev` / `npm start`.

## 4. Mode PWA (Install Langsung dari Browser HP)

- Aplikasi sudah dikonfigurasi dengan `vite-plugin-pwa`, ikon PNG (`192x192`, `512x512`, `maskable`, dan `apple-touch-icon` `180x180`), serta **offline precaching** untuk seluruh dataset `2.040` soal JSON (`soal_cpns_hots_2000.json`).
- Saat diakses lewat Chrome (Android) atau Safari (iOS), pengguna dapat langsung menekan tombol **Install App** / **Add to Home Screen**.
