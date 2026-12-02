import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hitungHariKerjaEfektif, cekBentrokCuti } from "@/lib/calculations";
import { catatAuditLog } from "@/lib/audit-log";

const pengajuanCutiSchema = z.object({
  jenisCutiId: z.string().min(1, "Jenis cuti wajib dipilih"),
  tanggalMulai: z.string(), // YYYY-MM-DD
  tanggalSelesai: z.string(), // YYYY-MM-DD
  alasan: z.string().min(3, "Alasan pengajuan cuti minimal 3 karakter"),
});

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();

    const parseResult = pengajuanCutiSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.errors[0]?.message ?? "Data pengajuan tidak valid" },
        { status: 400 }
      );
    }

    const { jenisCutiId, tanggalMulai, tanggalSelesai, alasan } = parseResult.data;
    const tglMulai = new Date(tanggalMulai);
    const tglSelesai = new Date(tanggalSelesai);

    if (tglSelesai < tglMulai) {
      return NextResponse.json(
        { error: "Tanggal selesai tidak boleh sebelum tanggal mulai" },
        { status: 400 }
      );
    }

    // Ambil daftar libur nasional tahun berjalan
    const tahun = tglMulai.getFullYear();
    const hariLiburList = await prisma.hariLibur.findMany({
      where: { tahun },
    });
    const liburSet = new Set(
      hariLiburList.map((h) => h.tanggal.toISOString().split("T")[0])
    );

    // Hitung hari kerja efektif
    const hariKerja = hitungHariKerjaEfektif(tglMulai, tglSelesai, liburSet);

    if (hariKerja <= 0) {
      return NextResponse.json(
        { error: "Rentang tanggal yang dipilih tidak memuat hari kerja (jatuh pada akhir pekan/hari libur)" },
        { status: 400 }
      );
    }

    // Cek bentrok cuti yang sedang aktif (PENDING, DISETUJUI_ATASAN, DISETUJUI_HR)
    const existingCuti = await prisma.pengajuanCuti.findMany({
      where: {
        karyawanId: session.karyawanId,
        status: { in: ["PENDING", "DISETUJUI_ATASAN", "DISETUJUI_HR"] },
      },
      select: { tanggalMulai: true, tanggalSelesai: true },
    });

    if (cekBentrokCuti(tglMulai, tglSelesai, existingCuti)) {
      return NextResponse.json(
        { error: "Tanggal cuti yang diajukan bentrok dengan pengajuan cuti yang sudah ada" },
        { status: 400 }
      );
    }

    // Cek kuota saldo cuti
    const jenisCuti = await prisma.jenisCuti.findUnique({ where: { id: jenisCutiId } });
    if (!jenisCuti) {
      return NextResponse.json({ error: "Jenis cuti tidak ditemukan" }, { status: 404 });
    }

    let saldo = null;
    if (jenisCuti.potongKuota) {
      saldo = await prisma.saldoCuti.findFirst({
        where: {
          karyawanId: session.karyawanId,
          jenisCutiId,
          tahun,
        },
      });

      if (!saldo) {
        return NextResponse.json(
          { error: "Saldo cuti untuk tahun ini belum diinisialisasi. Hubungi HR." },
          { status: 400 }
        );
      }

      const sisaSaldo = saldo.kuota + saldo.carryOver - saldo.terpakai - saldo.pending;
      if (hariKerja > sisaSaldo) {
        return NextResponse.json(
          { error: `Saldo cuti Anda tidak mencukupi (Tersisa ${sisaSaldo} hari, diajukan ${hariKerja} hari)` },
          { status: 400 }
        );
      }
    }

    // Simpan pengajuan cuti
    const pengajuan = await prisma.pengajuanCuti.create({
      data: {
        karyawanId: session.karyawanId,
        jenisCutiId,
        tanggalMulai: tglMulai,
        tanggalSelesai: tglSelesai,
        jumlahHariKerja: hariKerja,
        alasan,
        status: "PENDING",
      },
    });

    // Update pending balance jika potong kuota
    if (saldo) {
      await prisma.saldoCuti.update({
        where: { id: saldo.id },
        data: { pending: saldo.pending + hariKerja },
      });
    }

    // Catat audit log
    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "APPROVAL_CUTI",
      targetId: pengajuan.id,
      targetTipe: "PengajuanCuti",
      aksi: `Mengajukan cuti ${jenisCuti.nama} selama ${hariKerja} hari kerja`,
    });

    return NextResponse.json({
      success: true,
      message: `Pengajuan cuti berhasil dikirim (${hariKerja} hari kerja)`,
      pengajuan,
    });
  } catch (error) {
    console.error("Ajukan cuti error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat mengajukan cuti" },
      { status: 500 }
    );
  }
}
