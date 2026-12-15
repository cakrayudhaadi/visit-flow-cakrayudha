# Visit Flow

Prototype aplikasi web untuk mencatat dan memantau kunjungan tim lapangan ke berbagai entitas (instansi dan perusahaan). Aplikasi ini terinspirasi dari alur kerja aplikasi operasional kunjungan, tetapi seluruh nama, skenario, dan data bersifat **fiktif**.

- **Frontend:** React 18 + Vite (`frontend/`)
- **Backend:** Node.js + Express, ES Modules (`backend/`)
- **Penyimpanan:** memori proses backend (tanpa database)

## Fitur

- Login dengan autentikasi JWT; semua endpoint data dilindungi token.
- Daftar rencana kunjungan: entitas, segmen, wilayah, tanggal, Sales, dan status (`NOT_VISITED` / `VISITED`).
- Pencarian nama entitas dan filter segmen, status, serta rentang tanggal (bisa dipakai bersamaan).
- Pengurutan kolom pada tabel kunjungan dan tabel entitas.
- Tambah rencana kunjungan (pop-up) dan ubah status kunjungan.
- Tambah entitas baru dari tab "Entitas".
- Tampilan responsif (tabel menjadi kartu pada layar kecil), dengan indikator loading, pesan error, dan empty state.

## Teknologi dan alasan pemilihan

Prinsip utama: **sesedikit mungkin dependensi**. Backend hanya memakai 3 dependensi runtime (`express`, `jsonwebtoken`, `dotenv`) dan frontend hanya 2 (`react`, `react-dom`). Fitur yang sudah disediakan Node.js atau browser dipakai langsung, sehingga kode lebih mudah dipahami, diaudit, dan dijalankan ulang.

### Frontend

| Teknologi | Alasan dipilih |
|-----------|----------------|
| **React 18** | Diwajibkan oleh brief. Komponen dan hooks memudahkan memisahkan tampilan dari logika data (`useActivities`, `useEntities`, `useSort`). Versi 18 stabil dan didukung luas. |
| **Vite 5** | Dev server cepat dan konfigurasi minimal. Fitur proxy bawaannya meneruskan `/api` ke backend sehingga tidak perlu CORS. Create React App sudah tidak dikembangkan lagi. |
| **CSS biasa** (tanpa framework UI) | Aplikasi hanya punya dua tampilan, jadi CSS variable dan media query sudah cukup untuk tampilan responsif. Ukuran bundle kecil dan tidak ada dependensi tambahan. |
| **Fetch API bawaan browser** | Tidak perlu axios. Pemanggilan dibungkus satu fungsi `request()` yang mengurus header token, error seragam, dan logout otomatis saat token ditolak (401). |
| **State lokal + custom hooks** | Data tidak dibagikan ke banyak komponen yang jauh, jadi Redux atau Zustand akan berlebihan. |
| **Tanpa router** | Hanya ada dua tampilan (Kunjungan dan Entitas) yang dipilih lewat tab. `react-router` dapat ditambahkan bila halaman bertambah. |
| **`sessionStorage`** untuk token | Sesi hilang saat tab ditutup. Pertukarannya: rentan bila ada celah XSS. Cookie `httpOnly` lebih aman tetapi butuh penanganan CSRF, lihat bagian batasan. |

### Backend

| Teknologi | Alasan dipilih |
|-----------|----------------|
| **Node.js (ES Modules)** | Diwajibkan oleh brief. ES Modules adalah standar modern dan sama dengan yang dipakai frontend. |
| **Express 4** | Ringan, sangat umum, dan dokumentasinya lengkap. Routing dan middleware (autentikasi per route) mudah dipasang. Fastify atau NestJS dinilai berlebihan untuk tiga resource. Versi 4 dipilih karena stabil dan paling banyak dirujuk. |
| **`jsonwebtoken`** | JWT adalah standar untuk login berbasis token. Sifatnya stateless sehingga server tidak perlu menyimpan sesi, cocok dengan penyimpanan di memori. Token punya masa berlaku (8 jam). |
| **`crypto.scrypt`** (bawaan Node) | Hash password yang tahan serangan brute force (memory-hard), dengan salt acak dan `timingSafeEqual`. Tidak butuh dependensi native seperti `bcrypt` yang perlu kompilasi (node-gyp). |
| **`dotenv`** | Konfigurasi sensitif (`JWT_SECRET`, `PORT`) dibaca dari environment, tidak ditulis di kode sumber. |
| **Penyimpanan di memori** (array JavaScript) | Diizinkan oleh brief dan sesuai permintaan. Tanpa instalasi database sehingga mudah dijalankan siapa pun. Akses data dikumpulkan di lapisan service dan `data.js`, sehingga mudah diganti database nanti. |
| **Arsitektur routes, controller, service** | Memisahkan alamat endpoint, validasi input, dan logika bisnis. Setiap lapisan bisa diuji sendiri-sendiri. |

### Library pengujian

| Teknologi | Alasan dipilih |
|-----------|----------------|
| **`node:test`** (bawaan Node) | Test runner, mock, dan laporan coverage sudah tersedia tanpa dependensi, sehingga tidak perlu Jest atau Mocha. |
| **`fetch` bawaan Node** | Menguji API lewat HTTP sungguhan pada port acak, tanpa `supertest`. |

## Cara menjalankan

Prasyarat: **Node.js 18 atau lebih baru** dan npm.

Jalankan backend dan frontend di dua terminal yang berbeda.

### 1. Backend (http://localhost:3001)

```bash
cd backend
npm install
npm start
```

Untuk mode pengembangan dengan auto-restart saat file berubah, gunakan `npm run dev`.

Konfigurasi opsional melalui environment variable:

| Variabel | Default | Keterangan |
|----------|---------|-----------|
| `PORT` | `3001` | Port server backend |
| `JWT_SECRET` | kunci khusus pengembangan | Kunci penandatangan token. **Wajib diisi** bila `NODE_ENV=production`, jika tidak server gagal start |

Contoh mengisi variabel saat menjalankan:

```bash
# macOS / Linux
JWT_SECRET="isi-dengan-string-acak-yang-panjang" npm start

# Windows PowerShell
$env:JWT_SECRET="isi-dengan-string-acak-yang-panjang"; npm start
```

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173 di browser. Vite meneruskan semua permintaan `/api` ke `http://localhost:3001`, sehingga tidak perlu pengaturan CORS. Pastikan backend sudah berjalan lebih dulu.

Build frontend untuk produksi: `npm run build` (hasil di `frontend/dist`).

### Pengujian

```bash
cd backend
npm test                # jalankan semua pengujian
npm run test:coverage   # jalankan pengujian + laporan coverage
```

Memakai test runner bawaan Node.js (`node --test`), tanpa dependensi tambahan. Terdapat 111 pengujian dengan coverage **100%** (line, branch, dan function) pada seluruh kode backend. Opsi `--test-coverage-exclude` pada skrip `test:coverage` memerlukan Node 22.5 atau lebih baru; pada versi lebih lama hapus opsi tersebut (laporan akan ikut menghitung file test).

| File test | Cakupan |
|-----------|---------|
| `auth.test.js` | Login, `GET /auth/me`, middleware token (tanpa token, palsu, kedaluwarsa, user hilang) |
| `activity.test.js` | Filter gabungan, tanggal inklusif, pencarian, pengurutan, validasi, tambah rencana, duplikat, hak ubah status |
| `entity.test.js` | Daftar, fallback riwayat, tanpa duplikat, pengurutan, tambah entitas, validasi, duplikat |
| `controllers.test.js` | Controller dengan req/res palsu: body kosong dan error tak terduga (500) |
| `services.test.js` | Logika bisnis di lapisan service dan `AppError` yang dilempar |
| `data.test.js` | Data seed, `resetStore`, `key`/`entityPool`, pemilihan `JWT_SECRET` |
| `utils.test.js` | `parseSort`, `sortItems`, `AppError`, `fail`, `errorMiddleware` |
| `app.test.js` | Ping, 404 JSON, body JSON rusak, form-urlencoded, alur lengkap |
| `server.test.js`, `index.test.js` | Port, start server, kegagalan listen (port terpakai), entry point |

Setiap test mengembalikan data ke seed (`resetStore`) sebelum berjalan, sehingga urutan test tidak saling memengaruhi.

## Akun demo

| Username | Password | Peran | Hak akses |
|----------|----------|-------|-----------|
| `rina` | `rina123` | Sales | Mengubah status kunjungan miliknya sendiri |
| `budi` | `budi123` | Sales | Mengubah status kunjungan miliknya sendiri |
| `manager` | `manager123` | Manager | Mengubah status semua kunjungan |

Semua akun dapat melihat seluruh kunjungan dan menambah rencana kunjungan serta entitas baru.

## Struktur proyek

```
backend/
  index.js                    Entry point: memuat .env lalu menyalakan server
  src/
    data.js                   Data seed, store di memori, dan kunci JWT
    app.js                    Aplikasi Express (route dan error handler)
    server.js                 Fungsi startServer dan pembacaan PORT
    components/
      auth/                   login, me, middleware token
      entity/                 daftar dan tambah entitas
      activity/               daftar, tambah, dan ubah status kunjungan
    utils/                    enum, pengurutan, penanganan error
  test/                       pengujian unit dan API

frontend/src/
  api/                        klien HTTP, sesi, dan fungsi per resource
  components/                 common, layout, visits, entities
  constants/                  nilai tetap (segmen, jenis, kolom tabel)
  hooks/                      useActivities, useEntities, useSort, useDebounce
  pages/                      LoginPage, VisitsPage, EntitiesPage
  styles/                     index.css (token, komponen, responsif)
  utils/                      helper tanggal
```

Setiap modul backend dipisah menjadi tiga lapisan: **routes** (alamat endpoint dan middleware), **controller** (validasi input dan bentuk respons), dan **service** (logika bisnis dan akses data).

## Keputusan teknis

- **Autentikasi:** login dengan username dan password menghasilkan JWT yang berlaku 8 jam. Semua endpoint selain `POST /api/auth/login` memakai middleware yang mewajibkan header `Authorization: Bearer <token>`. Tanpa token yang valid server menjawab 401 dan frontend kembali ke halaman login, sehingga endpoint tidak bisa dipanggil langsung lewat URL.
- **Keamanan password:** password disimpan sebagai hash scrypt dengan salt acak dan dibandingkan memakai `timingSafeEqual`. Pesan gagal login sengaja sama untuk username salah maupun password salah.
- **Hak akses:** Sales hanya boleh mengubah status kunjungan miliknya; Manager boleh mengubah semua. Aturan ini dijaga di backend (403), bukan hanya dengan menonaktifkan tombol di UI.
- **Nama Sales:** diisi server dari akun yang sedang login saat rencana dibuat, bukan dari input pengguna, sehingga tidak bisa dipalsukan lewat body request.
- **Filter di backend:** segmen, status, rentang tanggal, dan pencarian diterapkan pada data di server, bukan hanya menyembunyikan baris di tampilan. Tanggal awal dan akhir bersifat inklusif, dan semua filter berlaku bersamaan (AND).
- **Konsistensi ringkasan:** jumlah total, dikunjungi, dan belum dikunjungi dihitung backend dari daftar hasil yang sama, sehingga selalu cocok dengan tabel.
- **Pengurutan di backend:** parameter `sortBy` dan `order` divalidasi terhadap daftar kolom yang diizinkan (selain itu 400). Pengurutan tidak membedakan huruf besar/kecil, dengan id sebagai pembeda agar urutan stabil.
- **Entitas dan fallback riwayat:** `GET /api/entities` memakai master data; bila tidak ada yang cocok, API memakai entitas dari riwayat kunjungan (`source: "history"`). Duplikat dibuang berdasarkan kombinasi nama dan jenis, dan UI selalu menampilkan jenis entitas sehingga nama serupa tetap dapat dibedakan (misalnya "Melati Mandiri" berjenis Perusahaan dan Yayasan).
- **Validasi dua lapis:** frontend memvalidasi lebih dulu agar pesan muncul cepat, lalu backend mengulang validasi dan mengirim pesan per field. Backend juga menolak segmen yang tidak sesuai dengan entitas dan rencana ganda (entitas, tanggal, dan Sales yang sama).
- **Proxy Vite:** frontend memanggil `/api` pada origin yang sama, lalu Vite meneruskannya ke backend, sehingga tidak perlu konfigurasi CORS.
- **Token di `sessionStorage`:** sesi hilang saat tab ditutup. Bila server menolak token (kedaluwarsa atau tidak valid), sesi dibersihkan dan pengguna dikembalikan ke halaman login.

## API

Semua endpoint selain login memerlukan header `Authorization: Bearer <token>`.

| Method | Endpoint | Keterangan |
|--------|----------|-----------|
| POST | `/api/auth/login` | Body `{username, password}`, respons `{token, user}` |
| GET | `/api/auth/me` | Informasi user yang sedang login |
| GET | `/api/activities` | Daftar kunjungan beserta `summary`. Query: `segment`, `status`, `from`, `to`, `search`, `sortBy`, `order` |
| POST | `/api/activities` | Body `{entityId, segment, visitDate}` |
| PATCH | `/api/activities/:id` | Body `{status: "VISITED" \| "NOT_VISITED"}` |
| GET | `/api/entities` | Pilihan entitas (master, fallback riwayat). Query: `segment`, `search`, `sortBy`, `order` |
| POST | `/api/entities` | Body `{name, type, segment, region}` |
| GET | `/sys/ping` | Pemeriksaan server hidup (tanpa autentikasi) |

Kolom `sortBy` untuk kunjungan: `entityName`, `segment`, `region`, `visitDate` (default), `salesName`, `status`.
Kolom `sortBy` untuk entitas: `name` (default), `type`, `segment`, `region`.
Nilai `order` adalah `asc` (default) atau `desc`. Format tanggal `from`, `to`, dan `visitDate` adalah `YYYY-MM-DD`.

Contoh:

```
GET /api/activities?segment=B2G&status=VISITED&from=2026-03-01&to=2026-03-31&search=Melati&sortBy=visitDate&order=desc
```

Respons kesalahan memakai bentuk seragam: `{ "error": { "message": "...", "fields": { "namaField": "pesan" } } }`.

## Data seed

Saat backend start, data fiktif dimuat otomatis: 9 entitas master (B2G dan B2B di Bandung, Jakarta, Cimahi, Surabaya, Garut), 12 rencana kunjungan pada Februari sampai Maret 2026, dan 3 akun demo. Dua kunjungan merujuk entitas yang hanya ada di riwayat (`hist-001` dan `hist-002`) untuk memperagakan fallback riwayat.

## Penggunaan AI

Proyek ini dibuat dengan bantuan AI: **Claude (Anthropic)** melalui chat claude.ai. Pembagian perannya:

- **AI** membuat rancangan dan kode awal frontend dan backend, lalu menambah fitur secara bertahap: pop-up tambah rencana, tab entitas, pengurutan, dan tampilan responsif. AI juga memperbaiki bug (daftar entitas yang terus memuat ulang, input yang tumpang tindih), menulis seluruh pengujian unit, dan menyusun README ini.
- **Developer** menyusun ulang backend menjadi arsitektur routes, controller, dan service per komponen, menambah penanganan konfigurasi (`JWT_SECRET`, `dotenv`) dan kelas `AppError`.

### Estimasi persentase

| Bagian | File | Baris kode | Kontribusi AI |
|--------|------|-----------:|--------------:|
| Frontend (React) | 31 | 743 | **100%** |
| Backend (aplikasi) | 17 | 401 | **sekitar 52%** (209 baris AI, 192 baris developer) |
| Pengujian unit | 11 | 654 | **100%** |
| **Seluruh kode** | **59** | **1.798** | **sekitar 89%** |
| Seluruh kode tanpa pengujian | 48 | 1.144 | sekitar 83% |

### Fungsi dan bagian berdasarkan asalnya

**Dibuat AI (logika inti backend)**

| File | Fungsi |
|------|--------|
| `data.js` | `hashPassword`, `createStore` beserta data seed, `key`, `entityPool` (gabungan master dan riwayat tanpa duplikat), `resetStore` |
| `auth.service.js` | `verifyPassword`, `login` (JWT 8 jam) |
| `auth.middleware.js` | Verifikasi token pada setiap endpoint terlindungi |
| `activity.controller.js` | `isDate`, validasi filter dan input, `getActivities`, `createActivities`, `updateActivities` |
| `activity.service.js` | Filter gabungan dengan tanggal inklusif, ringkasan, deteksi rencana ganda, nama Sales dari akun login, hak ubah status |
| `entity.controller.js`, `entity.service.js` | `getEntities` (fallback riwayat), `createEntities` (validasi, duplikat nama dan jenis) |
| `sorting.js` | `parseSort`, `sortItems` |
| `app.js`, `server.js`, `errorHandler.js` | Aplikasi Express, `startServer`, `getPort`, `fail`, `errorMiddleware` (pemisahan dari `index.js` dan perbaikan dilakukan AI setelah kode diunggah) |

**Dibuat atau diubah developer**

| Bagian | Keterangan |
|--------|------------|
| Struktur `routes`, `controller`, `service` | Pemecahan per komponen (`auth`, `entity`, `activity`) |
| `AppError` | Kelas error dengan kode status dan detail |
| `getJwtSecret` | Pembacaan `JWT_SECRET` dan larangan berjalan di produksi tanpa kunci |
| `enum.js` | Daftar nilai yang diizinkan |
| `GET /sys/ping` | Endpoint pemeriksaan server |
| Integrasi `dotenv` | Pemuatan file `.env` |

**Frontend: seluruhnya dibuat AI**

- Halaman: `LoginPage`, `VisitsPage`, `EntitiesPage`
- Komponen: `Modal`, `Field`, `Alert`, `SortHeader`, `SortControl`, `StatusBadge`, `EmptyState`, `Header`, `ActivityFilters`, `ActivityTable`, `ActivityForm`, `ActivitySummary`, `EntityForm`, `EntityTable`
- Hooks: `useActivities`, `useEntities`, `useSort`, `useDebounce`
- Lainnya: klien API (`request`, `session`), `formatDate`, dan seluruh CSS responsif

**Pengujian: seluruhnya dibuat AI**

48 pengujian pada 10 file (`auth`, `activity`, `entity`, `controllers`, `services`, `data`, `utils`, `app`, `server`, `index`).

### Verifikasi

Kode dari AI tidak diterima begitu saja: seluruh backend dijalankan dan diuji secara otomatis, dan pengujian itu sendiri menemukan beberapa bug yang kemudian diperbaiki (misalnya tanggal `2026-13-01` yang membuat request menggantung). Frontend baru diverifikasi sampai tahap build dan belum memiliki pengujian otomatis (lihat batasan).

## Batasan yang diketahui

- **Data hanya di memori.** Semua perubahan (kunjungan dan entitas baru) hilang saat backend dihentikan atau di-restart, dan data kembali ke seed. Cocok untuk prototype, bukan untuk produksi.
- **Kunci JWT bawaan hanya untuk pengembangan.** Bila `JWT_SECRET` tidak diisi, server memakai kunci tetap yang tertulis di kode sumber, sehingga siapa pun yang membaca kode dapat membuat token. Untuk lingkungan selain lokal, isi `JWT_SECRET` dengan string acak yang panjang.
- Belum ada refresh token, pembatasan percobaan login (rate limiting), atau HTTPS. Token disimpan di `sessionStorage`.
- Id baru dibuat dari jumlah data saat ini (`act-013`, `ent-010`, dan seterusnya). Cara ini aman selama belum ada fitur hapus.
- Tidak ada fitur ubah atau hapus rencana kunjungan dan entitas, manajemen user, maupun pagination (seluruh daftar dimuat sekaligus).
- Pengujian otomatis hanya mencakup backend; belum ada pengujian UI.
- Deployment publik tidak termasuk dalam lingkup prototype ini.
