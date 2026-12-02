import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { formatTanggal, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Plus, Eye, FileSpreadsheet } from "lucide-react";
import { BuatPeriodeModal } from "./buat-periode-modal";

export default async function PayrollIndexPage() {
  await requireAdminHR();

  const periodeList = await prisma.periodePayroll.findMany({
    include: {
      payrollKaryawan: {
        select: { takHomePay: true },
      },
    },
    orderBy: [
      { tahun: "desc" },
      { bulan: "desc" },
    ],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Manajemen Payroll & Penggajian
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kelola periode penggajian bulanan, perhitungan BPJS, PPh 21 TER, lembur, dan slip gaji karyawan.
          </p>
        </div>

        <BuatPeriodeModal />
      </div>

      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Daftar Periode Payroll
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Jumlah Karyawan</th>
                <th className="py-3 px-4">Total Pengeluaran Gaji (THP)</th>
                <th className="py-3 px-4">Terakhir Diperbarui</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {periodeList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    Belum ada periode payroll yang dibuat. Klik tombol di atas untuk membuat periode baru.
                  </td>
                </tr>
              ) : (
                periodeList.map((p) => {
                  const totalTHP = p.payrollKaryawan.reduce((acc, curr) => acc + curr.takHomePay, 0);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-foreground">
                        {p.nama}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            p.status === "DIBAYAR"
                              ? "success"
                              : p.status === "FINAL"
                              ? "default"
                              : p.status === "DIREVIEW"
                              ? "warning"
                              : "outline"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {p.payrollKaryawan.length} Karyawan
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                        {formatRupiah(totalTHP)}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {formatTanggal(p.updatedAt)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/payroll/${p.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Rincian</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
