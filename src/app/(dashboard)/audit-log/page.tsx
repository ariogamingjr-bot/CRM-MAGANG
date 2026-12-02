import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Search } from "lucide-react";

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdminHR();
  const { q } = await searchParams;

  const whereClause: Record<string, unknown> = {};
  if (q) {
    whereClause.OR = [
      { aksi: { contains: q, mode: "insensitive" } },
      { targetTipe: { contains: q, mode: "insensitive" } },
      { karyawan: { namaLengkap: { contains: q, mode: "insensitive" } } },
    ];
  }

  const logs = await prisma.auditLog.findMany({
    where: whereClause,
    include: {
      karyawan: { select: { namaLengkap: true, nikKaryawan: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Audit Log & Jejak Aktivitas
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Catatan riwayat perubahan data sensitif, otorisasi, persetujuan cuti/lembur, dan pembukaan kunci payroll.
        </p>
      </div>

      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary" />
            Riwayat Log Aktivitas ({logs.length} Entri Terbaru)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Waktu (WIB)</th>
                <th className="py-3 px-4">Pelaku Aksi</th>
                <th className="py-3 px-4">Kategori Log</th>
                <th className="py-3 px-4">Deskripsi Aktivitas</th>
                <th className="py-3 px-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Belum ada rekaman audit log.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-mono whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3 px-4">
                      {log.karyawan ? (
                        <div>
                          <div className="font-semibold text-foreground">
                            {log.karyawan.namaLengkap}
                          </div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {log.karyawan.nikKaryawan}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Sistem Otomatis</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="text-[10px]">
                        {log.tipeLog}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-medium">
                      {log.aksi}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {log.ipAddress ?? "127.0.0.1"}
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
