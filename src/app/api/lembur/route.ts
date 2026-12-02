import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { catatAuditLog } from "@/lib/audit-log";

const lemburSchema = z.object({
  tanggal: z.string(), // YYYY-MM-DD
  jamMulai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam mulai harus HH:mm"),
  jamSelesai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam selesai harus HH:mm"),
  alasan: z.string().min(3, "Alasan lembur wajib diisi"),
});

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();

    const parseResult = lemburSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.errors[0]?.message ?? "Input lembur tidak valid" },
        { status: 400 }
      );
    }

    const { tanggal, jamMulai, jamSelesai, alasan } = parseResult.data;

    // Hitung total menit lembur
    const [jamM, menM] = jamMulai.split(":").map(Number);
    const [jamS, menS] = jamSelesai.split(":").map(Number);

    let mulaiMenit = jamM * 60 + menM;
    let selesaiMenit = jamS * 60 + menS;

    if (selesaiMenit <= mulaiMenit) {
      selesaiMenit += 24 * 60; // Melewati tengah malam
    }

    const totalMenit = selesaiMenit - mulaiMenit;
    if (totalMenit < 30) {
      return NextResponse.json(
        { error: "Durasi lembur minimal 30 menit" },
        { status: 400 }
      );
    }

    const lembur = await prisma.pengajuanLembur.create({
      data: {
        karyawanId: session.karyawanId,
        tanggal: new Date(tanggal),
        jamMulai,
        jamSelesai,
        totalMenit,
        alasan,
        status: "PENDING",
      },
    });

    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "APPROVAL_LEMBUR",
      targetId: lembur.id,
      targetTipe: "PengajuanLembur",
      aksi: `Mengajukan lembur ${Math.round(totalMenit / 60)} jam pada tanggal ${tanggal}`,
    });

    return NextResponse.json({
      success: true,
      message: "Pengajuan lembur berhasil diajukan",
      lembur,
    });
  } catch (error) {
    console.error("Lembur error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pengajuan lembur" },
      { status: 500 }
    );
  }
}
