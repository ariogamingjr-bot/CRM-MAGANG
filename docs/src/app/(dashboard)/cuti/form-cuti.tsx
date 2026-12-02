"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface FormCutiProps {
  jenisCutiList: { id: string; nama: string; potongKuota: boolean }[];
}

export function FormCutiModal({ jenisCutiList }: FormCutiProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    jenisCutiId: jenisCutiList[0]?.id ?? "",
    tanggalMulai: "",
    tanggalSelesai: "",
    alasan: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/cuti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal mengajukan cuti");
        return;
      }

      setSuccess(data.message ?? "Pengajuan cuti berhasil dikirim!");
      setTimeout(() => {
        setOpen(false);
        setSuccess(null);
        router.refresh();
      }, 1500);
    } catch {
      setError("Terjadi kesalahan koneksi server");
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
        <CalendarDays className="w-4 h-4" />
        Ajukan Cuti Baru
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-border shadow-lg w-full max-w-md p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-primary" />
                Formulir Pengajuan Cuti
              </h3>
              <button
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="form-label">Jenis Cuti *</label>
                <select
                  value={formData.jenisCutiId}
                  onChange={(e) => setFormData({ ...formData, jenisCutiId: e.target.value })}
                  className="input-base text-xs"
                >
                  {jenisCutiList.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.nama} {j.potongKuota ? "(Mengurangi Kuota)" : "(Tidak Mengurangi Kuota)"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Tanggal Mulai *</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggalMulai}
                    onChange={(e) => setFormData({ ...formData, tanggalMulai: e.target.value })}
                    className="input-base text-xs"
                  />
                </div>
                <div>
                  <label className="form-label">Tanggal Selesai *</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggalSelesai}
                    onChange={(e) => setFormData({ ...formData, tanggalSelesai: e.target.value })}
                    className="input-base text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Alasan Pengajuan Cuti *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.alasan}
                  onChange={(e) => setFormData({ ...formData, alasan: e.target.value })}
                  placeholder="Jelaskan keperluan cuti secara ringkas dan jelas..."
                  className="input-base text-xs"
                />
              </div>

              <p className="text-[11px] text-muted-foreground">
                ℹ️ Hari Sabtu, Minggu, dan Hari Libur Nasional otomatis diabaikan dalam perhitungan durasi hari kerja.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
