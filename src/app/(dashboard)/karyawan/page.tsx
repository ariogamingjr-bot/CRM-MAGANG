import Link from "next/link";
import { Plus, Search, Filter, Eye, Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatTanggal, formatStatusKaryawan } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export default async function KaryawanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; dept?: string; status?: string }>;
}) {
  const session = await getSession();
  const isAdmin = session?.role === "ADMIN_HR";
  const isManager = session?.role === "MANAGER";

  const { q, dept, status } = await searchParams;

  // Filter query
  const whereClause: Record<string, unknown> = {};

  if (isManager && !isAdmin) {
    // Manager hanya melihat bawahan langsungnya
    whereClause.atasanId = session.karyawanId;
  }

  if (q) {
    whereClause.OR = [
      { namaLengkap: { contains: q, mode: "insensitive" } },
      { nikKaryawan: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  if (dept) {
    whereClause.departemenId = dept;
  }

  if (status) {
    whereClause.statusKaryawan = status;
  }

  const [karyawanList, departemenList] = await Promise.all([
    prisma.karyawan.findMany({
      where: whereClause,
      include: {
        departemen: true,
        jabatan: true,
      },
      orderBy: { namaLengkap: "asc" },
    }),
    prisma.departemen.findMany({ orderBy: { nama: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {isManager && !isAdmin ? "Data Tim Saya" : "Data Karyawan Perusahaan"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar karyawan aktif, status kontrak, jabatan, dan profil kepegawaian.
          </p>
        </div>

        {isAdmin && (
          <Link
            href="/karyawan/baru"
            className="btn-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Tambah Karyawan
          </Link>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 border border-border rounded-md shadow-sm">
        <form className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Cari nama, NIK, atau email..."
              className="input-base pl-9 text-xs"
            />
          </div>

          <div>
            <select
              name="dept"
              defaultValue={dept ?? ""}
              className="input-base text-xs"
            >
              <option value="">Semua Departemen</option>
              {departemenList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <select
              name="status"
              defaultValue={status ?? ""}
              className="input-base text-xs flex-1"
            >
              <option value="">Semua Status</option>
              <option value="PROBATION">Probation</option>
              <option value="PKWT">PKWT (Kontrak)</option>
              <option value="PKWTT">PKWTT (Tetap)</option>
              <option value="RESIGN">Resign</option>
            </select>

            <button
              type="submit"
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md transition-colors"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-border rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-border text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Karyawan</th>
                <th className="py-3 px-4">NIK</th>
                <th className="py-3 px-4">Departemen & Jabatan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Tanggal Masuk</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {karyawanList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    Tidak ada data karyawan yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                karyawanList.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">
                        {k.namaLengkap}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {k.email}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {k.nikKaryawan}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-foreground">
                        {k.departemen?.nama ?? "-"}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {k.jabatan?.nama ?? "-"}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          k.statusKaryawan === "PKWTT"
                            ? "success"
                            : k.statusKaryawan === "PKWT"
                            ? "info"
                            : k.statusKaryawan === "PROBATION"
                            ? "warning"
                            : "destructive"
                        }
                      >
                        {formatStatusKaryawan(k.statusKaryawan)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {formatTanggal(k.tanggalMasuk)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/karyawan/${k.id}`}
                        className="inline-flex items-center gap-1 text-primary hover:text-primary/80 font-medium p-1 hover:bg-slate-100 rounded"
                        title="Lihat Detail Profil"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-t border-border bg-slate-50 text-[11px] text-muted-foreground flex justify-between items-center">
          <span>Menampilkan {karyawanList.length} karyawan</span>
        </div>
      </div>
    </div>
  );
}
