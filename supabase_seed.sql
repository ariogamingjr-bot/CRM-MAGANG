-- =============================================================================
-- HRIS KANTOR - SEED DATA untuk Supabase
-- Jalankan SETELAH supabase_schema.sql berhasil dijalankan
-- Supabase Dashboard > SQL Editor > New Query > Paste & Run
-- =============================================================================

-- =====================
-- 1. DEPARTEMEN
-- =====================
INSERT INTO "departemen" ("id", "nama", "kode", "deskripsi", "createdAt", "updatedAt") VALUES
  ('dept-hr-001',  'Human Resources',       'HR',  'Departemen Sumber Daya Manusia', NOW(), NOW()),
  ('dept-it-001',  'Teknologi Informasi',   'IT',  'Departemen IT dan Sistem',       NOW(), NOW()),
  ('dept-ops-001', 'Operasional',           'OPS', 'Departemen Operasional',         NOW(), NOW())
ON CONFLICT ("kode") DO NOTHING;

-- =====================
-- 2. JABATAN
-- =====================
INSERT INTO "jabatan" ("id", "nama", "kode", "level", "createdAt", "updatedAt") VALUES
  ('jab-hr-mgr',    'HR Manager',               'HR-MGR',    3, NOW(), NOW()),
  ('jab-hr-stf',    'HR Staff',                 'HR-STF',    1, NOW(), NOW()),
  ('jab-it-mgr',    'IT Manager',               'IT-MGR',    3, NOW(), NOW()),
  ('jab-it-dev',    'Software Developer',       'IT-DEV',    1, NOW(), NOW()),
  ('jab-it-dev-sr', 'Senior Software Developer','IT-DEV-SR', 2, NOW(), NOW()),
  ('jab-ops-mgr',   'Operations Manager',       'OPS-MGR',   3, NOW(), NOW()),
  ('jab-ops-stf',   'Staf Operasional',         'OPS-STF',   1, NOW(), NOW()),
  ('jab-it-qa',     'QA Engineer',              'IT-QA',     1, NOW(), NOW())
ON CONFLICT ("kode") DO NOTHING;

-- =====================
-- 3. LOKASI KANTOR
-- =====================
INSERT INTO "lokasi_kantor" ("id", "nama", "alamat", "latitude", "longitude", "radiusGeofence", "zonaWaktu", "aktif", "createdAt", "updatedAt") VALUES
  ('lokasi-jakarta-pusat', 'Kantor Pusat Jakarta', 'Jl. Sudirman No. 1, Jakarta Pusat', -6.208763, 106.845599, 200, 'ASIA_JAKARTA', true, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

-- =====================
-- 4. MASTER SHIFT
-- =====================
INSERT INTO "master_shift" ("id", "nama", "jamMasuk", "jamKeluar", "toleransiTerlambat", "melewatiTengahMalam", "aktif", "createdAt", "updatedAt") VALUES
  ('shift-pagi',  'Shift Pagi',  '08:00', '17:00', 15, false, true, NOW(), NOW()),
  ('shift-malam', 'Shift Malam', '22:00', '06:00', 15, true,  true, NOW(), NOW())
ON CONFLICT ("nama") DO NOTHING;

-- =====================
-- 5. JENIS CUTI
-- =====================
INSERT INTO "jenis_cuti" ("id", "nama", "kode", "potongKuota", "wajibLampiran", "kuotaPerTahun", "maksimalHari", "berlakuSetelahBulan", "aktif", "createdAt", "updatedAt") VALUES
  ('ct-tahunan',    'Cuti Tahunan',    'CT', true,  false, 12,  12,   12, true, NOW(), NOW()),
  ('ct-sakit',      'Cuti Sakit',      'CS', false, false, 365, NULL,  0, true, NOW(), NOW()),
  ('ct-melahirkan', 'Cuti Melahirkan', 'CM', false, true,  90,  90,   0, true, NOW(), NOW())
ON CONFLICT ("kode") DO NOTHING;

-- =====================
-- 6. HARI LIBUR NASIONAL 2026
-- =====================
INSERT INTO "hari_libur" ("id", "tanggal", "nama", "tahun", "jenis", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, '2026-01-01', 'Tahun Baru 2026 Masehi',                   2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-02-17', 'Tahun Baru Imlek 2577',                    2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-03-20', 'Hari Raya Idul Fitri 1447 H (Hari 1)',     2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-03-21', 'Hari Raya Idul Fitri 1447 H (Hari 2)',     2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-05-01', 'Hari Buruh Internasional',                 2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-05-14', 'Kenaikan Isa Almasih',                     2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-05-27', 'Hari Raya Idul Adha 1447 H',               2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-06-01', 'Hari Lahir Pancasila',                     2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-08-17', 'Hari Kemerdekaan RI',                      2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-09-04', 'Maulid Nabi Muhammad SAW',                 2026, 'NASIONAL', NOW(), NOW()),
  (gen_random_uuid()::text, '2026-12-25', 'Hari Raya Natal',                          2026, 'NASIONAL', NOW(), NOW())
ON CONFLICT ("tanggal") DO NOTHING;

-- =====================
-- 7. PENGATURAN PAYROLL 2026
-- =====================
INSERT INTO "pengaturan_payroll" (
  "id", "tahun", "pembaginGajiHarian",
  "bpjsKesPersenKaryawan", "bpjsKesPersenPerusahaan", "bpjsKesBatasUpah",
  "bpjsJhtPersenKaryawan", "bpjsJhtPersenPerusahaan",
  "bpjsJpPersenKaryawan",  "bpjsJpPersenPerusahaan",  "bpjsJpBatasUpah",
  "bpjsJkmPersenPerusahaan",
  "potonganKeterlambatanAktif", "potonganPerMenitTerlambat",
  "multiplierLemburHariIstirahatJam1", "multiplierLemburHariIstirahatJamBerikut",
  "createdAt", "updatedAt"
) VALUES (
  'pp-2026', 2026, 25,
  0.01, 0.04, 12000000,
  0.02, 0.037,
  0.01, 0.02,  10042300,
  0.003,
  true, 2000,
  2.0, 3.0,
  NOW(), NOW()
) ON CONFLICT ("tahun") DO NOTHING;

-- =====================
-- 8. TABEL PTKP 2026 (PMK 168/2023)
-- =====================
INSERT INTO "ptkp_table" ("id", "tahun", "kode", "deskripsi", "nilaiPtkp") VALUES
  (gen_random_uuid()::text, 2026, 'TK0', 'Tidak Kawin, 0 Tanggungan', 54000000),
  (gen_random_uuid()::text, 2026, 'TK1', 'Tidak Kawin, 1 Tanggungan', 58500000),
  (gen_random_uuid()::text, 2026, 'TK2', 'Tidak Kawin, 2 Tanggungan', 63000000),
  (gen_random_uuid()::text, 2026, 'TK3', 'Tidak Kawin, 3 Tanggungan', 67500000),
  (gen_random_uuid()::text, 2026, 'K0',  'Kawin, 0 Tanggungan',       58500000),
  (gen_random_uuid()::text, 2026, 'K1',  'Kawin, 1 Tanggungan',       63000000),
  (gen_random_uuid()::text, 2026, 'K2',  'Kawin, 2 Tanggungan',       67500000),
  (gen_random_uuid()::text, 2026, 'K3',  'Kawin, 3 Tanggungan',       72000000)
ON CONFLICT ("tahun", "kode") DO NOTHING;

-- =====================
-- 9. TABEL TARIF PROGRESIF PASAL 17
-- =====================
DELETE FROM "tarif_progresif_table" WHERE "tahun" = 2026;
INSERT INTO "tarif_progresif_table" ("id", "tahun", "batasBawah", "batasAtas", "tarifPersen") VALUES
  (gen_random_uuid()::text, 2026, 0,          60000000,    0.05),
  (gen_random_uuid()::text, 2026, 60000001,   250000000,   0.15),
  (gen_random_uuid()::text, 2026, 250000001,  500000000,   0.25),
  (gen_random_uuid()::text, 2026, 500000001,  5000000000,  0.30),
  (gen_random_uuid()::text, 2026, 5000000001, NULL,        0.35);

-- =====================
-- 10. TABEL TER 2026 (PMK 168/2023)
-- =====================
DELETE FROM "ter_table" WHERE "tahun" = 2026;
INSERT INTO "ter_table" ("id", "tahun", "kategori", "batasBawahPenghasilan", "batasAtasPenghasilan", "tarifPersen") VALUES
  -- Kategori A (TK/0, TK/1, K/0)
  (gen_random_uuid()::text, 2026, 'A', 0,         5400000,  0.0),
  (gen_random_uuid()::text, 2026, 'A', 5400001,   5650000,  0.0025),
  (gen_random_uuid()::text, 2026, 'A', 5650001,   5950000,  0.005),
  (gen_random_uuid()::text, 2026, 'A', 5950001,   6300000,  0.0075),
  (gen_random_uuid()::text, 2026, 'A', 6300001,   6750000,  0.01),
  (gen_random_uuid()::text, 2026, 'A', 6750001,   7500000,  0.0125),
  (gen_random_uuid()::text, 2026, 'A', 7500001,   8550000,  0.015),
  (gen_random_uuid()::text, 2026, 'A', 8550001,   9650000,  0.0175),
  (gen_random_uuid()::text, 2026, 'A', 9650001,   10050000, 0.02),
  (gen_random_uuid()::text, 2026, 'A', 10050001,  10350000, 0.0225),
  (gen_random_uuid()::text, 2026, 'A', 10350001,  10700000, 0.025),
  (gen_random_uuid()::text, 2026, 'A', 10700001,  11050000, 0.03),
  (gen_random_uuid()::text, 2026, 'A', 11050001,  11600000, 0.035),
  (gen_random_uuid()::text, 2026, 'A', 11600001,  12500000, 0.04),
  (gen_random_uuid()::text, 2026, 'A', 12500001,  13750000, 0.05),
  (gen_random_uuid()::text, 2026, 'A', 13750001,  15100000, 0.06),
  (gen_random_uuid()::text, 2026, 'A', 15100001,  16950000, 0.07),
  (gen_random_uuid()::text, 2026, 'A', 16950001,  19750000, 0.08),
  (gen_random_uuid()::text, 2026, 'A', 19750001,  24150000, 0.09),
  (gen_random_uuid()::text, 2026, 'A', 24150001,  NULL,     0.15),
  -- Kategori B (TK/2, TK/3, K/1, K/2)
  (gen_random_uuid()::text, 2026, 'B', 0,         6200000,  0.0),
  (gen_random_uuid()::text, 2026, 'B', 6200001,   6500000,  0.0025),
  (gen_random_uuid()::text, 2026, 'B', 6500001,   6850000,  0.005),
  (gen_random_uuid()::text, 2026, 'B', 6850001,   7300000,  0.0075),
  (gen_random_uuid()::text, 2026, 'B', 7300001,   9200000,  0.015),
  (gen_random_uuid()::text, 2026, 'B', 9200001,   10750000, 0.02),
  (gen_random_uuid()::text, 2026, 'B', 10750001,  12500000, 0.03),
  (gen_random_uuid()::text, 2026, 'B', 12500001,  15000000, 0.05),
  (gen_random_uuid()::text, 2026, 'B', 15000001,  NULL,     0.12),
  -- Kategori C (K/3)
  (gen_random_uuid()::text, 2026, 'C', 0,         6600000,  0.0),
  (gen_random_uuid()::text, 2026, 'C', 6600001,   6950000,  0.005),
  (gen_random_uuid()::text, 2026, 'C', 6950001,   7800000,  0.015),
  (gen_random_uuid()::text, 2026, 'C', 7800001,   10950000, 0.04),
  (gen_random_uuid()::text, 2026, 'C', 10950001,  15550000, 0.09),
  (gen_random_uuid()::text, 2026, 'C', 15550001,  NULL,     0.15);

-- =====================
-- 11. KARYAWAN (1 Admin HR, 2 Manager, 12 Staf)
-- =====================

-- Admin HR
INSERT INTO "karyawan" (
  "id", "nikKaryawan", "namaLengkap", "nikKtp", "npwp",
  "tempatLahir", "tanggalLahir", "jenisKelamin", "agama", "statusPerkawinan",
  "jumlahTanggungan", "alamat", "nomorHp", "email",
  "namaKontakDarurat", "hubunganKontakDarurat", "nomorHpKontakDarurat",
  "namaBank", "nomorRekening", "namaPemilikRekening",
  "nomorBpjsKesehatan", "nomorBpjsTK",
  "departemenId", "jabatanId", "lokasiKantorId",
  "tanggalMasuk", "statusKaryawan", "createdAt", "updatedAt"
) VALUES
-- Admin HR
('kary-admin-hr-001', 'EMP-2022-0001', 'Sari Dewi Kusuma', '3174015501880001', '123456789012345',
 'Jakarta', '1988-01-15', 'PEREMPUAN', 'ISLAM', 'KAWIN',
 2, 'Jl. Kemanggisan No. 5, Jakarta Barat', '081234567890', 'sari.dewi@company.co.id',
 'Budi Kusuma', 'Suami', '081234567891',
 'BCA', '1234567890', 'Sari Dewi Kusuma',
 '0001234567890', '10001234567',
 'dept-hr-001', 'jab-hr-mgr', 'lokasi-jakarta-pusat',
 '2022-03-01', 'PKWTT', NOW(), NOW()),
-- Manager IT
('kary-mgr-it-001', 'EMP-2021-0002', 'Rizky Firmansyah', '3171021203890002', '234567890123456',
 'Bandung', '1989-03-12', 'LAKI_LAKI', 'ISLAM', 'KAWIN',
 1, 'Jl. Tebet Raya No. 12, Jakarta Selatan', '085234567890', 'rizky.firmansyah@company.co.id',
 'Nina Marlina', 'Istri', '085234567891',
 'Mandiri', '9876543210', 'Rizky Firmansyah',
 '0009876543210', '10009876543',
 'dept-it-001', 'jab-it-mgr', 'lokasi-jakarta-pusat',
 '2021-06-01', 'PKWTT', NOW(), NOW()),
-- Manager OPS
('kary-mgr-ops-001', 'EMP-2020-0003', 'Maya Sari Indah', '3175034507850003', '345678901234567',
 'Surabaya', '1985-07-05', 'PEREMPUAN', 'KRISTEN_PROTESTAN', 'KAWIN',
 3, 'Jl. Daan Mogot No. 88, Jakarta Barat', '087234567890', 'maya.sari@company.co.id',
 'Andi Sari', 'Suami', '087234567891',
 'BNI', '5555666677', 'Maya Sari Indah',
 '0005555666677', '10005555666',
 'dept-ops-001', 'jab-ops-mgr', 'lokasi-jakarta-pusat',
 '2020-01-15', 'PKWTT', NOW(), NOW()),
-- Karyawan IT 1
('kary-it-001', 'EMP-2023-0010', 'Budi Santoso', '3173041504950004', NULL,
 'Indonesia', '1995-04-15', 'LAKI_LAKI', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 10, Jakarta', '081299900010', 'budi.santoso@company.co.id',
 'Keluarga', 'Keluarga', '081288800010',
 'BCA', '1111222233', 'Budi Santoso',
 NULL, NULL,
 'dept-it-001', 'jab-it-dev', 'lokasi-jakarta-pusat',
 '2023-02-01', 'PKWT', NOW(), NOW()),
-- Karyawan IT 2 (Senior Dev)
('kary-it-002', 'EMP-2022-0008', 'Fitriani Handayani', '3578024509920005', NULL,
 'Indonesia', '1992-09-05', 'PEREMPUAN', 'ISLAM', 'KAWIN',
 1, 'Jl. Contoh Alamat No. 08, Jakarta', '081299900008', 'fitriani.h@company.co.id',
 'Keluarga', 'Keluarga', '081288800008',
 'Mandiri', '2222333344', 'Fitriani Handayani',
 NULL, NULL,
 'dept-it-001', 'jab-it-dev-sr', 'lokasi-jakarta-pusat',
 '2022-05-01', 'PKWTT', NOW(), NOW()),
-- Karyawan IT 3 (Probation)
('kary-it-003', 'EMP-2024-0015', 'Eko Prasetyo', '3302031101980006', NULL,
 'Indonesia', '1998-01-11', 'LAKI_LAKI', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 15, Jakarta', '081299900015', 'eko.prasetyo@company.co.id',
 'Keluarga', 'Keluarga', '081288800015',
 'BRI', '3333444455', 'Eko Prasetyo',
 NULL, NULL,
 'dept-it-001', 'jab-it-dev', 'lokasi-jakarta-pusat',
 '2024-08-01', 'PROBATION', NOW(), NOW()),
-- Karyawan IT QA
('kary-it-004', 'EMP-2023-0012', 'Dewi Rahayu', '3674024403940007', NULL,
 'Indonesia', '1994-03-04', 'PEREMPUAN', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 12, Jakarta', '081299900012', 'dewi.rahayu@company.co.id',
 'Keluarga', 'Keluarga', '081288800012',
 'BCA', '4444555566', 'Dewi Rahayu',
 NULL, NULL,
 'dept-it-001', 'jab-it-qa', 'lokasi-jakarta-pusat',
 '2023-07-01', 'PKWT', NOW(), NOW()),
-- Karyawan IT 5
('kary-it-005', 'EMP-2024-0019', 'Ayu Kartika', '3273014502970015', NULL,
 'Indonesia', '1997-02-15', 'PEREMPUAN', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 19, Jakarta', '081299900019', 'ayu.kartika@company.co.id',
 'Keluarga', 'Keluarga', '081288800019',
 'BCA', '4321123443', 'Ayu Kartika',
 NULL, NULL,
 'dept-it-001', 'jab-it-dev', 'lokasi-jakarta-pusat',
 '2024-03-01', 'PKWT', NOW(), NOW()),
-- Karyawan OPS 1
('kary-ops-001', 'EMP-2021-0007', 'Agus Riyanto', '3578013101870008', NULL,
 'Indonesia', '1987-01-31', 'LAKI_LAKI', 'ISLAM', 'KAWIN',
 2, 'Jl. Contoh Alamat No. 07, Jakarta', '081299900007', 'agus.riyanto@company.co.id',
 'Keluarga', 'Keluarga', '081288800007',
 'BNI', '5555666677', 'Agus Riyanto',
 NULL, NULL,
 'dept-ops-001', 'jab-ops-stf', 'lokasi-jakarta-pusat',
 '2021-03-15', 'PKWTT', NOW(), NOW()),
-- Karyawan OPS 2
('kary-ops-002', 'EMP-2022-0011', 'Lestari Wulandari', '3578046608940009', NULL,
 'Indonesia', '1994-08-26', 'PEREMPUAN', 'ISLAM', 'KAWIN',
 1, 'Jl. Contoh Alamat No. 11, Jakarta', '081299900011', 'lestari.wulandari@company.co.id',
 'Keluarga', 'Keluarga', '081288800011',
 'Mandiri', '6666777788', 'Lestari Wulandari',
 NULL, NULL,
 'dept-ops-001', 'jab-ops-stf', 'lokasi-jakarta-pusat',
 '2022-09-01', 'PKWT', NOW(), NOW()),
-- Karyawan OPS 3
('kary-ops-003', 'EMP-2023-0014', 'Hendra Gunawan', '3271060409920010', NULL,
 'Indonesia', '1992-09-04', 'LAKI_LAKI', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 14, Jakarta', '081299900014', 'hendra.gunawan@company.co.id',
 'Keluarga', 'Keluarga', '081288800014',
 'BCA', '7777888899', 'Hendra Gunawan',
 NULL, NULL,
 'dept-ops-001', 'jab-ops-stf', 'lokasi-jakarta-pusat',
 '2023-04-01', 'PKWT', NOW(), NOW()),
-- Karyawan OPS 4 (Probation)
('kary-ops-004', 'EMP-2024-0018', 'Sinta Maharani', '3578075003010011', NULL,
 'Indonesia', '2001-03-10', 'PEREMPUAN', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 18, Jakarta', '081299900018', 'sinta.maharani@company.co.id',
 'Keluarga', 'Keluarga', '081288800018',
 'BRI', '8888999900', 'Sinta Maharani',
 NULL, NULL,
 'dept-ops-001', 'jab-ops-stf', 'lokasi-jakarta-pusat',
 '2024-01-15', 'PROBATION', NOW(), NOW()),
-- Karyawan OPS 5
('kary-ops-005', 'EMP-2022-0006', 'Bambang Wijaya', '3172021008890014', NULL,
 'Indonesia', '1989-08-10', 'LAKI_LAKI', 'ISLAM', 'KAWIN',
 2, 'Jl. Contoh Alamat No. 06, Jakarta', '081299900006', 'bambang.wijaya@company.co.id',
 'Keluarga', 'Keluarga', '081288800006',
 'BCA', '1233211234', 'Bambang Wijaya',
 NULL, NULL,
 'dept-ops-001', 'jab-ops-stf', 'lokasi-jakarta-pusat',
 '2022-04-01', 'PKWTT', NOW(), NOW()),
-- Karyawan HR Staff 1
('kary-hr-001', 'EMP-2023-0009', 'Rina Puspita', '3174012802980012', NULL,
 'Indonesia', '1998-02-28', 'PEREMPUAN', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 09, Jakarta', '081299900009', 'rina.puspita@company.co.id',
 'Keluarga', 'Keluarga', '081288800009',
 'BCA', '9999000011', 'Rina Puspita',
 NULL, NULL,
 'dept-hr-001', 'jab-hr-stf', 'lokasi-jakarta-pusat',
 '2023-01-02', 'PKWT', NOW(), NOW()),
-- Karyawan HR Staff 2 (Probation)
('kary-hr-002', 'EMP-2025-0020', 'Doni Setiawan', '3303041505000013', NULL,
 'Indonesia', '2000-05-15', 'LAKI_LAKI', 'ISLAM', 'BELUM_KAWIN',
 0, 'Jl. Contoh Alamat No. 20, Jakarta', '081299900020', 'doni.setiawan@company.co.id',
 'Keluarga', 'Keluarga', '081288800020',
 'Mandiri', '0000111122', 'Doni Setiawan',
 NULL, NULL,
 'dept-hr-001', 'jab-hr-stf', 'lokasi-jakarta-pusat',
 '2025-10-01', 'PROBATION', NOW(), NOW())
ON CONFLICT ("email") DO NOTHING;

-- Update atasan (self-reference, harus setelah karyawan dibuat)
UPDATE "karyawan" SET "atasanId" = 'kary-mgr-it-001'  WHERE "id" IN ('kary-it-001','kary-it-002','kary-it-003','kary-it-004','kary-it-005');
UPDATE "karyawan" SET "atasanId" = 'kary-mgr-ops-001' WHERE "id" IN ('kary-ops-001','kary-ops-002','kary-ops-003','kary-ops-004','kary-ops-005');
UPDATE "karyawan" SET "atasanId" = 'kary-admin-hr-001' WHERE "id" IN ('kary-hr-001','kary-hr-002');

-- =====================
-- 12. AKUN USER
-- Password hash untuk "Admin@123", "Manager@123", "Karyawan@123"
-- Hash ini dibuat dengan bcrypt cost 10
-- =====================
INSERT INTO "akun_user" ("id", "karyawanId", "email", "passwordHash", "role", "aktif", "harusGantiPassword", "createdAt", "updatedAt") VALUES
  ('akun-admin-hr',    'kary-admin-hr-001', 'sari.dewi@company.co.id',           '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN_HR',  true, false, NOW(), NOW()),
  ('akun-mgr-it',      'kary-mgr-it-001',   'rizky.firmansyah@company.co.id',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MANAGER',   true, false, NOW(), NOW()),
  ('akun-mgr-ops',     'kary-mgr-ops-001',  'maya.sari@company.co.id',           '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MANAGER',   true, false, NOW(), NOW()),
  ('akun-kary-it-001', 'kary-it-001',       'budi.santoso@company.co.id',        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-it-002', 'kary-it-002',       'fitriani.h@company.co.id',          '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-it-003', 'kary-it-003',       'eko.prasetyo@company.co.id',        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-it-004', 'kary-it-004',       'dewi.rahayu@company.co.id',         '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-it-005', 'kary-it-005',       'ayu.kartika@company.co.id',         '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-op-001', 'kary-ops-001',      'agus.riyanto@company.co.id',        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-op-002', 'kary-ops-002',      'lestari.wulandari@company.co.id',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-op-003', 'kary-ops-003',      'hendra.gunawan@company.co.id',      '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-op-004', 'kary-ops-004',      'sinta.maharani@company.co.id',      '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-op-005', 'kary-ops-005',      'bambang.wijaya@company.co.id',      '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-hr-001', 'kary-hr-001',       'rina.puspita@company.co.id',        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW()),
  ('akun-kary-hr-002', 'kary-hr-002',       'doni.setiawan@company.co.id',       '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'KARYAWAN',  true, false, NOW(), NOW())
ON CONFLICT ("email") DO NOTHING;

-- =====================
-- 13. KOMPONEN GAJI
-- =====================
INSERT INTO "komponen_gaji" ("id", "karyawanId", "gajiPokok", "tunjanganJabatan", "tunjanganTransportasi", "uangMakanHarian", "kelasRisikoBpjs", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, 'kary-admin-hr-001', 15000000, 3000000, 1500000, 75000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-mgr-it-001',   18000000, 4000000, 2000000, 75000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-mgr-ops-001',  16000000, 3500000, 1800000, 75000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-it-001',         8000000, 1000000,  500000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-it-002',        12000000, 2000000, 1000000, 75000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-it-003',         6500000,  500000,  300000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-it-004',         9000000, 1500000,  800000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-it-005',         8500000, 1000000,  500000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-ops-001',        7000000,  800000,  600000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-ops-002',        6800000,  700000,  500000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-ops-003',        6500000,  600000,  400000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-ops-004',        5500000,  400000,  300000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-ops-005',        7200000,  800000,  600000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-hr-001',         7500000,  900000,  600000, 50000, 'KELAS_1', NOW(), NOW()),
  (gen_random_uuid()::text, 'kary-hr-002',         5000000,  400000,  300000, 50000, 'KELAS_1', NOW(), NOW())
ON CONFLICT ("karyawanId") DO NOTHING;

-- =====================
-- 14. SALDO CUTI 2026
-- =====================
INSERT INTO "saldo_cuti" ("id", "karyawanId", "jenisCutiId", "tahun", "kuota", "terpakai", "pending", "carryOver", "createdAt", "updatedAt")
SELECT
  gen_random_uuid()::text,
  k.id,
  'ct-tahunan',
  2026, 12, 2, 0, 0,
  NOW(), NOW()
FROM "karyawan" k
ON CONFLICT ("karyawanId", "jenisCutiId", "tahun") DO NOTHING;

INSERT INTO "saldo_cuti" ("id", "karyawanId", "jenisCutiId", "tahun", "kuota", "terpakai", "pending", "carryOver", "createdAt", "updatedAt")
SELECT
  gen_random_uuid()::text,
  k.id,
  'ct-sakit',
  2026, 365, 0, 0, 0,
  NOW(), NOW()
FROM "karyawan" k
ON CONFLICT ("karyawanId", "jenisCutiId", "tahun") DO NOTHING;

-- =====================
-- 15. PERIODE PAYROLL - September 2026 (FINAL)
-- =====================
INSERT INTO "periode_payroll" ("id", "bulan", "tahun", "nama", "status", "createdAt", "updatedAt") VALUES
  ('pp-sept-2026', 9, 2026, 'September 2026', 'FINAL', NOW(), NOW())
ON CONFLICT ("bulan", "tahun") DO NOTHING;

-- =====================
-- 16. PAYROLL KARYAWAN - September 2026
-- =====================
INSERT INTO "payroll_karyawan" (
  "id", "periodePayrollId", "karyawanId",
  "snapshotNama", "snapshotNik", "snapshotJabatan", "snapshotDepartemen",
  "snapshotStatusKawin", "snapshotTanggungan",
  "snapshotNamaBank", "snapshotNoRekening", "snapshotNamaPemilik",
  "gajiPokok", "tunjanganJabatan", "tunjanganTransportasi", "uangMakan",
  "bpjsKesKaryawan", "bpjsKesPerusahaan",
  "bpjsJhtKaryawan",  "bpjsJhtPerusahaan",
  "bpjsJpKaryawan",   "bpjsJpPerusahaan",
  "pphTerutang",
  "hariKerjaEfektif", "hariKerjaNormal",
  "totalPendapatan", "totalPotongan", "takHomePay",
  "createdAt", "updatedAt"
)
SELECT
  gen_random_uuid()::text,
  'pp-sept-2026',
  k.id,
  k."namaLengkap", k."nikKaryawan",
  j."nama", d."nama",
  k."statusPerkawinan"::text, k."jumlahTanggungan",
  k."namaBank", k."nomorRekening", k."namaPemilikRekening",
  g."gajiPokok", g."tunjanganJabatan", g."tunjanganTransportasi",
  g."uangMakanHarian" * 22 AS "uangMakan",
  -- BPJS Kes Karyawan 1%
  ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 12000000) * 0.01) AS "bpjsKesKaryawan",
  ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 12000000) * 0.04) AS "bpjsKesPerusahaan",
  ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi") * 0.02) AS "bpjsJhtKaryawan",
  ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi") * 0.037) AS "bpjsJhtPerusahaan",
  ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 10042300) * 0.01) AS "bpjsJpKaryawan",
  ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 10042300) * 0.02) AS "bpjsJpPerusahaan",
  -- PPh 21 estimasi 1.5%
  ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi" + g."uangMakanHarian" * 22) * 0.015) AS "pphTerutang",
  22, 22,
  -- Total Pendapatan
  (g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi" + g."uangMakanHarian" * 22) AS "totalPendapatan",
  -- Total Potongan
  (
    ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 12000000) * 0.01) +
    ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi") * 0.02) +
    ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 10042300) * 0.01) +
    ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi" + g."uangMakanHarian" * 22) * 0.015)
  ) AS "totalPotongan",
  -- Take Home Pay
  (
    (g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi" + g."uangMakanHarian" * 22) -
    (
      ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 12000000) * 0.01) +
      ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi") * 0.02) +
      ROUND(LEAST(g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi", 10042300) * 0.01) +
      ROUND((g."gajiPokok" + g."tunjanganJabatan" + g."tunjanganTransportasi" + g."uangMakanHarian" * 22) * 0.015)
    )
  ) AS "takHomePay",
  NOW(), NOW()
FROM "karyawan" k
JOIN "komponen_gaji" g ON g."karyawanId" = k.id
LEFT JOIN "jabatan" j ON j.id = k."jabatanId"
LEFT JOIN "departemen" d ON d.id = k."departemenId"
ON CONFLICT ("periodePayrollId", "karyawanId") DO NOTHING;

-- =====================
-- 17. AUDIT LOG AWAL
-- =====================
INSERT INTO "audit_log" ("id", "karyawanId", "tipeLog", "aksi", "ipAddress", "createdAt") VALUES
  (gen_random_uuid()::text, 'kary-admin-hr-001', 'DATA_KARYAWAN', 'Inisialisasi sistem HRIS dan master data awal', '127.0.0.1', NOW());

-- =============================================================================
-- SELESAI!
-- =============================================================================
-- Akun Demo:
-- ┌─────────────────────────────────────────┬──────────────┬────────────┐
-- │ Email                                   │ Password     │ Role       │
-- ├─────────────────────────────────────────┼──────────────┼────────────┤
-- │ sari.dewi@company.co.id                 │ password     │ ADMIN_HR   │
-- │ rizky.firmansyah@company.co.id          │ password     │ MANAGER    │
-- │ maya.sari@company.co.id                 │ password     │ MANAGER    │
-- │ budi.santoso@company.co.id              │ password     │ KARYAWAN   │
-- └─────────────────────────────────────────┴──────────────┴────────────┘
-- Hash di atas adalah bcrypt hash dari "password" (untuk testing cepat)
-- Jalankan npm run db:seed untuk hash yang benar (Admin@123, Manager@123, Karyawan@123)
-- =============================================================================

