# Dokumentasi MID Andima

MID adalah bagian aplikasi Andima yang menyediakan dashboard ringkasan, Sales Performance dan Issue Board. Dokumen ini menjelaskan implementasi MID di workspace **Andima-MID / PISD-B**. Struktur serta fitur pada branch terpisah di repositori Andima-MID dapat berbeda.

## Fitur

- **Dashboard MID**: ringkasan karyawan, lowongan, KPI, pelanggan, tugas, profit, outstanding, dan issue.
- **Sales Performance**: tren penjualan dan profit berdasarkan periode, ringkasan serta daftar outstanding payments.
- **Issue Board**: ringkasan dan daftar issue, grafik, pencarian serta filter sumber, status, prioritas dan tanggal.
- **Bahasa**: pilihan bahasa Indonesia dan Inggris. Terjemahan teks dinamis dapat menggunakan Azure Translator.

Data dan menu yang dapat diakses bergantung pada akun, profil, dan kebijakan database. Tidak semua angka berasal dari tabel atau sistem yang sama.

## Kebutuhan

- Node.js **24.14.1** dan npm **11.11.0** digunakan saat pemeriksaan lokal; Vercel menggunakan Node.js 24.x.
- Git, akses proyek Supabase, dan akses Neon jika laporan Neon diaktifkan.
- `psql` hanya diperlukan untuk pemeriksaan atau SQL manual.

## Instalasi dan menjalankan

```bash
git clone https://github.com/MID-B/PISD-B.git
cd PISD-B
npm ci
```

`npm ci` menjalankan `prisma generate` melalui `postinstall`. Prisma Client dihasilkan di `lib/generated/prisma` dan tidak disimpan di Git. Buat `.env.local` di root project:

```dotenv
# Autentikasi dan data Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Aktifkan setelah URL dan data Neon pada lingkungan tersebut diverifikasi
NEON_DATABASE_URL=
NEXT_PUBLIC_NEON_MID_READS=0

# Opsional: terjemahan teks dinamis
AZURE_TRANSLATOR_KEY=
AZURE_TRANSLATOR_REGION=
```

Isi nilai dari pengelola lingkungan. Gunakan project development atau branch database terisolasi untuk pengujian. `SUPABASE_SERVICE_ROLE_KEY` dan `NEON_DATABASE_URL` hanya untuk server: jangan dibagikan, ditambahkan awalan `NEXT_PUBLIC_`, atau disimpan di Git.

```bash
npm run dev
```

Buka `http://localhost:3000`, login dengan akun MID yang berwenang, lalu masuk ke dashboard. Halaman terkait adalah `/dashboard`, `/dashboard/sales-performance`, dan `/dashboard/issue-board`. Restart server setelah mengubah environment.

## Build dan pengujian

```bash
npm run build
npm run start
npm run lint
node --test tests/unit/issue-board.test.mjs tests/unit/issue-language.test.mjs tests/unit/qa-issue-calendar.test.mjs tests/unit/sales-language.test.mjs tests/unit/sales-summary.test.mjs tests/unit/sales-trend.test.mjs
```

`npm run start` menjalankan hasil build production. Tes unit memakai mock dan tidak membuktikan data atau izin pada database nyata. Lint project masih memiliki temuan yang belum seluruhnya diperbaiki; jalankan kembali untuk mendapatkan status terbaru.

## Database dan API

| Komponen | Peran pada MID |
| --- | --- |
| Supabase Auth | Login, sesi, dan validasi identitas pengguna. |
| Supabase PostgreSQL / Data API | Profil dan sumber data laporan saat jalur Neon belum aktif, serta proses lain yang belum dialihkan. |
| Neon PostgreSQL | Sumber opsional untuk pembacaan laporan MID melalui endpoint server. |
| Prisma Client dan adapter Neon | Menjalankan query PostgreSQL dari server ketika jalur Neon dipakai. |
| Azure Translator | Layanan opsional untuk terjemahan teks dinamis. |

`NEXT_PUBLIC_NEON_MID_READS=1` mengarahkan pembacaan laporan MID yang mendukungnya ke Neon. Supabase Auth tetap memverifikasi sesi dan hak akses. Flag `NEXT_PUBLIC_` dimasukkan saat build, sehingga perubahan environment memerlukan build dan deployment baru. URL Neon saja tidak menjamin data sudah lengkap, sinkron, atau dapat diakses; verifikasi project, branch, isi data dan hasil laporan dengan akun yang berwenang.

Endpoint internal utama:

| Endpoint | Kegunaan |
| --- | --- |
| `/api/issue-board` | Membaca data Issue Board. |
| `/api/sales-trend-preview` | Membaca tren, ringkasan dashboard dan outstanding sesuai parameter laporan. |
| `/api/require-employee` | Membaca data kebutuhan karyawan; ketersediaannya tidak berarti setiap halaman memanggil endpoint ini. |
| `/api/activity` dan `/api/login-log/logout` | Mencatat aktivitas dan menangani riwayat logout. |
| `/api/translate` | Menerjemahkan teks dinamis melalui Azure ketika dikonfigurasi. |

## Migrasi dan kesesuaian data

Repository ini belum memiliki baseline Prisma Migrate lengkap atau folder `prisma/migrations`. `prisma generate` hanya menghasilkan client, bukan menjalankan migrasi. Jangan menganggap `prisma migrate deploy`, `db push`, atau kumpulan SQL di repo dapat merekonstruksi database production.

Query read-only `neon/reports/20261203_pemeriksaan_sebelum_pindah.sql` disiapkan untuk membandingkan data antara Supabase dan Neon jika skemanya sesuai. Pada pemeriksaan sebelumnya terdapat perbedaan jumlah issue; angka tersebut perlu diperiksa ulang pada project dan branch aktual sebelum migrasi dinyatakan selesai. Bila perubahan skema memang diperlukan, identifikasi target, siapkan backup dan rollback, uji pada branch terisolasi, dan gunakan koneksi Neon direct/unpooled untuk migrasi. Jangan jalankan skrip percobaan Neon Auth sebagai prasyarat laporan MID.

## Pencarian

Filter dan pencarian saat ini menggunakan logika aplikasi atau query database. **Elasticsearch belum terintegrasi**: belum ada cluster, indeks, konfigurasi, atau endpoint Elasticsearch untuk MID di repository ini.

## Versi dependency utama

Versi berikut berasal dari `package-lock.json` pada workspace ini; dependency lengkap tersedia di `package.json` dan lockfile.

| Software atau paket | Versi |
| --- | --- |
| Node.js / npm yang diuji lokal | 24.14.1 / 11.11.0 |
| Next.js / React / React DOM | 16.3.5 / 19.2.8 / 19.2.8 |
| Supabase SSR / supabase-js | 0.12.7 / 2.117.3 |
| Prisma / Prisma Client / adapter Neon | 7.8.0 |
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
lib/                              Autentikasi, koneksi database dan helper
prisma/                           Konfigurasi Prisma Client
neon/                             SQL dan pemeriksaan manual
tests/unit/                       Tes dengan mock
```
