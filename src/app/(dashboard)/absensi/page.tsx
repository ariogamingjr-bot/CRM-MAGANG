import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ClockWidget } from "./clock-widget";
import { Calendar, Search } from "lucide-react";

export default async function AbsensiPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string; tahun?: string; q?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const isAdmin = session.role === "ADMIN_HR";
  const isManager = session.role === "MANAGER";

  const { bulan, tahun, q } = await searchParams;

  const now = new Date();
  const selectedBulan = bulan ? parseInt(bulan) : now.getMonth() + 1;
  const selectedTahun = tahun ? parseInt(tahun) : now.getFullYear();

  // Tanggal awal dan akhir bulan
  const startDate = new Date(Date.UTC(selectedTahun, selectedBulan - 1, 1));
  const endDate = new Date(Date.UTC(selectedTahun, selectedBulan, 0, 23, 59, 59));

  // Absensi hari ini untuk user yang login
  const todayDateOnly = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const absensiHariIni = await prisma.absensi.findFirst({
    where: {
      karyawanId: session.karyawanId,
      tanggal: todayDateOnly,
    },
  });

  // Query rekap absensi
  const whereClause: Record<string, unknown> = {
    tanggal: {
      gte: startDate,
      lte: endDate,
    },
  };

  if (!isAdmin) {
    if (isManager) {
      // Manager melihat bawahannya + dirinya sendiri
      whereClause.karyawan = {
        OR: [
          { atasanId: session.karyawanId },
          { id: session.karyawanId },
        ],
      };
    } else {
      // Karyawan biasa hanya melihat absensi miliknya
      whereClause.karyawanId = session.karyawanId;
    }
  }

  if (q) {
    whereClause.karyawan = {
      namaLengkap: { contains: q, mode: "insensitive" },
    };
  }

  const [absensiList, totalHadir, totalTerlambat, totalAlpa, totalCuti] = await Promise.all([
    prisma.absensi.findMany({
      where: whereClause,
      include: {
        karyawan: {
          include: { departemen: true },
        },
      },
      orderBy: { tanggal: "desc" },
      take: 50,
    }),
    prisma.absensi.count({
      where: { ...whereClause, statusAbsensi: "HADIR" },
    }),
    prisma.absensi.count({
      where: { ...whereClause, statusAbsensi: "TERLAMBAT" },
    }),
    prisma.absensi.count({
      where: { ...whereClause, statusAbsensi: "ALPA" },
    }),
    prisma.absensi.count({
      where: { ...whereClause, statusAbsensi: "CUTI" },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Presensi & Rekap Kehadiran
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Kelola clock-in/clock-out harian berbasis GPS dan pantau rekap kehadiran karyawan.
        </p>
      </div>

      {/* Clock In / Out Widget */}
      <ClockWidget absensiHariIni={absensiHariIni} />

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-xs text-muted-foreground font-medium block">Total Hadir</span>
          <span className="text-2xl font-bold text-emerald-600 block mt-1">{totalHadir}</span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-xs text-muted-foreground font-medium block">Terlambat</span>
          <span className="text-2xl font-bold text-amber-600 block mt-1">{totalTerlambat}</span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-xs text-muted-foreground font-medium block">Alpa / Tanpa Keterangan</span>
          <span className="text-2xl font-bold text-rose-600 block mt-1">{totalAlpa}</span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-xs text-muted-foreground font-medium block">Cuti / Izin</span>
          <span className="text-2xl font-bold text-blue-600 block mt-1">{totalCuti}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 border border-border rounded-md shadow-sm">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-600 font-medium">Bulan:</label>
            <select
              name="bulan"
              defaultValue={selectedBulan}
              className="input-base text-xs w-36"
            >
              {[
                "Januari", "Februari", "Maret", "April", "Mei", "Juni",
                "Juli", "Agustus", "September", "Oktober", "November", "Desember",
              ].map((nama, i) => (
                <option key={i + 1} value={i + 1}>
                  {nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-600 font-medium">Tahun:</label>
            <select
              name="tahun"
              defaultValue={selectedTahun}
              className="input-base text-xs w-28"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          {isAdmin && (
            <div className="flex-1 min-w-[200px] relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Cari nama karyawan..."
                className="input-base text-xs pl-8"
              />
            </div>
          )}

          <button
            type="submit"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md transition-colors"
          >
            Tampilkan
          </button>
        </form>
      </div>

      {/* Attendance Log Table */}
      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Clock-In</th>
                <th className="py-3 px-4">Clock-Out</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Jam Kerja</th>
                <th className="py-3 px-4">Jarak GPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {absensiList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    Belum ada catatan presensi untuk periode yang dipilih.
                  </td>
                </tr>
              ) : (
                absensiList.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">
                      {formatTanggal(a.tanggal)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">
                        {a.karyawan.namaLengkap}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {a.karyawan.departemen?.nama ?? "-"}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono">
                      {a.waktuClockIn
                        ? new Date(a.waktuClockIn).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono">
                      {a.waktuClockOut
                        ? new Date(a.waktuClockOut).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          a.statusAbsensi === "HADIR"
                            ? "success"
                            : a.statusAbsensi === "TERLAMBAT"
                            ? "warning"
                            : a.statusAbsensi === "ALPA"
                            ? "destructive"
                            : "info"
                        }
                      >
                        {a.statusAbsensi}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono">
                      {a.totalJamKerja ? `${a.totalJamKerja} jam` : "-"}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {a.jarakClockIn !== null ? (
                        <span className={a.diLuarAreaClockIn ? "text-rose-600 font-semibold" : ""}>
                          {a.jarakClockIn}m {a.diLuarAreaClockIn ? "(Luar Area)" : ""}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
