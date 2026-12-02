import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("----------------------------------------");
  console.log("Sedang menguji koneksi ke database...");
  console.log("----------------------------------------");
  try {
    await prisma.$connect();
    console.log("✅ Berhasil terhubung ke database!");

    const userCount = await prisma.akunUser.count();
    const karyawanCount = await prisma.karyawan.count();

    console.log(`📊 Statistik saat ini:`);
    console.log(`   - Akun User: ${userCount}`);
    console.log(`   - Data Karyawan: ${karyawanCount}`);
    console.log("----------------------------------------");
  } catch (error) {
    console.error("❌ Gagal terhubung ke database!");
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

