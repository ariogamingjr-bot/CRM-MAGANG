import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { FormCutiModal } from "./form-cuti";
import { CalendarDays, AlertCircle } from "lucide-react";

export default async function CutiPage() {
  const session = await getSession();
  if (!session) return null;

  const currentYear = new Date().getFullYear();

  const [saldoCutiList, pengajuanList, jenisCutiList] = await Promise.all([
    prisma.saldoCuti.findMany({
      where: {
        karyawanId: session.karyawanId,
        tahun: currentYear,
      },
      include: { jenisCuti: true },
    }),
    prisma.pengajuanCuti.findMany({
      where: { karyawanId: session.karyawanId },
      include: {
        jenisCuti: true,
        penyetuju: { select: { namaLengkap: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.jenisCuti.findMany({
      where: { aktif: true },
      select: { id: true, nama: true, potongKuota: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Cuti & Izin Karyawan
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pantau sisa kuota cuti tahunan dan riwayat pengajuan cuti Anda.
          </p>
        </div>

        <FormCutiModal jenisCutiList={jenisCutiList} />
      </div>

      {/* Saldo Cuti Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {saldoCutiList.map((saldo) => {
          const sisa = saldo.kuota + saldo.carryOver - saldo.terpakai - saldo.pending;
          return (
            <div
              key={saldo.id}
              className="bg-white border border-border rounded-md p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  {saldo.jenisCuti.nama} ({saldo.tahun})
                </span>
                <CalendarDays className="w-4 h-4 text-primary" />
              </div>

              <div>
                <span className="text-3xl font-extrabold text-foreground">{sisa}</span>
                <span className="text-xs text-muted-foreground ml-1">Hari Tersedia</span>
              </div>

              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-border text-[11px] text-center">
                <div>
                  <span className="text-muted-foreground block">Kuota</span>
                  <span className="font-semibold">{saldo.kuota}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Terpakai</span>
                  <span className="font-semibold">{saldo.terpakai}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Pending</span>
                  <span className="font-semibold text-amber-600">{saldo.pending}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leave Request History Table */}
      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Riwayat Pengajuan Cuti Saya
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Tanggal Pengajuan</th>
                <th className="py-3 px-4">Jenis Cuti</th>
                <th className="py-3 px-4">Rentang Tanggal</th>
                <th className="py-3 px-4">Durasi Hari Kerja</th>
                <th className="py-3 px-4">Alasan</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pengajuanList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    Belum ada pengajuan cuti yang tercatat.
                  </td>
                </tr>
              ) : (
                pengajuanList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-500">
                      {formatTanggal(p.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">
                      {p.jenisCuti.nama}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {formatTanggal(p.tanggalMulai)} s/d {formatTanggal(p.tanggalSelesai)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {p.jumlahHariKerja} Hari
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600" title={p.alasan}>
                      {p.alasan}
                    </td>
                    <td className="py-3 px-4">
                      {p.status === "DISETUJUI_HR" ? (
                        <Badge variant="success">Disetujui HR</Badge>
                      ) : p.status === "DISETUJUI_ATASAN" ? (
                        <Badge variant="info">Disetujui Atasan</Badge>
                      ) : p.status === "PENDING" ? (
                        <Badge variant="warning">Menunggu Persetujuan</Badge>
                      ) : p.status === "DITOLAK" ? (
                        <Badge variant="destructive">Ditolak</Badge>
                      ) : (
                        <Badge variant="outline">Dibatalkan</Badge>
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
