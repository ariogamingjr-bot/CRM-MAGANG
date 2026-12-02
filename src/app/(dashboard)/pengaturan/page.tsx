import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import {
  Settings,
  Shield,
  MapPin,
  Calculator,
  Clock,
  CalendarDays,
  Database,
  CheckCircle2,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export default async function PengaturanPage() {
  await requireAdminHR();

  const currentYear = new Date().getFullYear();
  const [pengaturan, kantor, masterShiftList, jenisCutiList] = await Promise.all([
    prisma.pengaturanPayroll.findUnique({ where: { tahun: currentYear } }),
    prisma.lokasiKantor.findFirst(),
    prisma.masterShift.findMany(),
    prisma.jenisCuti.findMany(),
  ]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Halaman */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Pengaturan Sistem & Regulasi
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1">
          Semua konfigurasi payroll, jam kerja, radius kantor, dan kebijakan cuti dikelola secara dinamis di database Supabase Anda.
        </p>
      </div>

      {/* Status Database Supabase */}
      <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-emerald-900 dark:text-emerald-200 block">
              Database Supabase Terhubung Aktif
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 text-[11px]">
              Host: db.vyyipgstwejtzbaslvoh.supabase.co (SSL Enabled)
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-600 text-white flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" />
          Tersinkronisasi
        </span>
      </div>

      {/* Grid 2 Kolom untuk Pengaturan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 1: Geofence & Lokasi Kantor */}
        <div className="bg-white dark:bg-[#111c18] border border-slate-200 dark:border-[#1d2f28] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-[#1d2f28] pb-3">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Titik Kantor & Geofence GPS
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Nama Kantor</span>
              <span className="font-semibold text-slate-800 dark:text-gray-200">
                {kantor?.nama ?? "Kantor Pusat Jakarta"}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Radius Presensi Valid</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {kantor?.radiusGeofence ?? 200} Meter
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Latitude</span>
                <span className="font-mono text-slate-700 dark:text-gray-300">
                  {kantor?.latitude ?? -6.208763}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Longitude</span>
                <span className="font-mono text-slate-700 dark:text-gray-300">
                  {kantor?.longitude ?? 106.845599}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-[#1d2f28]">
              <span className="text-[11px] text-slate-400 block font-medium">Alamat</span>
              <span className="text-slate-600 dark:text-gray-400">
                {kantor?.alamat ?? "Jl. Sudirman No. 1, Jakarta"}
              </span>
            </div>
          </div>
        </div>

        {/* Box 2: Shift Kerja */}
        <div className="bg-white dark:bg-[#111c18] border border-slate-200 dark:border-[#1d2f28] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-[#1d2f28] pb-3">
            <Clock className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Shift Kerja Karyawan
            </h2>
          </div>

          <div className="space-y-3">
            {masterShiftList.map((shift) => (
              <div
                key={shift.id}
                className="p-3 bg-slate-50 dark:bg-[#162520] rounded-xl border border-slate-100 dark:border-[#1d2f28] text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {shift.nama}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded">
                    Toleransi: {shift.toleransiTerlambat} mnt
                  </span>
                </div>
                <div className="text-slate-500 dark:text-gray-400">
                  Jam Kerja: <span className="font-mono font-medium text-slate-700 dark:text-gray-300">{shift.jamMasuk} - {shift.jamKeluar} WIB</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Box 3: Parameter BPJS & Payroll */}
      <div className="bg-white dark:bg-[#111c18] border border-slate-200 dark:border-[#1d2f28] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-[#1d2f28] pb-3">
          <Calculator className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Parameter Payroll & Iuran BPJS (Tahun {currentYear})
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Hari Kerja</span>
            <span className="text-base font-bold text-slate-900 dark:text-white mt-0.5 block">
              {pengaturan?.pembaginGajiHarian ?? 25} Hari
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">BPJS Kes (Kary)</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              {((pengaturan?.bpjsKesPersenKaryawan ?? 0.01) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">BPJS JHT (Kary)</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              {((pengaturan?.bpjsJhtPersenKaryawan ?? 0.02) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">BPJS JP (Kary)</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              {((pengaturan?.bpjsJpPersenKaryawan ?? 0.01) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28] sm:col-span-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Maks BPJS Kes</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white mt-1 block">
              {formatRupiah(pengaturan?.bpjsKesBatasUpah ?? 12000000)}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-[#162520] p-3 rounded-xl border border-slate-100 dark:border-[#1d2f28] sm:col-span-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Maks BPJS JP</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white mt-1 block">
              {formatRupiah(pengaturan?.bpjsJpBatasUpah ?? 10042300)}
            </span>
          </div>
        </div>
      </div>

      {/* Box 4: Kebijakan Cuti */}
      <div className="bg-white dark:bg-[#111c18] border border-slate-200 dark:border-[#1d2f28] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-[#1d2f28] pb-3">
          <CalendarDays className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Kebijakan & Kuota Cuti Karyawan
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {jenisCutiList.map((cuti) => (
            <div
              key={cuti.id}
              className="p-3 bg-slate-50 dark:bg-[#162520] rounded-xl border border-slate-100 dark:border-[#1d2f28] space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  {cuti.nama} ({cuti.kode})
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded">
                  {cuti.kuotaPerTahun} Hari
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block">
                {cuti.potongKuota ? "Memotong kuota tahunan" : "Tidak memotong kuota"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
