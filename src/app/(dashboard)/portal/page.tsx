import Link from "next/link";
import {
  Clock,
  CalendarDays,
  FileText,
  AlertCircle,
  CheckCircle2,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export default async function PortalKaryawanPage() {
  const session = await getSession();
  if (!session) return null;

  const karyawan = await prisma.karyawan.findUnique({
    where: { id: session.karyawanId },
    include: {
      departemen: true,
      jabatan: true,
      lokasiKantor: true,
    },
  });

  if (!karyawan) return null;

  // Absensi hari ini
  const today = new Date();
  const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const absensiHariIni = await prisma.absensi.findFirst({
    where: {
      karyawanId: karyawan.id,
      tanggal: todayDateOnly,
    },
  });

  // Saldo Cuti
  const saldoCutiTahunan = await prisma.saldoCuti.findFirst({
    where: {
      karyawanId: karyawan.id,
      jenisCuti: { kode: "CT" },
      tahun: today.getFullYear(),
    },
    include: { jenisCuti: true },
  });

  // Pengajuan Cuti Terakhir
  const pengajuanTerakhir = await prisma.pengajuanCuti.findMany({
    where: { karyawanId: karyawan.id },
    include: { jenisCuti: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  // Slip Gaji Terbaru (Final atau Dibayar)
  const slipTerbaru = await prisma.payrollKaryawan.findFirst({
    where: {
      karyawanId: karyawan.id,
      periodePayroll: {
        status: { in: ["FINAL", "DIBAYAR"] },
      },
    },
    include: {
      periodePayroll: true,
    },
    orderBy: {
      periodePayroll: {
        tahun: "desc",
      },
    },
  });

  const sisaCuti = saldoCutiTahunan
    ? saldoCutiTahunan.kuota + saldoCutiTahunan.carryOver - saldoCutiTahunan.terpakai - saldoCutiTahunan.pending
    : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-white border border-border rounded-md p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Portal Karyawan Mandiri
          </span>
          <h1 className="text-xl font-bold text-foreground mt-0.5">
            Selamat Datang, {karyawan.namaLengkap}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            NIK: {karyawan.nikKaryawan} • {karyawan.jabatan?.nama} • {karyawan.departemen?.nama}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs py-1 px-2.5">
            <MapPin className="w-3.5 h-3.5 mr-1 text-primary" />
            {karyawan.lokasiKantor?.nama ?? "Kantor Pusat"}
          </Badge>
        </div>
      </div>

      {/* Clock-In / Clock-Out Hero Action Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-md p-6 shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Kehadiran Hari Ini • {today.toLocaleDateString("id-ID", { dateStyle: "full" })}
            </div>
            <h2 className="text-lg font-bold">
              {absensiHariIni?.waktuClockIn
                ? absensiHariIni.waktuClockOut
                  ? "Anda Sudah Menyelesaikan Shift Hari Ini"
                  : "Anda Sudah Clock-In Hari Ini"
                : "Anda Belum Melakukan Absensi Hari Ini"}
            </h2>
            <div className="text-xs text-slate-400 flex flex-wrap gap-4 pt-1">
              <span>
                Clock-In:{" "}
                <strong className="text-slate-200">
                  {absensiHariIni?.waktuClockIn
                    ? new Date(absensiHariIni.waktuClockIn).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }) + " WIB"
                    : "-"}
                </strong>
              </span>
              <span>
                Clock-Out:{" "}
                <strong className="text-slate-200">
                  {absensiHariIni?.waktuClockOut
                    ? new Date(absensiHariIni.waktuClockOut).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }) + " WIB"
                    : "-"}
                </strong>
              </span>
              <span>
                Status:{" "}
                <strong className="text-emerald-400">
                  {absensiHariIni?.statusAbsensi ?? "Belum Hadir"}
                </strong>
              </span>
            </div>
          </div>

          <div>
            <Link
              href="/absensi"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-md transition-all hover:scale-105"
            >
              <Clock className="w-4 h-4" />
              {absensiHariIni?.waktuClockIn && !absensiHariIni?.waktuClockOut
                ? "Clock-Out Sekarang"
                : "Clock-In Sekarang"}
            </Link>
          </div>
        </div>
      </div>

      {/* Grid Status: Sisa Cuti & Slip Gaji */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sisa Cuti */}
        <div className="bg-white border border-border rounded-md p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              Saldo Cuti Tahunan
            </h3>
            <Link
              href="/cuti"
              className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1"
            >
              Ajukan Cuti <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-md p-4 text-center">
            <div className="text-3xl font-extrabold text-foreground">
              {sisaCuti}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Hari Kerja Tersedia (Tahun {today.getFullYear()})
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 border-t border-border">
            <div>
              <span className="text-muted-foreground block text-[11px]">Kuota</span>
              <span className="font-semibold text-foreground">
                {saldoCutiTahunan?.kuota ?? 0}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[11px]">Terpakai</span>
              <span className="font-semibold text-foreground">
                {saldoCutiTahunan?.terpakai ?? 0}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[11px]">Pending</span>
              <span className="font-semibold text-amber-600">
                {saldoCutiTahunan?.pending ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Slip Gaji Terbaru */}
        <div className="bg-white border border-border rounded-md p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              Slip Gaji Terbaru
            </h3>
            <Link
              href="/portal/slip"
              className="text-xs text-primary hover:underline font-medium"
            >
              Riwayat Slip
            </Link>
          </div>

          {slipTerbaru ? (
            <div className="bg-slate-50 border border-slate-100 rounded-md p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Periode {slipTerbaru.periodePayroll.nama}
                </span>
                <Badge variant="success">Final</Badge>
              </div>
              <div className="text-xl font-bold text-emerald-700">
                {formatRupiah(slipTerbaru.takHomePay)}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Take Home Pay bersih setelah BPJS & PPh 21
              </p>
              <div className="pt-2">
                <a
                  href={`/api/payroll/slip/${slipTerbaru.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-white border border-border text-xs font-medium text-foreground hover:bg-slate-100 transition-colors shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  Unduh Slip Gaji (PDF Berpassword)
                </a>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-muted-foreground bg-slate-50 rounded-md border border-slate-100">
              Belum ada slip gaji yang difinalisasi untuk akun Anda.
            </div>
          )}

          <div className="text-[11px] text-muted-foreground">
            💡 Password PDF adalah tanggal lahir Anda (format DDMMYYYY).
          </div>
        </div>
      </div>

      {/* Pengajuan Cuti Terakhir */}
      <div className="bg-white border border-border rounded-md shadow-sm">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            Status Pengajuan Cuti Terakhir
          </h3>
          <Link
            href="/cuti"
            className="text-xs text-primary hover:underline font-medium"
          >
            Lihat Semua
          </Link>
        </div>
        <div className="divide-y divide-border">
          {pengajuanTerakhir.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              Belum ada riwayat pengajuan cuti.
            </div>
          ) : (
            pengajuanTerakhir.map((p) => (
              <div key={p.id} className="p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-foreground">
                    {p.jenisCuti.nama} ({p.jumlahHariKerja} Hari)
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {formatTanggal(p.tanggalMulai)} s/d {formatTanggal(p.tanggalSelesai)} • Alasan: {p.alasan}
                  </div>
                </div>
                <div>
                  {p.status === "DISETUJUI_HR" ? (
                    <Badge variant="success">Disetujui HR</Badge>
                  ) : p.status === "DISETUJUI_ATASAN" ? (
                    <Badge variant="info">Disetujui Atasan</Badge>
                  ) : p.status === "PENDING" ? (
                    <Badge variant="warning">Menunggu Atasan</Badge>
                  ) : p.status === "DITOLAK" ? (
                    <Badge variant="destructive">Ditolak</Badge>
                  ) : (
                    <Badge variant="outline">Dibatalkan</Badge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
