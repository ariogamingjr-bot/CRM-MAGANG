-- Jalankan dari Supabase SQL Editor.
-- Skrip ini mereset password Admin HR menjadi Admin@123
-- dan menghapus status lockout setelah percobaan login gagal.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

UPDATE "akun_user"
SET
  "passwordHash" = crypt('Admin@123', gen_salt('bf', 12)),
  "aktif" = true,
  "jumlahPercobaanLogin" = 0,
  "dikunciSampai" = NULL,
  "harusGantiPassword" = false,
  "updatedAt" = NOW()
WHERE "email" = 'sari.dewi@company.co.id';

-- Verifikasi akun berhasil diperbarui.
SELECT
  "email",
  "aktif",
  "jumlahPercobaanLogin",
  "dikunciSampai",
  "harusGantiPassword",
  "role"
FROM "akun_user"
WHERE "email" = 'sari.dewi@company.co.id';
