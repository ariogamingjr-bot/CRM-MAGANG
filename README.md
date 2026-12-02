# HRIS Kantor - Sistem Informasi Manajemen Sumber Daya Manusia

Aplikasi HRIS (Human Resource Information System) modern siap pakai untuk perusahaan di Indonesia, dibangun dengan Next.js App Router, TypeScript strict, Prisma ORM, dan PostgreSQL. Seluruh antarmuka berbahasa Indonesia yang profesional, ramah pengguna, dan padat informasi.

---

## 🚀 Fitur Utama

1. **Autentikasi & RBAC (Role-Based Access Control)**
   - Peran: `ADMIN_HR`, `MANAGER`, `KARYAWAN`
   - Password di-hash aman dengan bcrypt
   - Sesi berbasis token JWT di httpOnly Cookie
   - Proteksi rate limiting pada login (maksimal 5 percobaan gagal)
   - Audit trail otomatis untuk setiap aktivitas sensitif

2. **Modul Karyawan**
   - Manajemen data karyawan lengkap (Data Pribadi, NIK KTP, NPWP, BPJS, Rekening Bank, Kontak Darurat)
   - Status kepegawaian: Probation, PKWT, PKWTT, Resign
   - Pengingat masa berlaku kontrak (peringatan dini kontrak berakhir)
   - Riwayat mutasi jabatan, departemen, dan gaji

3. **Modul Absensi & Shift**
   - Clock-in & Clock-out berbasis Geofencing GPS (Haversine formula) dan validasi radius kantor
   - Dukungan shift pagi & shift malam (melewati tengah malam)
   - Perhitungan otomatis keterlambatan, pulang cepat, dan lembur
   - Kalender hari libur nasional

4. **Modul Cuti & Persetujuan Berjenjang**
   - Pengajuan cuti (Tahunan, Sakit, Melahirkan)
   - Perhitungan otomatis hari kerja efektif (otomatis mengabaikan akhir pekan dan libur nasional)
   - Alur persetujuan: Karyawan -> Atasan (Manager) -> HR Admin
   - Manajemen saldo cuti real-time (kuota, terpakai, pending)

5. **Modul Payroll (Penggajian Indonesia Sesuai Regulasi)**
   - Komponen gaji: Gaji Pokok, Tunjangan Jabatan, Transportasi, Uang Makan harian
   - Alur periode bulanan: `DRAFT` ➔ `DIREVIEW` ➔ `FINAL` (snapshot terkunci) ➔ `DIBAYAR`
   - Lembur Kepmenakertrans No. 102/2004: 1.5x jam pertama, 2x jam berikutnya (upah per jam = 1/173 upah bulanan)
   - BPJS Kesehatan: 4% perusahaan, 1% karyawan (cap Rp 12.000.000)
   - BPJS Ketenagakerjaan: JHT (3.7% persh, 2% kary), JP (2% persh, 1% kary, cap regulasi), JKK (0.24%), JKM (0.30%)
   - PPh 21 Metode TER (PP 58/2023 & PMK 168/2023) untuk Jan-Nov, dan Tarif Progresif Pasal 17 UU HPP untuk Desember/Resign
   - Slip Gaji PDF terenkripsi password (password: Tanggal Lahir `DDMMYYYY`)
   - Ekspor rekap payroll ke Excel (.xlsx)

---

## 🔑 Akun Demo (Development)

| Peran | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **ADMIN_HR** | `sari.dewi@company.co.id` | `Admin@123` | Akses penuh seluruh modul & pengaturan |
| **MANAGER** | `rizky.firmansyah@company.co.id` | `Manager@123` | Manager IT (approval bawahan) |
| **MANAGER** | `maya.sari@company.co.id` | `Manager@123` | Manager Operasional (approval bawahan) |
| **KARYAWAN** | `budi.santoso@company.co.id` | `Karyawan@123` | Staff Developer (PKWT berakhir Nov 2026) |
| **KARYAWAN** | `fitriani.h@company.co.id` | `Karyawan@123` | Senior Dev (PKWTT) |
| **KARYAWAN** | `eko.prasetyo@company.co.id` | `Karyawan@123` | Dev (Probation) |
| **KARYAWAN** | `agus.riyanto@company.co.id` | `Karyawan@123` | Staff Operasional |

---

## 🛠️ Cara Instalasi & Menjalankan

### 1. Prasyarat
- Node.js versi 18+ atau 20+
- Database PostgreSQL (Lokal / Docker atau **Supabase**)

### 2. Menggunakan Database Supabase (Rekomendasi untuk Hosting/Production)
Aplikasi ini sudah dikonfigurasi siap pakai dengan Supabase Connection Pooling (Supavisor) dan Prisma:

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **Project Settings** (ikon gerigi) ➔ **Database** ➔ scroll ke **Connection string** (pilih tab **URI**).
3. Salin kedua connection string berikut ke file `.env`:
   - **Mode Transaction (Port 6543)** dengan tambahan `?pgbouncer=true` di akhir ➔ masukkan ke `DATABASE_URL`.
   - **Mode Session (Port 5432)** ➔ masukkan ke `DIRECT_URL`.
4. Ganti `[YOUR-PASSWORD]` dengan password database Anda.
5. Jalankan perintah untuk sinkronisasi schema dan mengisi data awal:
   ```bash
   npm run db:push
   npm run db:seed
   npm run db:test
   ```

### 3. Konfigurasi Environment (.env)
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Pastikan `JWT_SECRET` diisi dengan string acak yang aman.

### 4. Perintah Prisma & Database
```bash
npm run db:generate     # Menghasilkan Prisma Client
npm run db:push         # Mendorong schema ke Supabase / PostgreSQL
npm run db:seed         # Mengisi data dummy dan tabel regulasi (Admin, Karyawan, Pajak TER)
npm run db:test         # Menguji koneksi database
npm run db:studio       # Membuka GUI Prisma Studio di browser
```

### 5. Jalankan Unit Test (Vitest)
```bash
npm run test
```

### 6. Jalankan Server Development
```bash
npm run dev
```
Buka browser di `http://localhost:3000`.

---

## 🌐 Panduan Hosting & Deployment (Vercel / Railway / VPS)

Saat meng-hosting aplikasi (misal di Vercel atau Railway):
1. **Environment Variables**:
   Tambahkan variabel berikut pada dashboard hosting Anda:
   - `DATABASE_URL`: URI Supabase Connection Pooler (port 6543) dengan `?pgbouncer=true` (penting untuk serverless agar koneksi pool tidak overload).
   - `DIRECT_URL`: URI Supabase Direct Connection (port 5432) untuk eksekusi migrasi.
   - `JWT_SECRET`: Kunci rahasia minimal 32 karakter acak.
   - `NEXT_PUBLIC_APP_URL`: Domain hosting Anda (misal `https://hris.company.com`).
   - `NODE_ENV`: `production`
2. **Build Settings**:
   - `package.json` sudah memiliki hook `"postinstall": "prisma generate"`, sehingga Prisma Client akan ter-generate otomatis saat proses build hosting.
   - Sebelum deploy pertama kali, jalankan `npm run db:push` dan `npm run db:seed` dari lokal ke database Supabase Anda.

---

## ⚖️ Catatan Regulasi & Verifikasi
- **Tabel TER PPh 21**: Mengacu pada PMK No. 168 Tahun 2023 dan PP No. 58 Tahun 2023. Kategori A, B, dan C tersimpan di tabel database `ter_table`.
- **Batas Upah Jaminan Pensiun (JP)**: Default pada database dikonfigurasi Rp 10.042.300 (mengikuti penyesuaian BPJS Ketenagakerjaan terkini) dan dapat diubah secara dinamis melalui tabel `pengaturan_payroll`.
