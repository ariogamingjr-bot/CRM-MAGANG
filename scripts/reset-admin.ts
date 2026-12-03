import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const accounts = [
    { email: "sari.dewi@company.co.id", password: "Admin@123", role: "ADMIN_HR" },
    { email: "rizky.firmansyah@company.co.id", password: "Manager@123", role: "MANAGER" },
    { email: "maya.sari@company.co.id", password: "Manager@123", role: "MANAGER" },
    { email: "budi.santoso@company.co.id", password: "Karyawan@123", role: "KARYAWAN" },
    { email: "fitriani.h@company.co.id", password: "Karyawan@123", role: "KARYAWAN" },
    { email: "eko.prasetyo@company.co.id", password: "Karyawan@123", role: "KARYAWAN" },
    { email: "agus.riyanto@company.co.id", password: "Karyawan@123", role: "KARYAWAN" },
  ];

  for (const item of accounts) {
    const account = await prisma.akunUser.findUnique({ where: { email: item.email } });
    if (!account) {
      console.warn(`Lewati ${item.email}: akun tidak ditemukan`);
      continue;
    }

    await prisma.akunUser.update({
      where: { email: item.email },
      data: {
        passwordHash: await bcrypt.hash(item.password, 12),
        role: item.role as "ADMIN_HR" | "MANAGER" | "KARYAWAN",
        aktif: true,
        jumlahPercobaanLogin: 0,
        dikunciSampai: null,
        harusGantiPassword: false,
      },
    });

    console.log(`${item.email} -> reset password dan dibuka lockout`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
