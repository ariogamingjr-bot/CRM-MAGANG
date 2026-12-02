import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";

/**
 * Format tanggal ke format Indonesia: "21 Okt 2026"
 */
export function formatTanggal(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "d MMM yyyy", { locale: idLocale });
}

/**
 * Format tanggal + jam: "21 Okt 2026, 08:30"
 */
export function formatTanggalJam(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "d MMM yyyy, HH:mm", { locale: idLocale });
}

/**
 * Format jam saja: "08:30"
 */
export function formatJam(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "HH:mm");
}

/**
 * Format mata uang Rupiah: "Rp 5.000.000"
 */
export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "Rp 0";
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

/**
 * Format durasi menit: "1 jam 30 menit" atau "45 menit"
 */
export function formatDurasi(menit: number): string {
  if (menit < 60) return `${menit} menit`;
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  if (sisa === 0) return `${jam} jam`;
  return `${jam} jam ${sisa} menit`;
}

/**
 * Konversi jam kerja desimal: 8.5 -> "8j 30m"
 */
export function formatJamKerja(jam: number | null | undefined): string {
  if (!jam) return "-";
  const j = Math.floor(jam);
  const m = Math.round((jam - j) * 60);
  if (m === 0) return `${j}j`;
  return `${j}j ${m}m`;
}

/**
 * Singkatan zona waktu
 */
export function labelZonaWaktu(zona: string): string {
  switch (zona) {
    case "ASIA_JAKARTA": return "WIB";
    case "ASIA_MAKASSAR": return "WITA";
    case "ASIA_JAYAPURA": return "WIT";
    default: return zona;
  }
}

/**
 * Offset jam dari zona waktu
 */
export function offsetJamZonaWaktu(zona: string): number {
  switch (zona) {
    case "ASIA_JAKARTA": return 7;
    case "ASIA_MAKASSAR": return 8;
    case "ASIA_JAYAPURA": return 9;
    default: return 7;
  }
}

/**
 * Konversi UTC Date ke zona waktu lokal sebagai string
 */
export function formatJamLokal(utcDate: Date | null | undefined, zonaWaktu: string): string {
  if (!utcDate) return "-";
  const offset = offsetJamZonaWaktu(zonaWaktu);
  const lokal = new Date(utcDate.getTime() + offset * 60 * 60 * 1000);
  const jam = lokal.getUTCHours().toString().padStart(2, "0");
  const menit = lokal.getUTCMinutes().toString().padStart(2, "0");
  return `${jam}:${menit} ${labelZonaWaktu(zonaWaktu)}`;
}

/**
 * Label status karyawan dalam Bahasa Indonesia
 */
export function labelStatusKaryawan(status: string): string {
  const map: Record<string, string> = {
    PROBATION: "Probasi",
    PKWT: "PKWT",
    PKWTT: "PKWTT",
    RESIGN: "Resign",
  };
  return map[status] ?? status;
}

/**
 * Label status absensi
 */
export function labelStatusAbsensi(status: string): string {
  const map: Record<string, string> = {
    HADIR: "Hadir",
    TERLAMBAT: "Terlambat",
    ALPA: "Alpa",
    CUTI: "Cuti",
    SAKIT: "Sakit",
    IZIN: "Izin",
    LIBUR: "Libur",
    LEMBUR: "Lembur",
  };
  return map[status] ?? status;
}

/**
 * Label status cuti
 */
export function labelStatusCuti(status: string): string {
  const map: Record<string, string> = {
    PENDING: "Menunggu",
    DISETUJUI_ATASAN: "Disetujui Atasan",
    DISETUJUI_HR: "Disetujui HR",
    DITOLAK: "Ditolak",
    DIBATALKAN: "Dibatalkan",
  };
  return map[status] ?? status;
}

/**
 * Label peran
 */
export const formatStatusKaryawan = labelStatusKaryawan;
export const formatStatusAbsensi = labelStatusAbsensi;
export const formatStatusCuti = labelStatusCuti;
export const formatPeran = labelPeran;

/**
 * Format jenis kelamin
 */
export function formatJenisKelamin(jk: string | null | undefined): string {
  if (!jk) return "-";
  return jk === "LAKI_LAKI" ? "Laki-laki" : jk === "PEREMPUAN" ? "Perempuan" : jk;
}

/**
 * Format status perkawinan
 */
export function formatStatusPerkawinan(status: string | null | undefined): string {
  if (!status) return "-";
  const map: Record<string, string> = {
    BELUM_KAWIN: "Belum Kawin",
    KAWIN: "Kawin",
    CERAI_HIDUP: "Cerai Hidup",
    CERAI_MATI: "Cerai Mati",
  };
  return map[status] ?? status;
}

export function labelPeran(role: string): string {
  const map: Record<string, string> = {
    ADMIN_HR: "Admin HR",
    MANAGER: "Manager",
    KARYAWAN: "Karyawan",
  };
  return map[role] ?? role;
}

/**
 * Warna badge status (Tailwind classes)
 */
export function warnaBadgeStatus(status: string): string {
  const map: Record<string, string> = {
    HADIR: "bg-green-100 text-green-800",
    TERLAMBAT: "bg-yellow-100 text-yellow-800",
    ALPA: "bg-red-100 text-red-800",
    CUTI: "bg-blue-100 text-blue-800",
    SAKIT: "bg-orange-100 text-orange-800",
    IZIN: "bg-purple-100 text-purple-800",
    LIBUR: "bg-gray-100 text-gray-600",
    PENDING: "bg-yellow-100 text-yellow-800",
    DISETUJUI_ATASAN: "bg-blue-100 text-blue-800",
    DISETUJUI_HR: "bg-green-100 text-green-800",
    DITOLAK: "bg-red-100 text-red-800",
    DIBATALKAN: "bg-gray-100 text-gray-600",
    PROBATION: "bg-yellow-100 text-yellow-800",
    PKWT: "bg-blue-100 text-blue-800",
    PKWTT: "bg-green-100 text-green-800",
    RESIGN: "bg-gray-100 text-gray-600",
    DRAFT: "bg-gray-100 text-gray-600",
    DIREVIEW: "bg-yellow-100 text-yellow-800",
    FINAL: "bg-green-100 text-green-800",
    DIBAYAR: "bg-blue-100 text-blue-800",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}
