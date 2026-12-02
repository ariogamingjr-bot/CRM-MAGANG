import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Clock, Plus } from "lucide-react";
import { FormLemburModal } from "./form-lembur";

export default async function LemburPage() {
  const session = await getSession();
  if (!session) return null;

  const isAdmin = session.role === "ADMIN_HR";
  const isManager = session.role === "MANAGER";

  const whereClause: Record<string, unknown> = {};
  if (!isAdmin) {
    if (isManager) {
      whereClause.OR = [
        { karyawan: { atasanId: session.karyawanId } },
        { karyawanId: session.karyawanId },
      ];
    } else {
      whereClause.karyawanId = session.karyawanId;
    }
  }

  const lemburList = await prisma.pengajuanLembur.findMany({
    where: whereClause,
    include: {
      karyawan: {
        include: { departemen: true },
      },
    },
    orderBy: { tanggal: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Pengajuan & Rekap Lembur
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar lembur kerja yang disetujui (Kepmenakertrans 102/2004: 1.5x jam pertama, 2x jam berikutnya).
          </p>
        </div>

        <FormLemburModal />
      </div>

      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Riwayat Pengajuan Lembur
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Tanggal Lembur</th>
                <th className="py-3 px-4">Jam Kerja</th>
                <th className="py-3 px-4">Durasi</th>
                <th className="py-3 px-4">Alasan & Aktivitas</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lemburList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    Belum ada pengajuan lembur yang tercatat.
                  </td>
                </tr>
              ) : (
                lemburList.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">
                        {l.karyawan.namaLengkap}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {l.karyawan.departemen?.nama ?? "-"}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {formatTanggal(l.tanggal)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {l.jamMulai} - {l.jamSelesai} WIB
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {(l.totalMenit / 60).toFixed(1)} Jam ({l.totalMenit} Menit)
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600" title={l.alasan}>
                      {l.alasan}
                    </td>
                    <td className="py-3 px-4">
                      {l.status === "DISETUJUI" ? (
                        <Badge variant="success">Disetujui</Badge>
                      ) : l.status === "PENDING" ? (
                        <Badge variant="warning">Menunggu Persetujuan</Badge>
                      ) : (
                        <Badge variant="destructive">Ditolak</Badge>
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
