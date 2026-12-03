import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_RECOVERY_EMAIL ?? "sari.dewi@company.co.id";
  const password = process.env.ADMIN_RECOVERY_PASSWORD ?? "Admin@123";

  const account = await prisma.akunUser.findUnique({
    where: { email },
  });

  if (!account) {
    throw new Error(`Akun ${email} tidak ditemukan`);
  }

  await prisma.akunUser.update({
    where: { email },
    data: {
      passwordHash: await bcrypt.hash(password, 12),
      aktif: true,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
      harusGantiPassword: false,
    },
  });

  console.log(`Akun ${email} berhasil direset dan dibuka lockout-nya.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
