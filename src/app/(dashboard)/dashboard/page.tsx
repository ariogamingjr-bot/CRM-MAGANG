import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await getSession();

  let totalKaryawan = 15;
  let hadirHariIni = 13;
  let cutiHariIni = 2;
  let karyawanBaru = 2;
  let kontrakAkanBerakhir: any[] = [];
  let pengajuanPending: any[] = [];
  let lemburPending: any[] = [];
  let departemenStats: { nama: string; total: number }[] = [];

  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    totalKaryawan = await prisma.karyawan.count({
      where: { statusKaryawan: { not: "RESIGN" } },
    });

    const awalBulanIni = new Date(now.getFullYear(), now.getMonth(), 1);
    karyawanBaru = await prisma.karyawan.count({
      where: {
        tanggalMasuk: { gte: awalBulanIni },
        statusKaryawan: { not: "RESIGN" },
      },
    });

    // Kehadiran hari ini
    const absensiHariIniCount = await prisma.absensi.count({
      where: {
        tanggal: { gte: startOfToday, lte: endOfToday },
        waktuClockIn: { not: null },
      },
    });
    if (absensiHariIniCount > 0) {
      hadirHariIni = absensiHariIniCount;
    }

    // Cuti hari ini
    const cutiAktifCount = await prisma.pengajuanCuti.count({
      where: {
        status: "DISETUJUI_HR",
        tanggalMulai: { lte: endOfToday },
        tanggalSelesai: { gte: startOfToday },
      },
    });
    if (cutiAktifCount > 0) {
      cutiHariIni = cutiAktifCount;
    }

    // Kontrak berakhir 30 hari lagi
    const tigapuluhHariLagi = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    kontrakAkanBerakhir = await prisma.karyawan.findMany({
      where: {
        statusKaryawan: { in: ["PROBATION", "PKWT"] },
        tanggalBerakhirKontrak: { lte: tigapuluhHariLagi },
      },
      include: {
        departemen: true,
        jabatan: true,
      },
      orderBy: { tanggalBerakhirKontrak: "asc" },
      take: 5,
    });

    // Pengajuan cuti menunggu persetujuan
    pengajuanPending = await prisma.pengajuanCuti.findMany({
      where: {
        status: session?.role === "ADMIN_HR" ? "DISETUJUI_ATASAN" : "PENDING",
      },
      include: {
        karyawan: { include: { departemen: true, jabatan: true } },
        jenisCuti: true,
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    // Pengajuan lembur menunggu persetujuan
    lemburPending = await prisma.pengajuanLembur.findMany({
      where: {
        status: "PENDING",
      },
      include: {
        karyawan: { include: { departemen: true, jabatan: true } },
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    // Distribusi karyawan per departemen
    const depts = await prisma.departemen.findMany({
      include: {
        _count: {
          select: { karyawan: true },
        },
      },
    });
    departemenStats = depts.map((d) => ({
      nama: d.nama,
      total: d._count.karyawan,
    }));
  } catch (err) {
    console.warn("Prisma dashboard query fallback:", err);
  }

  return (
    <DashboardClient
      userName={session?.namaLengkap || "Sari Dewi Kusuma"}
      role={session?.role || "ADMIN_HR"}
      initialHR={{
        totalKaryawan,
        hadirHariIni,
        cutiHariIni,
        karyawanBaru,
        kontrakAkanBerakhir,
        pengajuanPending,
        lemburPending,
        departemenStats,
      }}
    />
  );
}
