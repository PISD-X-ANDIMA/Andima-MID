# Dokumentasi MID Andima

MID adalah bagian aplikasi Andima yang menyediakan dashboard ringkasan, Sales Performance dan Issue Board. Dokumen ini menjelaskan implementasi MID di repositori **PISD-X-ANDIMA/Andima-MID**.

## Fitur

- **Dashboard MID**: ringkasan karyawan, lowongan, KPI, pelanggan, tugas, profit, outstanding, dan issue.
- **Sales Performance**: tren penjualan dan profit berdasarkan periode, ringkasan serta daftar outstanding payments.
- **Issue Board**: ringkasan dan daftar issue, grafik, pencarian serta filter sumber, status, prioritas dan tanggal.
- **Bahasa**: pilihan bahasa Indonesia dan Inggris. Terjemahan teks dinamis dapat menggunakan Azure Translator.

Data dan menu yang dapat diakses bergantung pada akun, profil, dan kebijakan database. Tidak semua angka berasal dari tabel atau sistem yang sama.

## Update terbaru: database pindah ke Aiven

Database PostgreSQL MID sekarang memakai **Aiven PostgreSQL**, tidak lagi Neon. Login tetap lewat **Supabase Auth**.

- Koneksi dari server memakai Prisma dengan adapter `pg` (`@prisma/adapter-pg`) dan sertifikat CA Aiven (`POSTGRES_ADAPTER=pg` dan `POSTGRES_CA_CERT`).
- Nama variabelnya **masih `NEON_DATABASE_URL`** supaya kode lama tidak perlu diubah, tapi isinya URL Aiven. Jangan ganti nama variabelnya.
- Laporan MID (Dashboard, Sales Performance, Issue Board) dibaca dari Aiven ketika `NEXT_PUBLIC_NEON_MID_READS=1`.
- Login, logout, heartbeat sesi, dan aktivitas pengguna dicatat ke Aiven (`b3_log_login` dan `b1_activity`) ketika flag aktivitas dan login dinyalakan.
- Paket baru: `pg` dan `@prisma/adapter-pg`. Setelah `git pull`, jalankan `npm install` atau `npm ci`.
- `POSTGRES_ADAPTER=neon` masih bisa dipakai untuk kembali ke adapter Neon lama.

Perbaikan tampilan yang ikut di update ini:

- Angka di grafik **Issue Aging** tidak lagi hilang lalu muncul. Animasi batang dimatikan karena halaman menghitung ulang data setiap menit.
- Dropdown bulan di kalender filter tanggal memakai warna abu-abu aplikasi, tidak lagi biru bawaan browser.
- Kalender filter tanggal tidak menutup sendiri ketika jendela browser kehilangan fokus, misalnya saat dites dengan Katalon.
- Filter Issue Board dirapikan: dropdown Status dan Priority sedikit melebar dan jarak antar filter dibagi rata.
- Angka kartu ringkasan Sales Performance memakai font Poppins tebal, sama dengan Issue Board.

Catatan untuk Katalon: dropdown bulan sekarang **bukan `<select>`**, jadi tidak bisa memakai "Select Option". Pilih bulan dengan 2 klik:

```text
<id-kalender>-month        buka daftar bulan, contoh issue-start-date-month
<id-kalender>-month-12     pilih bulan (1 sampai 12)
<id-kalender>-day-2026-12-09   pilih tanggal
```

## Kebutuhan

- Node.js **24.14.1** dan npm **11.11.0** digunakan saat pemeriksaan lokal; Vercel menggunakan Node.js 24.x.
- Git, akses proyek Supabase, dan URL koneksi serta sertifikat CA Aiven PostgreSQL.
- `psql` hanya diperlukan untuk pemeriksaan atau SQL manual.

## Instalasi dan menjalankan

```bash
git clone https://github.com/PISD-X-ANDIMA/Andima-MID.git
cd Andima-MID
npm ci
```

`npm ci` menjalankan `prisma generate` melalui `postinstall`. Prisma Client dihasilkan di `lib/generated/prisma` dan tidak disimpan di Git. Buat `.env.local` di root project:

```dotenv
# Autentikasi dan data Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Database PostgreSQL MID (Aiven). Nama variabel masih NEON_, isinya URL Aiven.
NEON_DATABASE_URL=
POSTGRES_ADAPTER=pg
POSTGRES_CA_CERT=

# Flag fitur (1 = nyala, 0 = mati)
NEXT_PUBLIC_NEON_MID_READS=1
NEXT_PUBLIC_NEON_ACTIVITY_EVENTS=1
NEXT_PUBLIC_NEON_LOGIN_HISTORY=1
NEXT_PUBLIC_NEON_ACTIVITY_READS=1

# Opsional: terjemahan teks dinamis
AZURE_TRANSLATOR_KEY=
AZURE_TRANSLATOR_REGION=
```

Isi nilai dari pengelola lingkungan; contoh lengkapnya ada di `.env.example`. `POSTGRES_CA_CERT` diambil dari console Aiven dan ditulis dalam satu baris, dengan setiap baris baru diganti `
`. `SUPABASE_SERVICE_ROLE_KEY` dan `NEON_DATABASE_URL` hanya untuk server: jangan ditambahkan awalan `NEXT_PUBLIC_` atau disimpan di Git.

```bash
npm run dev
```

Buka `http://localhost:3000`, login dengan akun MID yang berwenang, lalu masuk ke dashboard. Halaman terkait adalah `/dashboard`, `/dashboard/sales-performance`, dan `/dashboard/issue-board`. Restart server setelah mengubah environment.

## Build dan pengujian

```bash
npm run build
npm run start
npm run lint
node --test tests/unit/*.test.mjs
```

`npm run start` menjalankan hasil build production. Tes unit memakai mock dan tidak membuktikan data atau izin pada database nyata. Lint project masih memiliki temuan yang belum seluruhnya diperbaiki; jalankan kembali untuk mendapatkan status terbaru.

## Database dan API

| Komponen | Peran pada MID |
| --- | --- |
| Supabase Auth | Login, sesi, dan validasi identitas pengguna. |
| Supabase PostgreSQL / Data API | Profil dan proses lain yang belum dialihkan, serta cadangan bila flag Aiven dimatikan. |
| Aiven PostgreSQL | Database utama MID: laporan dashboard, Sales Performance, Issue Board, log login, dan aktivitas. |
| Prisma Client dan adapter `pg` | Menjalankan query SQL ke Aiven dari server (`POSTGRES_ADAPTER=pg`). Adapter Neon masih tersedia dengan `POSTGRES_ADAPTER=neon`. |
| Azure Translator | Layanan opsional untuk terjemahan teks dinamis. |

| Flag | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_NEON_MID_READS` | Laporan MID dibaca dari Aiven. |
| `NEXT_PUBLIC_NEON_ACTIVITY_EVENTS` | Aktivitas pengguna dicatat ke Aiven. |
| `NEXT_PUBLIC_NEON_LOGIN_HISTORY` | Login, logout, dan heartbeat sesi dicatat ke Aiven. |
| `NEXT_PUBLIC_NEON_ACTIVITY_READS` | Riwayat aktivitas dan login dibaca dari Aiven saja. |

Supabase Auth tetap memverifikasi sesi dan hak akses. Flag `NEXT_PUBLIC_` dimasukkan saat build, sehingga perubahan environment memerlukan restart `npm run dev` atau build dan deployment baru. Kalau ada masalah dengan Aiven, ubah flag menjadi `0` lalu deploy ulang untuk kembali ke jalur lama.

Database Aiven dipakai bersama tim CRM, CCR, dan HRMS dengan batas sekitar 20 koneksi. Untuk pengguna sedikit masih aman; kalau muncul error koneksi penuh, gunakan connection pool Aiven.

Endpoint internal utama:

| Endpoint | Kegunaan |
| --- | --- |
| `/api/issue-board` | Membaca data Issue Board. |
| `/api/sales-trend-preview` | Membaca tren, ringkasan dashboard dan outstanding sesuai parameter laporan. |
| `/api/require-employee` | Membaca data kebutuhan karyawan; ketersediaannya tidak berarti setiap halaman memanggil endpoint ini. |
| `/api/activity` | Mencatat aktivitas pengguna. |
| `/api/login-log`, `/api/login-log/heartbeat`, `/api/login-log/logout` | Mencatat login, status sesi aktif, dan logout. |
| `/api/translate` | Menerjemahkan teks dinamis melalui Azure ketika dikonfigurasi. |

## Migrasi dan kesesuaian data

Repository ini belum memiliki baseline Prisma Migrate lengkap atau folder `prisma/migrations`. `prisma generate` hanya menghasilkan client, bukan menjalankan migrasi. Jangan menganggap `prisma migrate deploy`, `db push`, atau kumpulan SQL di repo dapat merekonstruksi database production.

Data Supabase sudah disinkronkan ke Aiven, termasuk log login dan aktivitas yang tertinggal. Data yang masih menunggu tim lain: data KPI dan tiket Issue Board dari HRMS yang masih masuk ke Supabase, serta data eskalasi CCR di Issue Board. Bila perubahan skema diperlukan, siapkan backup dan rollback terlebih dahulu, karena database Aiven dipakai bersama tim lain.

## Pencarian

Filter dan pencarian saat ini menggunakan logika aplikasi atau query database. **Elasticsearch belum terintegrasi**: belum ada cluster, indeks, konfigurasi, atau endpoint Elasticsearch untuk MID di repository ini.

## Versi dependency utama

Versi berikut berasal dari `package-lock.json` pada workspace ini; dependency lengkap tersedia di `package.json` dan lockfile.

| Software atau paket | Versi |
| --- | --- |
| Node.js / npm yang diuji lokal | 24.14.1 / 11.11.0 |
| Next.js / React / React DOM | 16.3.5 / 19.2.8 / 19.2.8 |
| Supabase SSR / supabase-js | 0.12.7 / 2.117.3 |
| Prisma / Prisma Client / adapter Neon / adapter pg | 7.8.0 |
| pg (driver PostgreSQL) | 8.23.1 |
| @neon/auth | 0.8.2, untuk jalur percobaan |
| TypeScript / ESLint | 5.9.3 / 9.39.5 |
| Tailwind CSS / Recharts / Lucide React | 4.3.3 / 3.10.1 / 1.48.0 |

## Struktur terkait MID

```text
app/dashboard/                    Dashboard MID dan komponen laporan
app/dashboard/sales-performance/  Halaman dan perhitungan sales
app/dashboard/issue-board/        Halaman, grafik, dan model issue
app/api/                          Endpoint laporan, aktivitas dan terjemahan
components/                       Komponen bersama, filter dan bahasa
lib/                              Autentikasi, koneksi database (lib/neon.ts) dan helper
prisma/                           Konfigurasi Prisma Client
tests/unit/                       Tes dengan mock
```
