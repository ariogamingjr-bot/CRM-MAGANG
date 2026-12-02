"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  Lock,
  Unlock,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface PayrollActionsProps {
  id: string;
  status: "DRAFT" | "DIREVIEW" | "FINAL" | "DIBAYAR";
}

export function PayrollActions({ id, status }: PayrollActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [alasanBuka, setAlasanBuka] = useState("");

  async function handleKalkulasi() {
    if (!confirm("Jalankan kalkulasi payroll otomatis untuk seluruh karyawan aktif?")) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/payroll/${id}/kalkulasi`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Gagal menjalankan kalkulasi");
        return;
      }
      router.refresh();
    } catch {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(newStatus: "FINAL" | "DIBAYAR" | "DIREVIEW") {
    if (newStatus === "FINAL") {
      if (!confirm("Finalisasi payroll? Data akan terkunci sebagai snapshot permanen.")) return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/payroll/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          alasanDibuka: newStatus === "DIREVIEW" ? alasanBuka : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Gagal memperbarui status");
        return;
      }

      setShowUnlockModal(false);
      router.refresh();
    } catch {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  const isLocked = status === "FINAL" || status === "DIBAYAR";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Tombol Ekspor Excel */}
      <a
        href={`/api/payroll/${id}/export`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-2 rounded-md bg-white border border-border text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-sm"
      >
        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
        Ekspor Excel
      </a>

      {/* Kalkulasi Ulang (hanya jika belum terkunci) */}
      {!isLocked && (
        <button
          onClick={handleKalkulasi}
          disabled={loading}
          className="px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
          Hitung Ulang Payroll
        </button>
      )}

      {/* Tombol Finalisasi */}
      {status === "DIREVIEW" && (
        <button
          onClick={() => handleUpdateStatus("FINAL")}
          disabled={loading}
          className="px-3 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          <Lock className="w-4 h-4" />
          Kunci & Finalisasi
        </button>
      )}

      {/* Tombol Buka Kembali jika sudah FINAL */}
      {status === "FINAL" && (
        <button
          onClick={() => setShowUnlockModal(true)}
          disabled={loading}
          className="px-3 py-2 rounded-md bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Unlock className="w-4 h-4" />
          Buka Kembali Payroll
        </button>
      )}

      {/* Tombol Tandai Dibayar */}
      {status === "FINAL" && (
        <button
          onClick={() => handleUpdateStatus("DIBAYAR")}
          disabled={loading}
          className="px-3 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          Tandai Selesai Dibayar
        </button>
      )}

      {/* Modal Alasan Buka Kembali */}
      {showUnlockModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-border p-5 max-w-md w-full space-y-3">
            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Unlock className="w-4 h-4 text-rose-600" />
              Buka Kunci Payroll FINAL
            </h4>
            <p className="text-xs text-muted-foreground">
              Sesuai audit compliance, setiap pembukaan payroll yang telah difinalisasi WAJIB mencantumkan alasan resmi yang akan dicatat di Audit Log.
            </p>
            <div>
              <label className="form-label text-xs">Alasan Pembukaan Kembali *</label>
              <textarea
                rows={3}
                required
                value={alasanBuka}
                onChange={(e) => setAlasanBuka(e.target.value)}
                placeholder="Contoh: Koreksi data kehadiran dan lembur divisi IT..."
                className="input-base text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus("DIREVIEW")}
                disabled={loading || alasanBuka.trim().length < 5}
                className="btn-primary px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Buka & Catat Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
