-- Jalankan dari Supabase SQL Editor.
-- Skrip ini mereset password untuk semua akun demo yang tercantum di README.md

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Admin HR
UPDATE "akun_user"
SET "passwordHash" = crypt('Admin@123', gen_salt('bf', 12)),
    "aktif" = true,
    "jumlahPercobaanLogin" = 0,
    "dikunciSampai" = NULL,
    "harusGantiPassword" = false,
    "updatedAt" = NOW()
WHERE "email" = 'sari.dewi@company.co.id';

-- Manager
UPDATE "akun_user"
SET "passwordHash" = crypt('Manager@123', gen_salt('bf', 12)),
    "aktif" = true,
    "jumlahPercobaanLogin" = 0,
    "dikunciSampai" = NULL,
    "harusGantiPassword" = false,
    "updatedAt" = NOW()
WHERE "email" IN (
  'rizky.firmansyah@company.co.id',
  'maya.sari@company.co.id'
);

-- Karyawan
UPDATE "akun_user"
SET "passwordHash" = crypt('Karyawan@123', gen_salt('bf', 12)),
    "aktif" = true,
    "jumlahPercobaanLogin" = 0,
    "dikunciSampai" = NULL,
    "harusGantiPassword" = false,
    "updatedAt" = NOW()
WHERE "email" IN (
  'budi.santoso@company.co.id',
  'fitriani.h@company.co.id',
  'eko.prasetyo@company.co.id',
  'agus.riyanto@company.co.id'
);

SELECT "email", "role", "aktif", "jumlahPercobaanLogin", "dikunciSampai", "harusGantiPassword"
FROM "akun_user"
WHERE "email" IN (
  'sari.dewi@company.co.id',
  'rizky.firmansyah@company.co.id',
  'maya.sari@company.co.id',
  'budi.santoso@company.co.id',
  'fitriani.h@company.co.id',
  'eko.prasetyo@company.co.id',
  'agus.riyanto@company.co.id'
)
ORDER BY "email";
