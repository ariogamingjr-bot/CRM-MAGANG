import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, DollarSign, Download, Lock, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { formatTanggal, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { PayrollActions } from "./payroll-actions";

export default async function PayrollDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminHR();
  const { id } = await params;

  const periode = await prisma.periodePayroll.findUnique({
    where: { id },
    include: {
      payrollKaryawan: {
        orderBy: { snapshotNama: "asc" },
      },
    },
  });

  if (!periode) return notFound();

  // Hitung total ringkasan
  const totalTHP = periode.payrollKaryawan.reduce((sum, p) => sum + p.takHomePay, 0);
  const totalBruto = periode.payrollKaryawan.reduce((sum, p) => sum + p.totalPendapatan, 0);
  const totalPPh = periode.payrollKaryawan.reduce((sum, p) => sum + p.pphTerutang, 0);
  const totalBpjsKaryawan = periode.payrollKaryawan.reduce(
    (sum, p) => sum + p.bpjsKesKaryawan + p.bpjsJhtKaryawan + p.bpjsJpKaryawan,
    0
  );

  const isFinalOrPaid = periode.status === "FINAL" || periode.status === "DIBAYAR";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/payroll"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Periode
        </Link>
      </div>

      {/* Header Info & Action Toolbar */}
      <div className="bg-white border border-border rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Periode {periode.nama}
            </h1>
            <Badge
              variant={
                periode.status === "DIBAYAR"
                  ? "success"
                  : periode.status === "FINAL"
                  ? "default"
                  : periode.status === "DIREVIEW"
                  ? "warning"
                  : "outline"
              }
            >
              {periode.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isFinalOrPaid
              ? "🔒 Data payroll terkunci sebagai snapshot resmi. Slip gaji dapat diunduh oleh karyawan."
              : "⏳ Tahap perhitungan dan peninjauan draft payroll bulanan."}
          </p>
        </div>

        <PayrollActions id={periode.id} status={periode.status} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-[11px] text-muted-foreground font-medium block">Total Take Home Pay</span>
          <span className="text-lg sm:text-xl font-bold text-emerald-700 block mt-0.5">
            {formatRupiah(totalTHP)}
          </span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-[11px] text-muted-foreground font-medium block">Total Bruto Gaji</span>
          <span className="text-lg sm:text-xl font-bold text-slate-800 block mt-0.5">
            {formatRupiah(totalBruto)}
          </span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-[11px] text-muted-foreground font-medium block">Total PPh 21 Terutang</span>
          <span className="text-lg sm:text-xl font-bold text-rose-700 block mt-0.5">
            {formatRupiah(totalPPh)}
          </span>
        </div>
        <div className="bg-white border border-border rounded-md p-4 shadow-sm">
          <span className="text-[11px] text-muted-foreground font-medium block">Total BPJS Karyawan</span>
          <span className="text-lg sm:text-xl font-bold text-blue-700 block mt-0.5">
            {formatRupiah(totalBpjsKaryawan)}
          </span>
        </div>
      </div>

      {/* Employees Payroll Table */}
      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Rincian Penggajian Karyawan ({periode.payrollKaryawan.length} Karyawan)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">Karyawan</th>
                <th className="py-3 px-3">Gaji Pokok</th>
                <th className="py-3 px-3">Tunjangan</th>
                <th className="py-3 px-3">Uang Makan</th>
                <th className="py-3 px-3">Lembur</th>
                <th className="py-3 px-3">BPJS (Kary)</th>
                <th className="py-3 px-3">PPh 21</th>
                <th className="py-3 px-3">Potongan Lain</th>
                <th className="py-3 px-3">Take Home Pay</th>
                <th className="py-3 px-3 text-right">Slip PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {periode.payrollKaryawan.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-muted-foreground">
                    Belum ada data kalkulasi. Klik tombol &quot;Hitung Ulang Payroll&quot; untuk memproses.
                  </td>
                </tr>
              ) : (
                periode.payrollKaryawan.map((p) => {
                  const bpjsKaryawan = p.bpjsKesKaryawan + p.bpjsJhtKaryawan + p.bpjsJpKaryawan;
                  const totalTunjangan = p.tunjanganJabatan + p.tunjanganTransportasi;
                  const potonganLain = p.potonganAlpa + p.potonganKeterlambatan + p.potonganLain;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-foreground">
                          {p.snapshotNama}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {p.snapshotNik} • {p.snapshotDepartemen ?? "-"}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono">{formatRupiah(p.gajiPokok)}</td>
                      <td className="py-2.5 px-3 font-mono">{formatRupiah(totalTunjangan)}</td>
                      <td className="py-2.5 px-3 font-mono">{formatRupiah(p.uangMakan)}</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-700">
                        {p.totalLembur > 0 ? formatRupiah(p.totalLembur) : "-"}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-rose-700">
                        -{formatRupiah(bpjsKaryawan)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-rose-700">
                        -{formatRupiah(p.pphTerutang)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-rose-700">
                        {potonganLain > 0 ? `-${formatRupiah(potonganLain)}` : "-"}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700 text-xs">
                        {formatRupiah(p.takHomePay)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {isFinalOrPaid ? (
                          <a
                            href={`/api/payroll/slip/${p.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[11px]"
                            title="Unduh Slip Gaji PDF Terenkripsi Password"
                          >
                            <Download className="w-3 h-3 text-primary" />
                            PDF
                          </a>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">Kunci Dulu</span>
                        )}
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
