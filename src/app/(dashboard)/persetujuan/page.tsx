import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ApprovalActions } from "./approval-actions";
import { FileCheck2, AlertCircle } from "lucide-react";

export default async function PersetujuanPage() {
  const session = await getSession();
  if (!session) return null;

  const isAdmin = session.role === "ADMIN_HR";
  const isManager = session.role === "MANAGER";

  if (!isAdmin && !isManager) {
    return (
      <div className="p-6 bg-red-50 text-red-800 rounded-md text-sm border border-red-200">
        Akses Ditolak: Anda tidak memiliki wewenang untuk menyetujui pengajuan.
      </div>
    );
  }

  // Pengajuan cuti yang menunggu tindakan
  const whereClause: Record<string, unknown> = {};

  if (isAdmin) {
    // Admin HR memproses yang sudah disetujui atasan ATAU yang langsung masuk ke HR
    whereClause.status = { in: ["DISETUJUI_ATASAN", "PENDING"] };
    // Tidak menyetujui milik sendiri
    whereClause.karyawanId = { not: session.karyawanId };
  } else {
    // Manager memproses bawahan langsungnya yang statusnya PENDING
    whereClause.status = "PENDING";
    whereClause.karyawan = { atasanId: session.karyawanId };
  }

  const pengajuanList = await prisma.pengajuanCuti.findMany({
    where: whereClause,
    include: {
      karyawan: {
        include: { departemen: true, jabatan: true },
      },
      jenisCuti: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Persetujuan Pengajuan Cuti
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tinjau dan proses permohonan cuti bawahan Anda atau seluruh karyawan perusahaan.
        </p>
      </div>

      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-primary" />
            Daftar Menunggu Persetujuan ({pengajuanList.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">Departemen</th>
                <th className="py-3 px-4">Jenis Cuti</th>
                <th className="py-3 px-4">Tanggal Pelaksanaan</th>
                <th className="py-3 px-4">Hari Kerja</th>
                <th className="py-3 px-4">Alasan</th>
                <th className="py-3 px-4">Status Saat Ini</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pengajuanList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted-foreground">
                    Tidak ada pengajuan cuti yang menunggu persetujuan Anda saat ini.
                  </td>
                </tr>
              ) : (
                pengajuanList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">
                        {p.karyawan.namaLengkap}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {p.karyawan.nikKaryawan}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.karyawan.departemen?.nama ?? "-"}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {p.jenisCuti.nama}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {formatTanggal(p.tanggalMulai)} s/d {formatTanggal(p.tanggalSelesai)}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {p.jumlahHariKerja} Hari
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600" title={p.alasan}>
                      {p.alasan}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={p.status === "PENDING" ? "warning" : "info"}>
                        {p.status === "PENDING" ? "Menunggu Atasan" : "Disetujui Atasan"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <ApprovalActions id={p.id} />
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
