-- =============================================================================
-- HRIS KANTOR - SQL Schema untuk Supabase
-- Generated dari Prisma Schema
-- Jalankan di: Supabase Dashboard > SQL Editor
-- =============================================================================

-- =====================
-- ENUMS
-- =====================

CREATE TYPE "Role" AS ENUM ('ADMIN_HR', 'MANAGER', 'KARYAWAN');
CREATE TYPE "StatusKaryawan" AS ENUM ('PROBATION', 'PKWT', 'PKWTT', 'RESIGN');
CREATE TYPE "JenisKelamin" AS ENUM ('LAKI_LAKI', 'PEREMPUAN');
CREATE TYPE "Agama" AS ENUM ('ISLAM', 'KRISTEN_PROTESTAN', 'KRISTEN_KATOLIK', 'HINDU', 'BUDDHA', 'KONGHUCU');
CREATE TYPE "StatusPerkawinan" AS ENUM ('BELUM_KAWIN', 'KAWIN', 'CERAI_HIDUP', 'CERAI_MATI');
CREATE TYPE "StatusAbsensi" AS ENUM ('HADIR', 'TERLAMBAT', 'ALPA', 'CUTI', 'SAKIT', 'IZIN', 'LIBUR', 'LEMBUR');
CREATE TYPE "StatusCuti" AS ENUM ('PENDING', 'DISETUJUI_ATASAN', 'DISETUJUI_HR', 'DITOLAK', 'DIBATALKAN');
CREATE TYPE "StatusLembur" AS ENUM ('PENDING', 'DISETUJUI', 'DITOLAK');
CREATE TYPE "StatusPayroll" AS ENUM ('DRAFT', 'DIREVIEW', 'FINAL', 'DIBAYAR');
CREATE TYPE "TipeNotifikasi" AS ENUM ('PENGAJUAN_CUTI_BARU', 'CUTI_DISETUJUI_ATASAN', 'CUTI_DISETUJUI_HR', 'CUTI_DITOLAK', 'CUTI_DIBATALKAN', 'LEMBUR_BARU', 'LEMBUR_DISETUJUI', 'LEMBUR_DITOLAK', 'PAYROLL_FINAL');
CREATE TYPE "TipeAuditLog" AS ENUM ('DATA_KARYAWAN', 'GAJI_KARYAWAN', 'KOREKSI_ABSENSI', 'APPROVAL_CUTI', 'APPROVAL_LEMBUR', 'PAYROLL_DIBUKA', 'RESET_PASSWORD', 'LOGIN_GAGAL', 'AKUN_DIKUNCI', 'UPLOAD_DOKUMEN');
CREATE TYPE "TipeDokumen" AS ENUM ('KTP', 'NPWP', 'KONTRAK', 'IJAZAH', 'FOTO_PROFIL', 'SURAT_DOKTER', 'LAINNYA');
CREATE TYPE "ZonaWaktu" AS ENUM ('ASIA_JAKARTA', 'ASIA_MAKASSAR', 'ASIA_JAYAPURA');
CREATE TYPE "KelasRisikoBPJS" AS ENUM ('KELAS_1', 'KELAS_2', 'KELAS_3', 'KELAS_4', 'KELAS_5');
CREATE TYPE "TipeTransaksi" AS ENUM ('PEMASUKAN', 'PENGELUARAN');

-- =====================
-- MASTER DATA
-- =====================

CREATE TABLE "departemen" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "departemen_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "jabatan" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "deskripsi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "jabatan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "lokasi_kantor" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "radiusGeofence" INTEGER NOT NULL DEFAULT 100,
    "zonaWaktu" "ZonaWaktu" NOT NULL DEFAULT 'ASIA_JAKARTA',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lokasi_kantor_pkey" PRIMARY KEY ("id")
);

-- =====================
-- KARYAWAN & AKUN
-- =====================

CREATE TABLE "karyawan" (
    "id" TEXT NOT NULL,
    "nikKaryawan" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "nikKtp" TEXT NOT NULL,
    "npwp" TEXT,
    "tempatLahir" TEXT NOT NULL,
    "tanggalLahir" TIMESTAMP(3) NOT NULL,
    "jenisKelamin" "JenisKelamin" NOT NULL,
    "agama" "Agama" NOT NULL,
    "statusPerkawinan" "StatusPerkawinan" NOT NULL,
    "jumlahTanggungan" INTEGER NOT NULL DEFAULT 0,
    "alamat" TEXT NOT NULL,
    "nomorHp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "namaKontakDarurat" TEXT NOT NULL,
    "hubunganKontakDarurat" TEXT NOT NULL,
    "nomorHpKontakDarurat" TEXT NOT NULL,
    "namaBank" TEXT,
    "nomorRekening" TEXT,
    "namaPemilikRekening" TEXT,
    "nomorBpjsKesehatan" TEXT,
    "nomorBpjsTK" TEXT,
    "departemenId" TEXT,
    "jabatanId" TEXT,
    "lokasiKantorId" TEXT,
    "atasanId" TEXT,
    "tanggalMasuk" TIMESTAMP(3) NOT NULL,
    "statusKaryawan" "StatusKaryawan" NOT NULL DEFAULT 'PROBATION',
    "tanggalMulaiKontrak" TIMESTAMP(3),
    "tanggalBerakhirKontrak" TIMESTAMP(3),
    "tanggalResign" TIMESTAMP(3),
    "alasanResign" TEXT,
    "fotoProfilPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "karyawan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "akun_user" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'KARYAWAN',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "harusGantiPassword" BOOLEAN NOT NULL DEFAULT true,
    "jumlahPercobaanLogin" INTEGER NOT NULL DEFAULT 0,
    "dikunciSampai" TIMESTAMP(3),
    "resetPasswordToken" TEXT,
    "resetPasswordExpiry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "akun_user_pkey" PRIMARY KEY ("id")
);

-- =====================
-- RIWAYAT & DOKUMEN
-- =====================

CREATE TABLE "riwayat_pekerjaan" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "jabatanLama" TEXT,
    "departemenLama" TEXT,
    "statusLama" "StatusKaryawan",
    "gajiPokokLama" INTEGER,
    "jabatanBaru" TEXT,
    "departemenBaru" TEXT,
    "statusBaru" "StatusKaryawan",
    "gajiPokokBaru" INTEGER,
    "tanggalEfektif" TIMESTAMP(3) NOT NULL,
    "catatan" TEXT,
    "diubahOleh" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "riwayat_pekerjaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "dokumen" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "tipeDokumen" "TipeDokumen" NOT NULL,
    "namaFile" TEXT NOT NULL,
    "pathFile" TEXT NOT NULL,
    "ukuranBytes" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "catatan" TEXT,
    "diuploadOleh" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dokumen_pkey" PRIMARY KEY ("id")
);

-- =====================
-- ABSENSI & SHIFT
-- =====================

CREATE TABLE "master_shift" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jamMasuk" TEXT NOT NULL,
    "jamKeluar" TEXT NOT NULL,
    "toleransiTerlambat" INTEGER NOT NULL DEFAULT 15,
    "melewatiTengahMalam" BOOLEAN NOT NULL DEFAULT false,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "master_shift_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "jadwal_shift" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "shiftId" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "jadwal_shift_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "absensi" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "lokasiKantorId" TEXT,
    "tanggal" DATE NOT NULL,
    "waktuClockIn" TIMESTAMP(3),
    "latitudeClockIn" DOUBLE PRECISION,
    "longitudeClockIn" DOUBLE PRECISION,
    "jarakClockIn" DOUBLE PRECISION,
    "diLuarAreaClockIn" BOOLEAN NOT NULL DEFAULT false,
    "fotoClockIn" TEXT,
    "waktuClockOut" TIMESTAMP(3),
    "latitudeClockOut" DOUBLE PRECISION,
    "longitudeClockOut" DOUBLE PRECISION,
    "jarakClockOut" DOUBLE PRECISION,
    "diLuarAreaClockOut" BOOLEAN NOT NULL DEFAULT false,
    "fotoClockOut" TEXT,
    "totalJamKerja" DOUBLE PRECISION,
    "menitTerlambat" INTEGER,
    "menitPulangCepat" INTEGER,
    "menitLembur" INTEGER,
    "statusAbsensi" "StatusAbsensi" NOT NULL DEFAULT 'HADIR',
    "dikoreksiOleh" TEXT,
    "alasanKoreksi" TEXT,
    "waktuKoreksi" TIMESTAMP(3),
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "absensi_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hari_libur" (
    "id" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "nama" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "jenis" TEXT NOT NULL DEFAULT 'NASIONAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "hari_libur_pkey" PRIMARY KEY ("id")
);

-- =====================
-- LEMBUR
-- =====================

CREATE TABLE "pengajuan_lembur" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "penyetujuId" TEXT,
    "tanggal" DATE NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT NOT NULL,
    "totalMenit" INTEGER NOT NULL,
    "alasan" TEXT NOT NULL,
    "catatan" TEXT,
    "status" "StatusLembur" NOT NULL DEFAULT 'PENDING',
    "alasanTolak" TEXT,
    "waktuDisetujui" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "pengajuan_lembur_pkey" PRIMARY KEY ("id")
);

-- =====================
-- CUTI & IZIN
-- =====================

CREATE TABLE "jenis_cuti" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "potongKuota" BOOLEAN NOT NULL DEFAULT true,
    "wajibLampiran" BOOLEAN NOT NULL DEFAULT false,
    "kuotaPerTahun" INTEGER NOT NULL DEFAULT 12,
    "maksimalHari" INTEGER,
    "berlakuSetelahBulan" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "jenis_cuti_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "pengajuan_cuti" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "jenisCutiId" TEXT NOT NULL,
    "tanggalMulai" DATE NOT NULL,
    "tanggalSelesai" DATE NOT NULL,
    "jumlahHariKerja" INTEGER NOT NULL,
    "alasan" TEXT NOT NULL,
    "lampiranPath" TEXT,
    "lampiranNama" TEXT,
    "status" "StatusCuti" NOT NULL DEFAULT 'PENDING',
    "disetujuiAtasanOleh" TEXT,
    "waktuSetujuAtasan" TIMESTAMP(3),
    "disetujuiHrOleh" TEXT,
    "waktuSetujuHr" TIMESTAMP(3),
    "ditolakOleh" TEXT,
    "alasanTolak" TEXT,
    "waktuTolak" TIMESTAMP(3),
    "dibatalkanOleh" TEXT,
    "alasanBatal" TEXT,
    "waktuBatal" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "pengajuan_cuti_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "saldo_cuti" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "jenisCutiId" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "kuota" INTEGER NOT NULL DEFAULT 0,
    "terpakai" INTEGER NOT NULL DEFAULT 0,
    "pending" INTEGER NOT NULL DEFAULT 0,
    "carryOver" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "saldo_cuti_pkey" PRIMARY KEY ("id")
);

-- =====================
-- NOTIFIKASI
-- =====================

CREATE TABLE "notifikasi" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "tipe" "TipeNotifikasi" NOT NULL,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "refId" TEXT,
    "refTipe" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id")
);

-- =====================
-- PAYROLL
-- =====================

CREATE TABLE "komponen_gaji" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "gajiPokok" INTEGER NOT NULL,
    "tunjanganJabatan" INTEGER NOT NULL DEFAULT 0,
    "tunjanganTransportasi" INTEGER NOT NULL DEFAULT 0,
    "uangMakanHarian" INTEGER NOT NULL DEFAULT 0,
    "potonganLain" INTEGER NOT NULL DEFAULT 0,
    "catatan" TEXT,
    "kelasRisikoBpjs" "KelasRisikoBPJS" NOT NULL DEFAULT 'KELAS_1',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "komponen_gaji_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "periode_payroll" (
    "id" TEXT NOT NULL,
    "bulan" INTEGER NOT NULL,
    "tahun" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "status" "StatusPayroll" NOT NULL DEFAULT 'DRAFT',
    "alasanDibuka" TEXT,
    "dibukiOleh" TEXT,
    "waktuDibuka" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "periode_payroll_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payroll_karyawan" (
    "id" TEXT NOT NULL,
    "periodePayrollId" TEXT NOT NULL,
    "karyawanId" TEXT NOT NULL,
    "snapshotNama" TEXT NOT NULL,
    "snapshotNik" TEXT NOT NULL,
    "snapshotJabatan" TEXT,
    "snapshotDepartemen" TEXT,
    "snapshotStatusKawin" TEXT NOT NULL,
    "snapshotTanggungan" INTEGER NOT NULL,
    "snapshotNamaBank" TEXT,
    "snapshotNoRekening" TEXT,
    "snapshotNamaPemilik" TEXT,
    "snapshotNoBpjsKes" TEXT,
    "snapshotNoBpjsTK" TEXT,
    "gajiPokok" INTEGER NOT NULL,
    "tunjanganJabatan" INTEGER NOT NULL DEFAULT 0,
    "tunjanganTransportasi" INTEGER NOT NULL DEFAULT 0,
    "uangMakan" INTEGER NOT NULL DEFAULT 0,
    "totalLembur" INTEGER NOT NULL DEFAULT 0,
    "potonganKeterlambatan" INTEGER NOT NULL DEFAULT 0,
    "potonganAlpa" INTEGER NOT NULL DEFAULT 0,
    "potonganLain" INTEGER NOT NULL DEFAULT 0,
    "bpjsKesKaryawan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJhtKaryawan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJpKaryawan" INTEGER NOT NULL DEFAULT 0,
    "bpjsKesPerusahaan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJhtPerusahaan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJpPerusahaan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJkkPerusahaan" INTEGER NOT NULL DEFAULT 0,
    "bpjsJkmPerusahaan" INTEGER NOT NULL DEFAULT 0,
    "pphTerutang" INTEGER NOT NULL DEFAULT 0,
    "hariKerjaEfektif" INTEGER NOT NULL DEFAULT 0,
    "hariKerjaNormal" INTEGER NOT NULL DEFAULT 0,
    "isProporsional" BOOLEAN NOT NULL DEFAULT false,
    "totalPendapatan" INTEGER NOT NULL DEFAULT 0,
    "totalPotongan" INTEGER NOT NULL DEFAULT 0,
    "takHomePay" INTEGER NOT NULL DEFAULT 0,
    "detailLembur" TEXT,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "payroll_karyawan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tunjangan_tambahan" (
    "id" TEXT NOT NULL,
    "payrollKaryawanId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    CONSTRAINT "tunjangan_tambahan_pkey" PRIMARY KEY ("id")
);

-- =====================
-- PENGATURAN PAYROLL & PAJAK
-- =====================

CREATE TABLE "pengaturan_payroll" (
    "id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "pembaginGajiHarian" INTEGER NOT NULL DEFAULT 25,
    "bpjsKesPersenKaryawan" DOUBLE PRECISION NOT NULL DEFAULT 0.01,
    "bpjsKesPersenPerusahaan" DOUBLE PRECISION NOT NULL DEFAULT 0.04,
    "bpjsKesBatasUpah" INTEGER NOT NULL DEFAULT 12000000,
    "bpjsJhtPersenKaryawan" DOUBLE PRECISION NOT NULL DEFAULT 0.02,
    "bpjsJhtPersenPerusahaan" DOUBLE PRECISION NOT NULL DEFAULT 0.037,
    "bpjsJpPersenKaryawan" DOUBLE PRECISION NOT NULL DEFAULT 0.01,
    "bpjsJpPersenPerusahaan" DOUBLE PRECISION NOT NULL DEFAULT 0.02,
    "bpjsJpBatasUpah" INTEGER NOT NULL DEFAULT 10042300,
    "bpjsJkmPersenPerusahaan" DOUBLE PRECISION NOT NULL DEFAULT 0.003,
    "potonganKeterlambatanAktif" BOOLEAN NOT NULL DEFAULT false,
    "potonganPerMenitTerlambat" INTEGER NOT NULL DEFAULT 0,
    "multiplierLemburHariIstirahatJam1" DOUBLE PRECISION NOT NULL DEFAULT 2.0,
    "multiplierLemburHariIstirahatJamBerikut" DOUBLE PRECISION NOT NULL DEFAULT 3.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "pengaturan_payroll_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ptkp_table" (
    "id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "nilaiPtkp" INTEGER NOT NULL,
    CONSTRAINT "ptkp_table_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ter_table" (
    "id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "kategori" TEXT NOT NULL,
    "batasBawahPenghasilan" INTEGER NOT NULL,
    "batasAtasPenghasilan" INTEGER,
    "tarifPersen" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "ter_table_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tarif_progresif_table" (
    "id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "batasBawah" DOUBLE PRECISION NOT NULL,
    "batasAtas" DOUBLE PRECISION,
    "tarifPersen" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "tarif_progresif_table_pkey" PRIMARY KEY ("id")
);

-- =====================
-- AUDIT LOG
-- =====================

CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "karyawanId" TEXT,
    "tipeLog" "TipeAuditLog" NOT NULL,
    "targetId" TEXT,
    "targetTipe" TEXT,
    "aksi" TEXT NOT NULL,
    "nilaiLama" TEXT,
    "nilaiBaru" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- =====================
-- TRANSAKSI KAS
-- =====================

CREATE TABLE "transaksi_kas" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tipe" "TipeTransaksi" NOT NULL DEFAULT 'PEMASUKAN',
    "kategori" TEXT NOT NULL,
    "jumlah" DOUBLE PRECISION NOT NULL,
    "keterangan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "transaksi_kas_pkey" PRIMARY KEY ("id")
);

-- =============================================================================
-- UNIQUE INDEXES
-- =============================================================================

CREATE UNIQUE INDEX "karyawan_nikKaryawan_key" ON "karyawan"("nikKaryawan");
CREATE UNIQUE INDEX "karyawan_nikKtp_key" ON "karyawan"("nikKtp");
CREATE UNIQUE INDEX "karyawan_email_key" ON "karyawan"("email");
CREATE UNIQUE INDEX "akun_user_karyawanId_key" ON "akun_user"("karyawanId");
CREATE UNIQUE INDEX "akun_user_email_key" ON "akun_user"("email");
CREATE UNIQUE INDEX "departemen_nama_key" ON "departemen"("nama");
CREATE UNIQUE INDEX "departemen_kode_key" ON "departemen"("kode");
CREATE UNIQUE INDEX "jabatan_nama_key" ON "jabatan"("nama");
CREATE UNIQUE INDEX "jabatan_kode_key" ON "jabatan"("kode");
CREATE UNIQUE INDEX "master_shift_nama_key" ON "master_shift"("nama");
CREATE UNIQUE INDEX "jadwal_shift_karyawanId_tanggal_key" ON "jadwal_shift"("karyawanId", "tanggal");
CREATE UNIQUE INDEX "absensi_karyawanId_tanggal_key" ON "absensi"("karyawanId", "tanggal");
CREATE UNIQUE INDEX "hari_libur_tanggal_key" ON "hari_libur"("tanggal");
CREATE UNIQUE INDEX "jenis_cuti_nama_key" ON "jenis_cuti"("nama");
CREATE UNIQUE INDEX "jenis_cuti_kode_key" ON "jenis_cuti"("kode");
CREATE UNIQUE INDEX "saldo_cuti_karyawanId_jenisCutiId_tahun_key" ON "saldo_cuti"("karyawanId", "jenisCutiId", "tahun");
CREATE UNIQUE INDEX "komponen_gaji_karyawanId_key" ON "komponen_gaji"("karyawanId");
CREATE UNIQUE INDEX "periode_payroll_bulan_tahun_key" ON "periode_payroll"("bulan", "tahun");
CREATE UNIQUE INDEX "payroll_karyawan_periodePayrollId_karyawanId_key" ON "payroll_karyawan"("periodePayrollId", "karyawanId");
CREATE UNIQUE INDEX "pengaturan_payroll_tahun_key" ON "pengaturan_payroll"("tahun");
CREATE UNIQUE INDEX "ptkp_table_tahun_kode_key" ON "ptkp_table"("tahun", "kode");

-- =============================================================================
-- INDEXES
-- =============================================================================

CREATE INDEX "karyawan_departemenId_idx" ON "karyawan"("departemenId");
CREATE INDEX "karyawan_jabatanId_idx" ON "karyawan"("jabatanId");
CREATE INDEX "karyawan_atasanId_idx" ON "karyawan"("atasanId");
CREATE INDEX "karyawan_statusKaryawan_idx" ON "karyawan"("statusKaryawan");
CREATE INDEX "karyawan_lokasiKantorId_idx" ON "karyawan"("lokasiKantorId");
CREATE INDEX "akun_user_email_idx" ON "akun_user"("email");
CREATE INDEX "riwayat_pekerjaan_karyawanId_idx" ON "riwayat_pekerjaan"("karyawanId");
CREATE INDEX "dokumen_karyawanId_idx" ON "dokumen"("karyawanId");
CREATE INDEX "jadwal_shift_karyawanId_idx" ON "jadwal_shift"("karyawanId");
CREATE INDEX "jadwal_shift_tanggal_idx" ON "jadwal_shift"("tanggal");
CREATE INDEX "absensi_karyawanId_idx" ON "absensi"("karyawanId");
CREATE INDEX "absensi_tanggal_idx" ON "absensi"("tanggal");
CREATE INDEX "hari_libur_tahun_idx" ON "hari_libur"("tahun");
CREATE INDEX "pengajuan_lembur_karyawanId_idx" ON "pengajuan_lembur"("karyawanId");
CREATE INDEX "pengajuan_lembur_tanggal_idx" ON "pengajuan_lembur"("tanggal");
CREATE INDEX "pengajuan_cuti_karyawanId_idx" ON "pengajuan_cuti"("karyawanId");
CREATE INDEX "pengajuan_cuti_jenisCutiId_idx" ON "pengajuan_cuti"("jenisCutiId");
CREATE INDEX "pengajuan_cuti_status_idx" ON "pengajuan_cuti"("status");
CREATE INDEX "saldo_cuti_karyawanId_idx" ON "saldo_cuti"("karyawanId");
CREATE INDEX "notifikasi_karyawanId_dibaca_idx" ON "notifikasi"("karyawanId", "dibaca");
CREATE INDEX "payroll_karyawan_periodePayrollId_idx" ON "payroll_karyawan"("periodePayrollId");
CREATE INDEX "payroll_karyawan_karyawanId_idx" ON "payroll_karyawan"("karyawanId");
CREATE INDEX "ter_table_tahun_kategori_idx" ON "ter_table"("tahun", "kategori");
CREATE INDEX "tarif_progresif_table_tahun_idx" ON "tarif_progresif_table"("tahun");
CREATE INDEX "audit_log_karyawanId_idx" ON "audit_log"("karyawanId");
CREATE INDEX "audit_log_targetId_idx" ON "audit_log"("targetId");
CREATE INDEX "audit_log_tipeLog_idx" ON "audit_log"("tipeLog");
CREATE INDEX "audit_log_createdAt_idx" ON "audit_log"("createdAt");

-- =============================================================================
-- FOREIGN KEYS
-- =============================================================================

ALTER TABLE "karyawan" ADD CONSTRAINT "karyawan_departemenId_fkey" FOREIGN KEY ("departemenId") REFERENCES "departemen"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "karyawan" ADD CONSTRAINT "karyawan_jabatanId_fkey" FOREIGN KEY ("jabatanId") REFERENCES "jabatan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "karyawan" ADD CONSTRAINT "karyawan_lokasiKantorId_fkey" FOREIGN KEY ("lokasiKantorId") REFERENCES "lokasi_kantor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "karyawan" ADD CONSTRAINT "karyawan_atasanId_fkey" FOREIGN KEY ("atasanId") REFERENCES "karyawan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "akun_user" ADD CONSTRAINT "akun_user_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "riwayat_pekerjaan" ADD CONSTRAINT "riwayat_pekerjaan_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dokumen" ADD CONSTRAINT "dokumen_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "jadwal_shift" ADD CONSTRAINT "jadwal_shift_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "jadwal_shift" ADD CONSTRAINT "jadwal_shift_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES "master_shift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "absensi" ADD CONSTRAINT "absensi_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "absensi" ADD CONSTRAINT "absensi_lokasiKantorId_fkey" FOREIGN KEY ("lokasiKantorId") REFERENCES "lokasi_kantor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "pengajuan_lembur" ADD CONSTRAINT "pengajuan_lembur_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "pengajuan_lembur" ADD CONSTRAINT "pengajuan_lembur_penyetujuId_fkey" FOREIGN KEY ("penyetujuId") REFERENCES "karyawan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "pengajuan_cuti" ADD CONSTRAINT "pengajuan_cuti_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "pengajuan_cuti" ADD CONSTRAINT "pengajuan_cuti_jenisCutiId_fkey" FOREIGN KEY ("jenisCutiId") REFERENCES "jenis_cuti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "pengajuan_cuti" ADD CONSTRAINT "pengajuan_cuti_disetujuiAtasanOleh_fkey" FOREIGN KEY ("disetujuiAtasanOleh") REFERENCES "karyawan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "saldo_cuti" ADD CONSTRAINT "saldo_cuti_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "saldo_cuti" ADD CONSTRAINT "saldo_cuti_jenisCutiId_fkey" FOREIGN KEY ("jenisCutiId") REFERENCES "jenis_cuti"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "komponen_gaji" ADD CONSTRAINT "komponen_gaji_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "tunjangan_tambahan" ADD CONSTRAINT "tunjangan_tambahan_payrollKaryawanId_fkey" FOREIGN KEY ("payrollKaryawanId") REFERENCES "payroll_karyawan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payroll_karyawan" ADD CONSTRAINT "payroll_karyawan_periodePayrollId_fkey" FOREIGN KEY ("periodePayrollId") REFERENCES "periode_payroll"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payroll_karyawan" ADD CONSTRAINT "payroll_karyawan_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_karyawanId_fkey" FOREIGN KEY ("karyawanId") REFERENCES "karyawan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- =============================================================================
-- PRISMA MIGRATIONS TABLE (diperlukan agar Prisma tahu DB sudah di-setup)
-- =============================================================================

CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id" VARCHAR(36) NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "_prisma_migrations_pkey" PRIMARY KEY ("id")
);

