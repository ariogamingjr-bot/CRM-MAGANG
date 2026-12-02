import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { catatAuditLog } from "@/lib/audit-log";
import bcrypt from "bcryptjs";

const tambahKaryawanSchema = z.object({
  namaLengkap: z.string().min(2, "Nama minimal 2 karakter"),
  nikKtp: z.string().length(16, "NIK KTP harus 16 digit"),
  npwp: z.string().optional().nullable(),
  email: z.string().email("Format email tidak valid").toLowerCase().trim(),
  tempatLahir: z.string().min(1, "Tempat lahir wajib diisi"),
  tanggalLahir: z.string(), // ISO String
  jenisKelamin: z.enum(["LAKI_LAKI", "PEREMPUAN"]),
  agama: z.enum(["ISLAM", "KRISTEN_PROTESTAN", "KRISTEN_KATOLIK", "HINDU", "BUDDHA", "KONGHUCU"]),
  statusPerkawinan: z.enum(["BELUM_KAWIN", "KAWIN", "CERAI_HIDUP", "CERAI_MATI"]),
  jumlahTanggungan: z.coerce.number().min(0).max(3),
  alamat: z.string().min(5, "Alamat domisili wajib diisi"),
  nomorHp: z.string().min(9, "Nomor HP tidak valid"),
  namaKontakDarurat: z.string().min(2, "Nama kontak darurat wajib diisi"),
  hubunganKontakDarurat: z.string().min(2, "Hubungan kontak darurat wajib diisi"),
  nomorHpKontakDarurat: z.string().min(9, "Nomor HP kontak darurat tidak valid"),
  namaBank: z.string().optional().nullable(),
  nomorRekening: z.string().optional().nullable(),
  namaPemilikRekening: z.string().optional().nullable(),
  departemenId: z.string().min(1, "Departemen wajib dipilih"),
  jabatanId: z.string().min(1, "Jabatan wajib dipilih"),
  lokasiKantorId: z.string().optional().nullable(),
  atasanId: z.string().optional().nullable(),
  tanggalMasuk: z.string(),
  statusKaryawan: z.enum(["PROBATION", "PKWT", "PKWTT"]),
  tanggalMulaiKontrak: z.string().optional().nullable(),
  tanggalBerakhirKontrak: z.string().optional().nullable(),
  gajiPokok: z.coerce.number().min(0),
  tunjanganJabatan: z.coerce.number().min(0).default(0),
  tunjanganTransportasi: z.coerce.number().min(0).default(0),
  uangMakanHarian: z.coerce.number().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    const session = await requireAdminHR();
    const body = await req.json();

    const parseResult = tambahKaryawanSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.errors[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const data = parseResult.data;

    // Cek duplikasi email atau NIK KTP
    const existing = await prisma.karyawan.findFirst({
      where: {
        OR: [{ email: data.email }, { nikKtp: data.nikKtp }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Email atau NIK KTP sudah terdaftar di sistem" },
        { status: 409 }
      );
    }

    // Auto-generate NIK: EMP-YYYY-NNNN
    const tahunSekarang = new Date().getFullYear();
    const countTahunIni = await prisma.karyawan.count({
      where: {
        nikKaryawan: { startsWith: `EMP-${tahunSekarang}-` },
      },
    });
    const nextNomor = String(countTahunIni + 1).padStart(4, "0");
    const nikKaryawan = `EMP-${tahunSekarang}-${nextNomor}`;

    // Hash default password
    // Password awal member agar mudah dibagikan oleh Admin HR.
    // Member tetap diwajibkan mengganti password saat login pertama.
    const defaultPassword = "Karyawan@123";
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const lokasi = data.lokasiKantorId
      ? data.lokasiKantorId
      : (await prisma.lokasiKantor.findFirst())?.id;

    const karyawanBaru = await prisma.karyawan.create({
      data: {
        nikKaryawan,
        namaLengkap: data.namaLengkap,
        nikKtp: data.nikKtp,
        npwp: data.npwp,
        tempatLahir: data.tempatLahir,
        tanggalLahir: new Date(data.tanggalLahir),
        jenisKelamin: data.jenisKelamin,
        agama: data.agama,
        statusPerkawinan: data.statusPerkawinan,
        jumlahTanggungan: data.jumlahTanggungan,
        alamat: data.alamat,
        nomorHp: data.nomorHp,
        email: data.email,
        namaKontakDarurat: data.namaKontakDarurat,
        hubunganKontakDarurat: data.hubunganKontakDarurat,
        nomorHpKontakDarurat: data.nomorHpKontakDarurat,
        namaBank: data.namaBank,
        nomorRekening: data.nomorRekening,
        namaPemilikRekening: data.namaPemilikRekening,
        departemenId: data.departemenId,
        jabatanId: data.jabatanId,
        lokasiKantorId: lokasi,
        atasanId: data.atasanId || null,
        tanggalMasuk: new Date(data.tanggalMasuk),
        statusKaryawan: data.statusKaryawan,
        tanggalMulaiKontrak: data.tanggalMulaiKontrak ? new Date(data.tanggalMulaiKontrak) : null,
        tanggalBerakhirKontrak: data.tanggalBerakhirKontrak ? new Date(data.tanggalBerakhirKontrak) : null,
        akun: {
          create: {
            email: data.email,
            passwordHash,
            role: "KARYAWAN",
            aktif: true,
            harusGantiPassword: true,
          },
        },
        komponenGaji: {
          create: {
            gajiPokok: data.gajiPokok,
            tunjanganJabatan: data.tunjanganJabatan,
            tunjanganTransportasi: data.tunjanganTransportasi,
            uangMakanHarian: data.uangMakanHarian,
          },
        },
      },
    });

    // Inisialisasi saldo cuti tahun berjalan
    const jenisCutiTahunan = await prisma.jenisCuti.findUnique({ where: { kode: "CT" } });
    if (jenisCutiTahunan) {
      await prisma.saldoCuti.create({
        data: {
          karyawanId: karyawanBaru.id,
          jenisCutiId: jenisCutiTahunan.id,
          tahun: tahunSekarang,
          kuota: 12,
          terpakai: 0,
          pending: 0,
        },
      });
    }

    // Catat Audit Log
    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "DATA_KARYAWAN",
      targetId: karyawanBaru.id,
      targetTipe: "Karyawan",
      aksi: `Menambahkan karyawan baru: ${karyawanBaru.namaLengkap} (${nikKaryawan})`,
    });

    return NextResponse.json({
      success: true,
      karyawan: karyawanBaru,
      defaultPassword,
    });
  } catch (error) {
    console.error("Tambah karyawan error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat menyimpan data karyawan" },
      { status: 500 }
    );
  }
}
