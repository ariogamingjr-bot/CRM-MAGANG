import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { FileText, Download } from "lucide-react";

export default async function PortalSlipGajiPage() {
  const session = await getSession();
  if (!session) return null;

  const slipList = await prisma.payrollKaryawan.findMany({
    where: {
      karyawanId: session.karyawanId,
      periodePayroll: {
        status: { in: ["FINAL", "DIBAYAR"] },
      },
    },
    include: {
      periodePayroll: true,
    },
    orderBy: [
      { periodePayroll: { tahun: "desc" } },
      { periodePayroll: { bulan: "desc" } },
    ],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Arsip Slip Gaji Saya
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Riwayat slip gaji bulanan resmi. Berkas PDF dilindungi password tanggal lahir Anda (format DDMMYYYY).
        </p>
      </div>

      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            Daftar Slip Gaji Tersedia
          </h2>
        </div>

        <div className="divide-y divide-border">
          {slipList.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              Belum ada slip gaji yang difinalisasi untuk akun Anda.
            </div>
          ) : (
            slipList.map((slip) => (
              <div
                key={slip.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      Slip Gaji Periode {slip.periodePayroll.nama}
                    </span>
                    <Badge variant="success">Final</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Total Pendapatan: {formatRupiah(slip.totalPendapatan)} • Total Potongan: -{formatRupiah(slip.totalPotongan)}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[11px] text-muted-foreground block">Take Home Pay</span>
                    <span className="text-base font-bold text-emerald-700">
                      {formatRupiah(slip.takHomePay)}
                    </span>
                  </div>

                  <a
                    href={`/api/payroll/slip/${slip.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary hover:bg-primary/90 text-white font-semibold text-xs shadow-sm transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh PDF
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
