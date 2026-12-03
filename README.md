# HRIS Kantor

Aplikasi Human Resource Information System berbasis web untuk mengelola data karyawan, absensi, cuti, lembur, payroll, dokumen, notifikasi, dan audit log.

## Teknologi

- Next.js 15 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Supabase / PostgreSQL local
- Docker Compose
- Vitest

## Fitur Utama

- Dashboard dan data karyawan
- Autentikasi berbasis peran: `ADMIN_HR`, `MANAGER`, dan `KARYAWAN`
- Absensi berbasis geofence dan jadwal shift
- Pengajuan serta persetujuan cuti dan lembur
- Pengelolaan komponen gaji dan payroll
- Dokumen karyawan
- Portal karyawan dan slip gaji
- Audit log dan notifikasi
- Data master departemen, jabatan, lokasi kantor, serta jenis cuti

## Persyaratan

Pastikan perangkat memiliki:

- Node.js 18 atau lebih baru
- npm
- Docker Desktop, bila menggunakan PostgreSQL melalui Docker
- PostgreSQL atau akun Supabase

## Instalasi

1. Masuk ke folder proyek:

```bash
cd crm-magang
```

2. Instal dependency:

```bash
npm install
```

3. Salin konfigurasi lingkungan:

```bash
cp .env.example .env
```

Pada Windows PowerShell, gunakan:

```powershell
Copy-Item .env.example .env
```

4. Isi `DATABASE_URL`, `DIRECT_URL`, dan `JWT_SECRET` pada file `.env`.

Untuk PostgreSQL Docker lokal, isi misalnya:

```env
DATABASE_URL="postgresql://hris_user:hris_password@localhost:5432/hris_db?schema=public"
DIRECT_URL="postgresql://hris_user:hris_password@localhost:5432/hris_db?schema=public"
JWT_SECRET="ganti-dengan-secret-panjang-minimal-32-karakter-acak"
JWT_EXPIRES_IN="8h"
COOKIE_NAME="hris_session"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
APP_NAME="HRIS Kantor"
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE_MB="5"
LOGIN_MAX_ATTEMPTS="5"
LOGIN_LOCKOUT_MINUTES="5"
NODE_ENV="development"
```

## Menjalankan Database

### Pilihan A: Docker

```bash
docker compose up -d postgres
```

Periksa status database:

```bash
docker compose ps
```

### Pilihan B: Supabase

1. Buat project PostgreSQL baru di Supabase.
2. Isi variabel database pada `.env` dari halaman koneksi Supabase.
3. Jalankan schema SQL dari `supabase_schema.sql` atau sinkronkan melalui Prisma.

## Migrasi dan Seed

Generate Prisma Client:

```bash
npm run db:generate
```

Sinkronkan skema database:

```bash
npm run db:push
```

Isi data awal aplikasi:

```bash
npm run db:seed
```

Alternatif reset database dan seed ulang:

```bash
npm run db:reset
```

> Perintah reset menghapus data database, jadi gunakan hanya pada lingkungan pengembangan atau data pengujian.

## Menjalankan Aplikasi

```bash
npm run dev
```

Buka:

- Aplikasi: http://localhost:3000
- Login: http://localhost:3000/login
- Prisma Studio: jalankan `npm run db:studio`

## Akun Demo

Akun berikut tersedia setelah menjalankan seed.

| Peran | Email | Password |
|---|---|---|
| Admin HR | `sari.dewi@company.co.id` | `Admin@123` |
| Manager IT | `rizky.firmansyah@company.co.id` | `Manager@123` |
| Manager Operasional | `maya.sari@company.co.id` | `Manager@123` |
| Karyawan | `budi.santoso@company.co.id` | `Karyawan@123` |
| Karyawan | `fitriani.h@company.co.id` | `Karyawan@123` |
| Karyawan | `eko.prasetyo@company.co.id` | `Karyawan@123` |
| Karyawan | `agus.riyanto@company.co.id` | `Karyawan@123` |

Akun demo hanya untuk pengembangan dan pengujian. Ganti atau hapus akun tersebut sebelum aplikasi dipakai produksi.

## Perintah Berguna

```bash
npm run dev          # Jalankan mode pengembangan
npm run build        # Build aplikasi produksi
npm run start        # Jalankan hasil build produksi
npm run typecheck    # Periksa tipe TypeScript
npm test             # Jalankan unit test Vitest
npm run lint         # Jalankan lint
npm run db:generate  # Generate Prisma Client
npm run db:push      # Sinkronkan skema ke database
npm run db:migrate   # Buat dan jalankan migrasi
npm run db:seed      # Isi database dengan data demo
npm run db:studio    # Buka Prisma Studio
npm run db:reset     # Reset database lalu seed ulang
```

## Struktur Proyek

```text
src/
├── app/           # Halaman, API route, dan layout Next.js
├── components/    # Komponen antarmuka dan layout
├── lib/           # Autentikasi, session, audit, perhitungan, dan Prisma
└── utils/         # Utilitas pendukung
prisma/
├── schema.prisma  # Skema database
└── seed.ts        # Data awal
supabase_schema.sql
supabase_seed.sql
```

## Catatan Keamanan

- Jangan commit atau bagikan file `.env`.
- Gunakan `JWT_SECRET` acak dengan panjang minimal 32 karakter.
- Jangan gunakan password demo pada lingkungan produksi.
- Gunakan HTTPS dan konfigurasi environment produksi yang aman.
- Upload berkas disarankan dibatasi, divalidasi, dan disimpan pada penyimpanan privat.

## Lisensi

Proyek ini dibuat untuk kebutuhan internal pengembangan dan magang.

