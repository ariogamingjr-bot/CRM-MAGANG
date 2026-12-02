"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, AlertCircle } from "lucide-react";

export function BuatPeriodeModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const [bulan, setBulan] = useState(now.getMonth() + 1);
  const [tahun, setTahun] = useState(now.getFullYear());

  async function handleBuat(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bulan, tahun }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal membuat periode");
        return;
      }

      setOpen(false);
      router.push(`/payroll/${data.periode.id}`);
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
      >
        <Plus className="w-4 h-4" />
        Buat Periode Baru
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-border shadow-lg p-5 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="text-sm font-bold text-foreground">
                Buat Periode Payroll Baru
              </h3>
              <button
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleBuat} className="space-y-3 text-xs">
              <div>
                <label className="form-label">Pilih Bulan</label>
                <select
                  value={bulan}
                  onChange={(e) => setBulan(parseInt(e.target.value))}
                  className="input-base text-xs"
                >
                  {[
                    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
                  ].map((nama, i) => (
                    <option key={i + 1} value={i + 1}>
                      {nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Tahun</label>
                <input
                  type="number"
                  min={2020}
                  max={2100}
                  value={tahun}
                  onChange={(e) => setTahun(parseInt(e.target.value))}
                  className="input-base text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Lanjutkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
