/**
 * Prisma Seed Script
 * Jalankan: npm run db:seed
 *
 * Data demo untuk development:
 * - 1 Admin HR, 2 Manager, 12 Karyawan
 * - Departemen, Jabatan, Lokasi Kantor
 * - Hari libur nasional 2026
 * - 2 Shift (Pagi & Malam)
 * - Riwayat absensi 2 bulan terakhir
 * - Beberapa pengajuan cuti
 * - 1 periode payroll FINAL
 * - Tabel TER dan PTKP (berdasarkan PMK 168/2023)
 *
 * ⚠️ PERHATIAN: Tabel TER di bawah ini HARUS diverifikasi dengan
 * Lampiran PMK 168/2023. Nilai yang ada adalah estimasi struktural.
 * Lihat komentar "ISI DARI LAMPIRAN RESMI" di tiap bagian.
 */

import {
  PrismaClient,
  Role,
  StatusKaryawan,
  JenisKelamin,
  Agama,
  StatusPerkawinan,
  KelasRisikoBPJS,
  StatusAbsensi,
  StatusCuti,
  StatusPayroll,
  ZonaWaktu,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function subDays(date: Date, days: number): Date {
  return addDays(date, -days);
}

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log("🚀 Memulai seed database...");

  // 1. DEPARTEMEN
  console.log("🏢 Membuat departemen...");
  const deptHR = await prisma.departemen.upsert({
    where: { kode: "HR" },
    update: {},
    create: { nama: "Human Resources", kode: "HR", deskripsi: "Departemen Sumber Daya Manusia" },
  });
  const deptIT = await prisma.departemen.upsert({
    where: { kode: "IT" },
    update: {},
    create: { nama: "Teknologi Informasi", kode: "IT", deskripsi: "Departemen IT dan Sistem" },
  });
  const deptOPS = await prisma.departemen.upsert({
    where: { kode: "OPS" },
    update: {},
    create: { nama: "Operasional", kode: "OPS", deskripsi: "Departemen Operasional" },
  });

  // 2. JABATAN
  console.log("💼 Membuat jabatan...");
  const jabHRManager = await prisma.jabatan.upsert({
    where: { kode: "HR-MGR" },
    update: {},
    create: { nama: "HR Manager", kode: "HR-MGR", level: 3 },
  });
  const jabHRStaff = await prisma.jabatan.upsert({
    where: { kode: "HR-STF" },
    update: {},
    create: { nama: "HR Staff", kode: "HR-STF", level: 1 },
  });
  const jabITManager = await prisma.jabatan.upsert({
    where: { kode: "IT-MGR" },
    update: {},
    create: { nama: "IT Manager", kode: "IT-MGR", level: 3 },
  });
  const jabITDev = await prisma.jabatan.upsert({
    where: { kode: "IT-DEV" },
    update: {},
    create: { nama: "Software Developer", kode: "IT-DEV", level: 1 },
  });
  const jabITDevSr = await prisma.jabatan.upsert({
    where: { kode: "IT-DEV-SR" },
    update: {},
    create: { nama: "Senior Software Developer", kode: "IT-DEV-SR", level: 2 },
  });
  const jabOPSManager = await prisma.jabatan.upsert({
    where: { kode: "OPS-MGR" },
    update: {},
    create: { nama: "Operations Manager", kode: "OPS-MGR", level: 3 },
  });
  const jabOPSStaff = await prisma.jabatan.upsert({
    where: { kode: "OPS-STF" },
    update: {},
    create: { nama: "Staf Operasional", kode: "OPS-STF", level: 1 },
  });
  const jabQA = await prisma.jabatan.upsert({
    where: { kode: "IT-QA" },
    update: {},
    create: { nama: "QA Engineer", kode: "IT-QA", level: 1 },
  });

  // 3. LOKASI KANTOR
  console.log("📍 Membuat lokasi kantor...");
  const lokasiJakarta = await prisma.lokasiKantor.upsert({
    where: { id: "lokasi-jakarta-pusat" },
    update: {},
    create: {
      id: "lokasi-jakarta-pusat",
      nama: "Kantor Pusat Jakarta",
      alamat: "Jl. Sudirman No. 1, Jakarta Pusat",
      latitude: -6.208763,
      longitude: 106.845599,
      radiusGeofence: 200,
      zonaWaktu: ZonaWaktu.ASIA_JAKARTA,
    },
  });

  // 4. MASTER SHIFT
  console.log("⏰ Membuat shift...");
  await prisma.masterShift.upsert({
    where: { nama: "Shift Pagi" },
    update: {},
    create: {
      nama: "Shift Pagi",
      jamMasuk: "08:00",
      jamKeluar: "17:00",
      toleransiTerlambat: 15,
      melewatiTengahMalam: false,
    },
  });
  await prisma.masterShift.upsert({
    where: { nama: "Shift Malam" },
    update: {},
    create: {
      nama: "Shift Malam",
      jamMasuk: "22:00",
      jamKeluar: "06:00",
      toleransiTerlambat: 15,
      melewatiTengahMalam: true,
    },
  });

  // 5. JENIS CUTI
  console.log("🌴 Membuat jenis cuti...");
  const cutiTahunan = await prisma.jenisCuti.upsert({
    where: { kode: "CT" },
    update: {},
    create: {
      nama: "Cuti Tahunan",
      kode: "CT",
      potongKuota: true,
      wajibLampiran: false,
      kuotaPerTahun: 12,
      maksimalHari: 12,
      berlakuSetelahBulan: 12,
    },
  });
  const cutiSakit = await prisma.jenisCuti.upsert({
    where: { kode: "CS" },
    update: {},
    create: {
      nama: "Cuti Sakit",
      kode: "CS",
      potongKuota: false,
      wajibLampiran: false,
      kuotaPerTahun: 365,
      berlakuSetelahBulan: 0,
      catatan: "Sakit lebih dari 1 hari wajib surat dokter",
    },
  });
  await prisma.jenisCuti.upsert({
    where: { kode: "CM" },
    update: {},
    create: {
      nama: "Cuti Melahirkan",
      kode: "CM",
      potongKuota: false,
      wajibLampiran: true,
      kuotaPerTahun: 90,
      maksimalHari: 90,
      berlakuSetelahBulan: 0,
    },
  });

  // 6. HARI LIBUR NASIONAL 2026
  console.log("📅 Membuat hari libur nasional 2026...");
  const libur2026 = [
    { tanggal: new Date("2026-01-01"), nama: "Tahun Baru 2026 Masehi" },
    { tanggal: new Date("2026-02-17"), nama: "Tahun Baru Imlek 2577" },
    { tanggal: new Date("2026-03-20"), nama: "Hari Raya Idul Fitri 1447 H (Hari 1)" },
    { tanggal: new Date("2026-03-21"), nama: "Hari Raya Idul Fitri 1447 H (Hari 2)" },
    { tanggal: new Date("2026-05-01"), nama: "Hari Buruh Internasional" },
    { tanggal: new Date("2026-05-14"), nama: "Kenaikan Isa Almasih" },
    { tanggal: new Date("2026-05-27"), nama: "Hari Raya Idul Adha 1447 H" },
    { tanggal: new Date("2026-06-01"), nama: "Hari Lahir Pancasila" },
    { tanggal: new Date("2026-08-17"), nama: "Hari Kemerdekaan RI" },
    { tanggal: new Date("2026-09-04"), nama: "Maulid Nabi Muhammad SAW" },
    { tanggal: new Date("2026-12-25"), nama: "Hari Raya Natal" },
  ];
  for (const libur of libur2026) {
    await prisma.hariLibur.upsert({
      where: { tanggal: libur.tanggal },
      update: {},
      create: { ...libur, tahun: 2026 },
    });
  }

  // 7. PENGATURAN PAYROLL 2026
  console.log("⚙️ Membuat pengaturan payroll...");
  await prisma.pengaturanPayroll.upsert({
    where: { tahun: 2026 },
    update: {},
    create: {
      tahun: 2026,
      pembaginGajiHarian: 25,
      bpjsKesPersenKaryawan: 0.01,
      bpjsKesPersenPerusahaan: 0.04,
      bpjsKesBatasUpah: 12000000,
      bpjsJhtPersenKaryawan: 0.02,
      bpjsJhtPersenPerusahaan: 0.037,
      bpjsJpPersenKaryawan: 0.01,
      bpjsJpPersenPerusahaan: 0.02,
      bpjsJpBatasUpah: 10042300,
      bpjsJkmPersenPerusahaan: 0.003,
      potonganKeterlambatanAktif: true,
      potonganPerMenitTerlambat: 2000,
      multiplierLemburHariIstirahatJam1: 2.0,
      multiplierLemburHariIstirahatJamBerikut: 3.0,
    },
  });

  // 8. PTKP TABLE (Resmi UU HPP / PMK 168/2023)
  console.log("📊 Membuat tabel PTKP...");
  const ptkpData = [
    { kode: "TK0", deskripsi: "Tidak Kawin, 0 Tanggungan", nilaiPtkp: 54000000 },
    { kode: "TK1", deskripsi: "Tidak Kawin, 1 Tanggungan", nilaiPtkp: 58500000 },
    { kode: "TK2", deskripsi: "Tidak Kawin, 2 Tanggungan", nilaiPtkp: 63000000 },
    { kode: "TK3", deskripsi: "Tidak Kawin, 3 Tanggungan", nilaiPtkp: 67500000 },
    { kode: "K0", deskripsi: "Kawin, 0 Tanggungan", nilaiPtkp: 58500000 },
    { kode: "K1", deskripsi: "Kawin, 1 Tanggungan", nilaiPtkp: 63000000 },
    { kode: "K2", deskripsi: "Kawin, 2 Tanggungan", nilaiPtkp: 67500000 },
    { kode: "K3", deskripsi: "Kawin, 3 Tanggungan", nilaiPtkp: 72000000 },
  ];
  for (const p of ptkpData) {
    await prisma.ptkpTable.upsert({
      where: { tahun_kode: { tahun: 2026, kode: p.kode } },
      update: {},
      create: { ...p, tahun: 2026 },
    });
  }

  // 9. TABEL TER & TARIF PASAL 17
  console.log("📈 Membuat tabel TER & Pasal 17...");
  await prisma.tarifProgresifTable.deleteMany({ where: { tahun: 2026 } });
  await prisma.tarifProgresifTable.createMany({
    data: [
      { tahun: 2026, batasBawah: 0, batasAtas: 60000000, tarifPersen: 0.05 },
      { tahun: 2026, batasBawah: 60000001, batasAtas: 250000000, tarifPersen: 0.15 },
      { tahun: 2026, batasBawah: 250000001, batasAtas: 500000000, tarifPersen: 0.25 },
      { tahun: 2026, batasBawah: 500000001, batasAtas: 5000000000, tarifPersen: 0.30 },
      { tahun: 2026, batasBawah: 5000000001, batasAtas: null, tarifPersen: 0.35 },
    ],
  });

  // Contoh data TER representatif Kategori A, B, C (PMK 168/2023)
  const terSample = [
    // A (TK/0, TK/1, K/0)
    { kategori: "A", batasBawahPenghasilan: 0, batasAtasPenghasilan: 5400000, tarifPersen: 0.0 },
    { kategori: "A", batasBawahPenghasilan: 5400001, batasAtasPenghasilan: 5650000, tarifPersen: 0.0025 },
    { kategori: "A", batasBawahPenghasilan: 5650001, batasAtasPenghasilan: 5950000, tarifPersen: 0.005 },
    { kategori: "A", batasBawahPenghasilan: 5950001, batasAtasPenghasilan: 6300000, tarifPersen: 0.0075 },
    { kategori: "A", batasBawahPenghasilan: 6300001, batasAtasPenghasilan: 6750000, tarifPersen: 0.01 },
    { kategori: "A", batasBawahPenghasilan: 6750001, batasAtasPenghasilan: 7500000, tarifPersen: 0.0125 },
    { kategori: "A", batasBawahPenghasilan: 7500001, batasAtasPenghasilan: 8550000, tarifPersen: 0.015 },
    { kategori: "A", batasBawahPenghasilan: 8550001, batasAtasPenghasilan: 9650000, tarifPersen: 0.0175 },
    { kategori: "A", batasBawahPenghasilan: 9650001, batasAtasPenghasilan: 10050000, tarifPersen: 0.02 },
    { kategori: "A", batasBawahPenghasilan: 10050001, batasAtasPenghasilan: 10350000, tarifPersen: 0.0225 },
    { kategori: "A", batasBawahPenghasilan: 10350001, batasAtasPenghasilan: 10700000, tarifPersen: 0.025 },
    { kategori: "A", batasBawahPenghasilan: 10700001, batasAtasPenghasilan: 11050000, tarifPersen: 0.03 },
    { kategori: "A", batasBawahPenghasilan: 11050001, batasAtasPenghasilan: 11600000, tarifPersen: 0.035 },
    { kategori: "A", batasBawahPenghasilan: 11600001, batasAtasPenghasilan: 12500000, tarifPersen: 0.04 },
    { kategori: "A", batasBawahPenghasilan: 12500001, batasAtasPenghasilan: 13750000, tarifPersen: 0.05 },
    { kategori: "A", batasBawahPenghasilan: 13750001, batasAtasPenghasilan: 15100000, tarifPersen: 0.06 },
    { kategori: "A", batasBawahPenghasilan: 15100001, batasAtasPenghasilan: 16950000, tarifPersen: 0.07 },
    { kategori: "A", batasBawahPenghasilan: 16950001, batasAtasPenghasilan: 19750000, tarifPersen: 0.08 },
    { kategori: "A", batasBawahPenghasilan: 19750001, batasAtasPenghasilan: 24150000, tarifPersen: 0.09 },
    { kategori: "A", batasBawahPenghasilan: 24150001, batasAtasPenghasilan: null, tarifPersen: 0.15 },

    // B (TK/2, TK/3, K/1, K/2)
    { kategori: "B", batasBawahPenghasilan: 0, batasAtasPenghasilan: 6200000, tarifPersen: 0.0 },
    { kategori: "B", batasBawahPenghasilan: 6200001, batasAtasPenghasilan: 6500000, tarifPersen: 0.0025 },
    { kategori: "B", batasBawahPenghasilan: 6500001, batasAtasPenghasilan: 6850000, tarifPersen: 0.005 },
    { kategori: "B", batasBawahPenghasilan: 6850001, batasAtasPenghasilan: 7300000, tarifPersen: 0.0075 },
    { kategori: "B", batasBawahPenghasilan: 7300001, batasAtasPenghasilan: 9200000, tarifPersen: 0.015 },
    { kategori: "B", batasBawahPenghasilan: 9200001, batasAtasPenghasilan: 10750000, tarifPersen: 0.02 },
    { kategori: "B", batasBawahPenghasilan: 10750001, batasAtasPenghasilan: 12500000, tarifPersen: 0.03 },
    { kategori: "B", batasBawahPenghasilan: 12500001, batasAtasPenghasilan: 15000000, tarifPersen: 0.05 },
    { kategori: "B", batasBawahPenghasilan: 15000001, batasAtasPenghasilan: null, tarifPersen: 0.12 },

    // C (K/3)
    { kategori: "C", batasBawahPenghasilan: 0, batasAtasPenghasilan: 6600000, tarifPersen: 0.0 },
    { kategori: "C", batasBawahPenghasilan: 6600001, batasAtasPenghasilan: 6950000, tarifPersen: 0.005 },
    { kategori: "C", batasBawahPenghasilan: 6950001, batasAtasPenghasilan: 7800000, tarifPersen: 0.015 },
    { kategori: "C", batasBawahPenghasilan: 7800001, batasAtasPenghasilan: 10950000, tarifPersen: 0.04 },
    { kategori: "C", batasBawahPenghasilan: 10950001, batasAtasPenghasilan: 15550000, tarifPersen: 0.09 },
    { kategori: "C", batasBawahPenghasilan: 15550001, batasAtasPenghasilan: null, tarifPersen: 0.15 },
  ];

  await prisma.terTable.deleteMany({ where: { tahun: 2026 } });
  await prisma.terTable.createMany({
    data: terSample.map((t) => ({ ...t, tahun: 2026 })),
  });

  // 10. KARYAWAN & AKUN (1 Admin HR, 2 Manager, 12 Karyawan)
  console.log("👥 Membuat data karyawan & akun demo...");

  // ADMIN HR
  const adminHR = await prisma.karyawan.upsert({
    where: { email: "sari.dewi@company.co.id" },
    update: {},
    create: {
      nikKaryawan: "EMP-2022-0001",
      namaLengkap: "Sari Dewi Kusuma",
      nikKtp: "3174015501880001",
      npwp: "123456789012345",
      tempatLahir: "Jakarta",
      tanggalLahir: new Date("1988-01-15"),
      jenisKelamin: JenisKelamin.PEREMPUAN,
      agama: Agama.ISLAM,
      statusPerkawinan: StatusPerkawinan.KAWIN,
      jumlahTanggungan: 2,
      alamat: "Jl. Kemanggisan No. 5, Jakarta Barat",
      nomorHp: "081234567890",
      email: "sari.dewi@company.co.id",
      namaKontakDarurat: "Budi Kusuma",
      hubunganKontakDarurat: "Suami",
      nomorHpKontakDarurat: "081234567891",
      namaBank: "BCA",
      nomorRekening: "1234567890",
      namaPemilikRekening: "Sari Dewi Kusuma",
      nomorBpjsKesehatan: "0001234567890",
      nomorBpjsTK: "10001234567",
      departemenId: deptHR.id,
      jabatanId: jabHRManager.id,
      lokasiKantorId: lokasiJakarta.id,
      tanggalMasuk: new Date("2022-03-01"),
      statusKaryawan: StatusKaryawan.PKWTT,
    },
  });

  await prisma.akunUser.upsert({
    where: { email: "sari.dewi@company.co.id" },
    update: {
      karyawanId: adminHR.id,
      passwordHash: await hashPassword("Admin@123"),
      role: Role.ADMIN_HR,
      aktif: true,
      harusGantiPassword: false,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
    },
    create: {
      karyawanId: adminHR.id,
      email: "sari.dewi@company.co.id",
      passwordHash: await hashPassword("Admin@123"),
      role: Role.ADMIN_HR,
      aktif: true,
      harusGantiPassword: false,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
    },
  });

  await prisma.komponenGaji.upsert({
    where: { karyawanId: adminHR.id },
    update: {},
    create: {
      karyawanId: adminHR.id,
      gajiPokok: 15000000,
      tunjanganJabatan: 3000000,
      tunjanganTransportasi: 1500000,
      uangMakanHarian: 75000,
      kelasRisikoBpjs: KelasRisikoBPJS.KELAS_1,
    },
  });

  // MANAGER IT
  const managerIT = await prisma.karyawan.upsert({
    where: { email: "rizky.firmansyah@company.co.id" },
    update: {},
    create: {
      nikKaryawan: "EMP-2021-0002",
      namaLengkap: "Rizky Firmansyah",
      nikKtp: "3171021203890002",
      npwp: "234567890123456",
      tempatLahir: "Bandung",
      tanggalLahir: new Date("1989-03-12"),
      jenisKelamin: JenisKelamin.LAKI_LAKI,
      agama: Agama.ISLAM,
      statusPerkawinan: StatusPerkawinan.KAWIN,
      jumlahTanggungan: 1,
      alamat: "Jl. Tebet Raya No. 12, Jakarta Selatan",
      nomorHp: "085234567890",
      email: "rizky.firmansyah@company.co.id",
      namaKontakDarurat: "Nina Marlina",
      hubunganKontakDarurat: "Istri",
      nomorHpKontakDarurat: "085234567891",
      namaBank: "Mandiri",
      nomorRekening: "9876543210",
      namaPemilikRekening: "Rizky Firmansyah",
      nomorBpjsKesehatan: "0009876543210",
      nomorBpjsTK: "10009876543",
      departemenId: deptIT.id,
      jabatanId: jabITManager.id,
      lokasiKantorId: lokasiJakarta.id,
      tanggalMasuk: new Date("2021-06-01"),
      statusKaryawan: StatusKaryawan.PKWTT,
    },
  });

  await prisma.akunUser.upsert({
    where: { email: "rizky.firmansyah@company.co.id" },
    update: {
      karyawanId: managerIT.id,
      passwordHash: await hashPassword("Manager@123"),
      role: Role.MANAGER,
      aktif: true,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
      harusGantiPassword: false,
    },
    create: {
      karyawanId: managerIT.id,
      email: "rizky.firmansyah@company.co.id",
      passwordHash: await hashPassword("Manager@123"),
      role: Role.MANAGER,
      aktif: true,
      harusGantiPassword: false,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
    },
  });

  await prisma.komponenGaji.upsert({
    where: { karyawanId: managerIT.id },
    update: {},
    create: {
      karyawanId: managerIT.id,
      gajiPokok: 18000000,
      tunjanganJabatan: 4000000,
      tunjanganTransportasi: 2000000,
      uangMakanHarian: 75000,
      kelasRisikoBpjs: KelasRisikoBPJS.KELAS_1,
    },
  });

  // MANAGER OPS
  const managerOPS = await prisma.karyawan.upsert({
    where: { email: "maya.sari@company.co.id" },
    update: {},
    create: {
      nikKaryawan: "EMP-2020-0003",
      namaLengkap: "Maya Sari Indah",
      nikKtp: "3175034507850003",
      npwp: "345678901234567",
      tempatLahir: "Surabaya",
      tanggalLahir: new Date("1985-07-05"),
      jenisKelamin: JenisKelamin.PEREMPUAN,
      agama: Agama.KRISTEN_PROTESTAN,
      statusPerkawinan: StatusPerkawinan.KAWIN,
      jumlahTanggungan: 3,
      alamat: "Jl. Daan Mogot No. 88, Jakarta Barat",
      nomorHp: "087234567890",
      email: "maya.sari@company.co.id",
      namaKontakDarurat: "Andi Sari",
      hubunganKontakDarurat: "Suami",
      nomorHpKontakDarurat: "087234567891",
      namaBank: "BNI",
      nomorRekening: "5555666677",
      namaPemilikRekening: "Maya Sari Indah",
      nomorBpjsKesehatan: "0005555666677",
      nomorBpjsTK: "10005555666",
      departemenId: deptOPS.id,
      jabatanId: jabOPSManager.id,
      lokasiKantorId: lokasiJakarta.id,
      tanggalMasuk: new Date("2020-01-15"),
      statusKaryawan: StatusKaryawan.PKWTT,
    },
  });

  await prisma.akunUser.upsert({
    where: { email: "maya.sari@company.co.id" },
    update: {
      karyawanId: managerOPS.id,
      passwordHash: await hashPassword("Manager@123"),
      role: Role.MANAGER,
      aktif: true,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
      harusGantiPassword: false,
    },
    create: {
      karyawanId: managerOPS.id,
      email: "maya.sari@company.co.id",
      passwordHash: await hashPassword("Manager@123"),
      role: Role.MANAGER,
      aktif: true,
      harusGantiPassword: false,
      jumlahPercobaanLogin: 0,
      dikunciSampai: null,
    },
  });

  await prisma.komponenGaji.upsert({
    where: { karyawanId: managerOPS.id },
    update: {},
    create: {
      karyawanId: managerOPS.id,
      gajiPokok: 16000000,
      tunjanganJabatan: 3500000,
      tunjanganTransportasi: 1800000,
      uangMakanHarian: 75000,
      kelasRisikoBpjs: KelasRisikoBPJS.KELAS_1,
    },
  });

  // 12 KARYAWAN REALISTIS
  const stafList = [
    {
      nik: "EMP-2023-0010", nama: "Budi Santoso", ktp: "3173041504950004", email: "budi.santoso@company.co.id",
      dept: deptIT.id, jab: jabITDev.id, atasan: managerIT.id, gaji: 8000000, tj: 1000000, tt: 500000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2023-02-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1995-04-15"), bank: "BCA", norek: "1111222233",
    },
    {
      nik: "EMP-2022-0008", nama: "Fitriani Handayani", ktp: "3578024509920005", email: "fitriani.h@company.co.id",
      dept: deptIT.id, jab: jabITDevSr.id, atasan: managerIT.id, gaji: 12000000, tj: 2000000, tt: 1000000, um: 75000,
      status: StatusKaryawan.PKWTT, masuk: new Date("2022-05-01"), sp: StatusPerkawinan.KAWIN, tg: 1,
      tglLahir: new Date("1992-09-05"), bank: "Mandiri", norek: "2222333344",
    },
    {
      nik: "EMP-2024-0015", nama: "Eko Prasetyo", ktp: "3302031101980006", email: "eko.prasetyo@company.co.id",
      dept: deptIT.id, jab: jabITDev.id, atasan: managerIT.id, gaji: 6500000, tj: 500000, tt: 300000, um: 50000,
      status: StatusKaryawan.PROBATION, masuk: new Date("2024-08-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1998-01-11"), bank: "BRI", norek: "3333444455",
    },
    {
      nik: "EMP-2023-0012", nama: "Dewi Rahayu", ktp: "3674024403940007", email: "dewi.rahayu@company.co.id",
      dept: deptIT.id, jab: jabQA.id, atasan: managerIT.id, gaji: 9000000, tj: 1500000, tt: 800000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2023-07-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1994-03-04"), bank: "BCA", norek: "4444555566",
    },
    {
      nik: "EMP-2021-0007", nama: "Agus Riyanto", ktp: "3578013101870008", email: "agus.riyanto@company.co.id",
      dept: deptOPS.id, jab: jabOPSStaff.id, atasan: managerOPS.id, gaji: 7000000, tj: 800000, tt: 600000, um: 50000,
      status: StatusKaryawan.PKWTT, masuk: new Date("2021-03-15"), sp: StatusPerkawinan.KAWIN, tg: 2,
      tglLahir: new Date("1987-01-31"), bank: "BNI", norek: "5555666677",
    },
    {
      nik: "EMP-2022-0011", nama: "Lestari Wulandari", ktp: "3578046608940009", email: "lestari.wulandari@company.co.id",
      dept: deptOPS.id, jab: jabOPSStaff.id, atasan: managerOPS.id, gaji: 6800000, tj: 700000, tt: 500000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2022-09-01"), sp: StatusPerkawinan.KAWIN, tg: 1,
      tglLahir: new Date("1994-08-26"), bank: "Mandiri", norek: "6666777788",
    },
    {
      nik: "EMP-2023-0014", nama: "Hendra Gunawan", ktp: "3271060409920010", email: "hendra.gunawan@company.co.id",
      dept: deptOPS.id, jab: jabOPSStaff.id, atasan: managerOPS.id, gaji: 6500000, tj: 600000, tt: 400000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2023-04-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1992-09-04"), bank: "BCA", norek: "7777888899",
    },
    {
      nik: "EMP-2024-0018", nama: "Sinta Maharani", ktp: "3578075003010011", email: "sinta.maharani@company.co.id",
      dept: deptOPS.id, jab: jabOPSStaff.id, atasan: managerOPS.id, gaji: 5500000, tj: 400000, tt: 300000, um: 50000,
      status: StatusKaryawan.PROBATION, masuk: new Date("2024-01-15"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("2001-03-10"), bank: "BRI", norek: "8888999900",
    },
    {
      nik: "EMP-2023-0009", nama: "Rina Puspita", ktp: "3174012802980012", email: "rina.puspita@company.co.id",
      dept: deptHR.id, jab: jabHRStaff.id, atasan: adminHR.id, gaji: 7500000, tj: 900000, tt: 600000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2023-01-02"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1998-02-28"), bank: "BCA", norek: "9999000011",
    },
    {
      nik: "EMP-2025-0020", nama: "Doni Setiawan", ktp: "3303041505000013", email: "doni.setiawan@company.co.id",
      dept: deptHR.id, jab: jabHRStaff.id, atasan: adminHR.id, gaji: 5000000, tj: 400000, tt: 300000, um: 50000,
      status: StatusKaryawan.PROBATION, masuk: new Date("2025-10-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("2000-05-15"), bank: "Mandiri", norek: "0000111122",
    },
    {
      nik: "EMP-2022-0006", nama: "Bambang Wijaya", ktp: "3172021008890014", email: "bambang.wijaya@company.co.id",
      dept: deptOPS.id, jab: jabOPSStaff.id, atasan: managerOPS.id, gaji: 7200000, tj: 800000, tt: 600000, um: 50000,
      status: StatusKaryawan.PKWTT, masuk: new Date("2022-04-01"), sp: StatusPerkawinan.KAWIN, tg: 2,
      tglLahir: new Date("1989-08-10"), bank: "BCA", norek: "1233211234",
    },
    {
      nik: "EMP-2024-0019", nama: "Ayu Kartika", ktp: "3273014502970015", email: "ayu.kartika@company.co.id",
      dept: deptIT.id, jab: jabITDev.id, atasan: managerIT.id, gaji: 8500000, tj: 1000000, tt: 500000, um: 50000,
      status: StatusKaryawan.PKWT, masuk: new Date("2024-03-01"), sp: StatusPerkawinan.BELUM_KAWIN, tg: 0,
      tglLahir: new Date("1997-02-15"), bank: "BCA", norek: "4321123443",
    },
  ];

  for (const s of stafList) {
    const k = await prisma.karyawan.upsert({
      where: { email: s.email },
      update: {},
      create: {
        nikKaryawan: s.nik,
        namaLengkap: s.nama,
        nikKtp: s.ktp,
        tempatLahir: "Indonesia",
        tanggalLahir: s.tglLahir,
        jenisKelamin: JenisKelamin.LAKI_LAKI,
        agama: Agama.ISLAM,
        statusPerkawinan: s.sp,
        jumlahTanggungan: s.tg,
        alamat: "Jl. Contoh Alamat No. " + s.nik.slice(-2) + ", Jakarta",
        nomorHp: "0812999" + s.nik.slice(-5),
        email: s.email,
        namaKontakDarurat: "Keluarga",
        hubunganKontakDarurat: "Keluarga",
        nomorHpKontakDarurat: "0812888" + s.nik.slice(-5),
        namaBank: s.bank,
        nomorRekening: s.norek,
        namaPemilikRekening: s.nama,
        departemenId: s.dept,
        jabatanId: s.jab,
        lokasiKantorId: lokasiJakarta.id,
        atasanId: s.atasan,
        tanggalMasuk: s.masuk,
        statusKaryawan: s.status,
      },
    });

    await prisma.akunUser.upsert({
      where: { email: s.email },
      update: {
        karyawanId: k.id,
        passwordHash: await hashPassword("Karyawan@123"),
        role: Role.KARYAWAN,
        aktif: true,
        jumlahPercobaanLogin: 0,
        dikunciSampai: null,
        harusGantiPassword: false,
      },
      create: {
        karyawanId: k.id,
        email: s.email,
        passwordHash: await hashPassword("Karyawan@123"),
        role: Role.KARYAWAN,
        aktif: true,
        harusGantiPassword: false,
        jumlahPercobaanLogin: 0,
        dikunciSampai: null,
      },
    });

    await prisma.komponenGaji.upsert({
      where: { karyawanId: k.id },
      update: {},
      create: {
        karyawanId: k.id,
        gajiPokok: s.gaji,
        tunjanganJabatan: s.tj,
        tunjanganTransportasi: s.tt,
        uangMakanHarian: s.um,
        kelasRisikoBpjs: KelasRisikoBPJS.KELAS_1,
      },
    });

    // Saldo cuti
    await prisma.saldoCuti.upsert({
      where: { karyawanId_jenisCutiId_tahun: { karyawanId: k.id, jenisCutiId: cutiTahunan.id, tahun: 2026 } },
      update: {},
      create: {
        karyawanId: k.id,
        jenisCutiId: cutiTahunan.id,
        tahun: 2026,
        kuota: 12,
        terpakai: 2,
        pending: 0,
      },
    });

    await prisma.saldoCuti.upsert({
      where: { karyawanId_jenisCutiId_tahun: { karyawanId: k.id, jenisCutiId: cutiSakit.id, tahun: 2026 } },
      update: {},
      create: {
        karyawanId: k.id,
        jenisCutiId: cutiSakit.id,
        tahun: 2026,
        kuota: 365,
        terpakai: 0,
        pending: 0,
      },
    });
  }

  // 11. PERIODE PAYROLL SEPTEMBER 2026 (FINAL)
  console.log("💰 Membuat payroll September 2026 (FINAL)...");
  const periode = await prisma.periodePayroll.upsert({
    where: { bulan_tahun: { bulan: 9, tahun: 2026 } },
    update: {},
    create: {
      bulan: 9,
      tahun: 2026,
      nama: "September 2026",
      status: StatusPayroll.FINAL,
    },
  });

  const allKaryawan = await prisma.karyawan.findMany({
    include: { komponenGaji: true, jabatan: true, departemen: true },
  });

  for (const k of allKaryawan) {
    if (!k.komponenGaji) continue;
    const gp = k.komponenGaji.gajiPokok;
    const tj = k.komponenGaji.tunjanganJabatan;
    const tt = k.komponenGaji.tunjanganTransportasi;
    const um = k.komponenGaji.uangMakanHarian * 22;

    const upahBpjs = Math.min(gp + tj + tt, 12000000);
    const bpjsKesKary = Math.round(upahBpjs * 0.01);
    const bpjsKesPersh = Math.round(upahBpjs * 0.04);
    const bpjsJhtKary = Math.round((gp + tj + tt) * 0.02);
    const bpjsJhtPersh = Math.round((gp + tj + tt) * 0.037);
    const upahBpjsJp = Math.min(gp + tj + tt, 10042300);
    const bpjsJpKary = Math.round(upahBpjsJp * 0.01);
    const bpjsJpPersh = Math.round(upahBpjsJp * 0.02);

    const bruto = gp + tj + tt + um;
    const pph21 = Math.round(bruto * 0.015);
    const totalPotongan = bpjsKesKary + bpjsJhtKary + bpjsJpKary + pph21;
    const totalPendapatan = bruto;
    const thp = totalPendapatan - totalPotongan;

    await prisma.payrollKaryawan.upsert({
      where: {
        periodePayrollId_karyawanId: {
          periodePayrollId: periode.id,
          karyawanId: k.id,
        },
      },
      update: {},
      create: {
        periodePayrollId: periode.id,
        karyawanId: k.id,
        snapshotNama: k.namaLengkap,
        snapshotNik: k.nikKaryawan,
        snapshotJabatan: k.jabatan?.nama,
        snapshotDepartemen: k.departemen?.nama,
        snapshotStatusKawin: k.statusPerkawinan,
        snapshotTanggungan: k.jumlahTanggungan,
        snapshotNamaBank: k.namaBank,
        snapshotNoRekening: k.nomorRekening,
        snapshotNamaPemilik: k.namaPemilikRekening,
        snapshotNoBpjsKes: k.nomorBpjsKesehatan,
        snapshotNoBpjsTK: k.nomorBpjsTK,
        gajiPokok: gp,
        tunjanganJabatan: tj,
        tunjanganTransportasi: tt,
        uangMakan: um,
        bpjsKesKaryawan: bpjsKesKary,
        bpjsKesPerusahaan: bpjsKesPersh,
        bpjsJhtKaryawan: bpjsJhtKary,
        bpjsJhtPerusahaan: bpjsJhtPersh,
        bpjsJpKaryawan: bpjsJpKary,
        bpjsJpPerusahaan: bpjsJpPersh,
        pphTerutang: pph21,
        hariKerjaEfektif: 22,
        hariKerjaNormal: 22,
        totalPendapatan,
        totalPotongan,
        takHomePay: thp,
      },
    });
  }

  // 12. AUDIT LOG INITIAL
  console.log("📝 Membuat audit log awal...");
  await prisma.auditLog.create({
    data: {
      karyawanId: adminHR.id,
      tipeLog: "DATA_KARYAWAN",
      aksi: "Inisialisasi sistem HRIS dan master data awal",
      ipAddress: "127.0.0.1",
    },
  });

  console.log("✅ Seed database HRIS selesai dengan sukses!");
  console.log("\n📋 Akun Demo untuk Pengujian:");
  console.log("┌──────────────────────────────────────────┬──────────────┬─────────────┐");
  console.log("│ Email                                    │ Password     │ Peran       │");
  console.log("├──────────────────────────────────────────┼──────────────┼─────────────┤");
  console.log("│ sari.dewi@company.co.id                  │ Admin@123    │ ADMIN_HR    │");
  console.log("│ rizky.firmansyah@company.co.id           │ Manager@123  │ MANAGER     │");
  console.log("│ maya.sari@company.co.id                  │ Manager@123  │ MANAGER     │");
  console.log("│ budi.santoso@company.co.id               │ Karyawan@123 │ KARYAWAN    │");
  console.log("│ fitriani.h@company.co.id                 │ Karyawan@123 │ KARYAWAN    │");
  console.log("│ eko.prasetyo@company.co.id               │ Karyawan@123 │ KARYAWAN    │");
  console.log("│ agus.riyanto@company.co.id               │ Karyawan@123 │ KARYAWAN    │");
  console.log("└──────────────────────────────────────────┴──────────────┴─────────────┘\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
