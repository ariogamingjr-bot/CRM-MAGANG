"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";

interface ApprovalActionsProps {
  id: string;
}

export function ApprovalActions({ id }: ApprovalActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [alasanTolak, setAlasanTolak] = useState("");

  async function handleAction(aksi: "SETUJU" | "TOLAK") {
    setLoading(true);
    try {
      const res = await fetch(`/api/cuti/${id}/persetujuan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aksi,
          alasanTolak: aksi === "TOLAK" ? alasanTolak : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Gagal memproses persetujuan");
        return;
      }

      setShowRejectModal(false);
      router.refresh();
    } catch {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5 justify-end">
      <button
        onClick={() => handleAction("SETUJU")}
        disabled={loading}
        title="Setujui Pengajuan"
        className="p-1.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
      </button>

      <button
        onClick={() => setShowRejectModal(true)}
        disabled={loading}
        title="Tolak Pengajuan"
        className="p-1.5 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors border border-rose-200"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-border p-5 max-w-sm w-full space-y-3">
            <h4 className="text-sm font-semibold text-foreground">
              Konfirmasi Penolakan Cuti
            </h4>
            <div>
              <label className="form-label text-xs">Alasan Penolakan</label>
              <textarea
                rows={2}
                value={alasanTolak}
                onChange={(e) => setAlasanTolak(e.target.value)}
                placeholder="Misal: Proyek sedang kritis / kuota tidak mencukupi"
                className="input-base text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleAction("TOLAK")}
                disabled={loading}
                className="px-3 py-1.5 text-xs bg-rose-600 hover:bg-rose-700 text-white rounded font-medium inline-flex items-center gap-1"
              >
                {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                Tolak Pengajuan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
