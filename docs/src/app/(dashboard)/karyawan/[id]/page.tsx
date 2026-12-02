import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Briefcase, DollarSign, FileText, Calendar, Building, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal, formatRupiah, formatStatusKaryawan, formatJenisKelamin, formatStatusPerkawinan } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export default async function KaryawanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return notFound();

  const { id } = await params;

  // Cek otorisasi
  const isAdmin = session.role === "ADMIN_HR";
  const isSelf = session.karyawanId === id;
  const isManager = session.role === "MANAGER";

  // Ambil data karyawan
  const karyawan = await prisma.karyawan.findUnique({
    where: { id },
    include: {
      departemen: true,
      jabatan: true,
      lokasiKantor: true,
      atasan: true,
      bawahan: true,
      komponenGaji: true,
      dokumen: true,
      riwayatPekerjaan: {
        orderBy: { tanggalEfektif: "desc" },
      },
    },
  });

  if (!karyawan) return notFound();

  // Validasi IDOR / Manager check
  if (!isAdmin && !isSelf) {
    if (isManager) {
      if (karyawan.atasanId !== session.karyawanId) {
        return (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-md text-sm">
            Akses Ditolak: Anda hanya berhak melihat bawahan langsung Anda.
          </div>
        );
      }
    } else {
      return (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-md text-sm">
          Akses Ditolak: Anda tidak diizinkan melihat data karyawan lain.
        </div>
      );
    }
  }

  // Apakah boleh melihat gaji? (Hanya Admin HR dan diri sendiri)
  const canSeeSalary = isAdmin || isSelf;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Button & Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/karyawan"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Karyawan
        </Link>
      </div>

      {/* Main Profile Summary Card */}
      <div className="bg-white border border-border rounded-md p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg">
            {karyawan.namaLengkap.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                {karyawan.namaLengkap}
              </h1>
              <Badge
                variant={
                  karyawan.statusKaryawan === "PKWTT"
                    ? "success"
                    : karyawan.statusKaryawan === "PKWT"
                    ? "info"
                    : karyawan.statusKaryawan === "PROBATION"
                    ? "warning"
                    : "destructive"
                }
              >
                {formatStatusKaryawan(karyawan.statusKaryawan)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              NIK: <span className="font-mono">{karyawan.nikKaryawan}</span> • {karyawan.jabatan?.nama} • {karyawan.departemen?.nama}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs text-muted-foreground">
          <div>Tanggal Bergabung:</div>
          <div className="font-semibold text-foreground">
            {formatTanggal(karyawan.tanggalMasuk)}
          </div>
        </div>
      </div>

      {/* Section Grid: Data Pribadi & Kepegawaian */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Data Pribadi */}
        <div className="bg-white border border-border rounded-md shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
            <User className="w-4 h-4 text-primary" />
            Data Pribadi & Identitas
          </h2>

          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">NIK KTP</span>
              <span className="col-span-2 font-mono font-medium text-foreground">
                {/* Masking KTP jika bukan Admin atau diri sendiri */}
                {canSeeSalary ? karyawan.nikKtp : karyawan.nikKtp.slice(0, 6) + "******" + karyawan.nikKtp.slice(-4)}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">NPWP</span>
              <span className="col-span-2 font-mono text-foreground">
                {karyawan.npwp ?? "-"}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Tempat, Tgl Lahir</span>
              <span className="col-span-2 text-foreground">
                {karyawan.tempatLahir}, {formatTanggal(karyawan.tanggalLahir)}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Jenis Kelamin</span>
              <span className="col-span-2 text-foreground">
                {formatJenisKelamin(karyawan.jenisKelamin)}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Status Nikah & Tanggungan</span>
              <span className="col-span-2 text-foreground">
                {formatStatusPerkawinan(karyawan.statusPerkawinan)} ({karyawan.jumlahTanggungan} Tanggungan)
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Email Pribadi/Kerja</span>
              <span className="col-span-2 text-foreground">{karyawan.email}</span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Nomor Telepon</span>
              <span className="col-span-2 text-foreground">{karyawan.nomorHp}</span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Alamat Domisili</span>
              <span className="col-span-2 text-foreground">{karyawan.alamat}</span>
            </div>
          </div>
        </div>

        {/* Kepegawaian & Penempatan */}
        <div className="bg-white border border-border rounded-md shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
            <Briefcase className="w-4 h-4 text-primary" />
            Kepegawaian & Struktur
          </h2>

          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Departemen</span>
              <span className="col-span-2 font-medium text-foreground">
                {karyawan.departemen?.nama ?? "-"}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Jabatan</span>
              <span className="col-span-2 text-foreground">
                {karyawan.jabatan?.nama ?? "-"} (Level {karyawan.jabatan?.level ?? 1})
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Lokasi Kerja</span>
              <span className="col-span-2 text-foreground">
                {karyawan.lokasiKantor?.nama ?? "-"}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Atasan Langsung</span>
              <span className="col-span-2 text-foreground font-medium">
                {karyawan.atasan?.namaLengkap ?? "Tidak ada (Top Level)"}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Periode Kontrak</span>
              <span className="col-span-2 text-foreground">
                {karyawan.tanggalMulaiKontrak && karyawan.tanggalBerakhirKontrak
                  ? `${formatTanggal(karyawan.tanggalMulaiKontrak)} s/d ${formatTanggal(karyawan.tanggalBerakhirKontrak)}`
                  : "PKWTT (Tetap)"}
              </span>
            </div>

            <div className="grid grid-cols-3">
              <span className="text-muted-foreground">Jumlah Bawahan</span>
              <span className="col-span-2 text-foreground">
                {karyawan.bawahan.length} Anggota Tim
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Komponen Gaji (Hanya jika Admin HR atau Diri Sendiri) */}
      {canSeeSalary ? (
        <div className="bg-white border border-border rounded-md shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Informasi Kompensasi, Gaji Pokok & Rekening
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <span className="text-[11px] text-muted-foreground block">Gaji Pokok</span>
              <span className="text-base font-bold text-foreground">
                {formatRupiah(karyawan.komponenGaji?.gajiPokok ?? 0)}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <span className="text-[11px] text-muted-foreground block">Tunjangan Jabatan</span>
              <span className="text-base font-bold text-foreground">
                {formatRupiah(karyawan.komponenGaji?.tunjanganJabatan ?? 0)}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <span className="text-[11px] text-muted-foreground block">Tunjangan Transport</span>
              <span className="text-base font-bold text-foreground">
                {formatRupiah(karyawan.komponenGaji?.tunjanganTransportasi ?? 0)}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <span className="text-[11px] text-muted-foreground block">Uang Makan / Hari</span>
              <span className="text-base font-bold text-foreground">
                {formatRupiah(karyawan.komponenGaji?.uangMakanHarian ?? 0)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border text-xs">
            <div>
              <span className="text-muted-foreground block text-[11px]">Rekening Bank</span>
              <span className="font-semibold text-foreground">
                {karyawan.namaBank ?? "-"} • {karyawan.nomorRekening ?? "-"}
              </span>
              <span className="text-muted-foreground block text-[11px]">
                a.n. {karyawan.namaPemilikRekening ?? "-"}
              </span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">BPJS Kesehatan</span>
              <span className="font-mono text-foreground">
                {karyawan.nomorBpjsKesehatan ?? "-"}
              </span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">BPJS Ketenagakerjaan</span>
              <span className="font-mono text-foreground">
                {karyawan.nomorBpjsTK ?? "-"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-md p-4 text-center text-xs text-muted-foreground">
          🔒 Informasi data gaji dilindungi dan hanya dapat diakses oleh Admin HR.
        </div>
      )}
    </div>
  );
}
