import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { TambahKaryawanForm } from "./form";

export default async function TambahKaryawanPage() {
  await requireAdminHR();

  const [departemenList, jabatanList, atasanList] = await Promise.all([
    prisma.departemen.findMany({ orderBy: { nama: "asc" } }),
    prisma.jabatan.findMany({ orderBy: { level: "desc" } }),
    prisma.karyawan.findMany({
      where: {
        statusKaryawan: { not: "RESIGN" },
        jabatan: { level: { gte: 2 } }, // Supervisor / Manager
      },
      select: {
        id: true,
        namaLengkap: true,
        jabatan: { select: { nama: true } },
      },
      orderBy: { namaLengkap: "asc" },
    }),
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Tambah Karyawan Baru
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Daftarkan karyawan baru ke sistem HRIS. NIK dan akun login akan dibuat otomatis.
        </p>
      </div>

      <TambahKaryawanForm
        departemenList={departemenList}
        jabatanList={jabatanList}
        atasanList={atasanList}
      />
    </div>
  );
}
