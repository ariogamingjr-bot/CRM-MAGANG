import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { catatAuditLog } from "@/lib/audit-log";

const periodeSchema = z.object({
  bulan: z.coerce.number().min(1).max(12),
  tahun: z.coerce.number().min(2020).max(2100),
});

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export async function POST(req: Request) {
  try {
    const session = await requireAdminHR();
    const body = await req.json();

    const parseResult = periodeSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({ error: "Bulan atau tahun tidak valid" }, { status: 400 });
    }

    const { bulan, tahun } = parseResult.data;
    const nama = `${NAMA_BULAN[bulan - 1]} ${tahun}`;

    const existing = await prisma.periodePayroll.findUnique({
      where: { bulan_tahun: { bulan, tahun } },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Periode payroll ${nama} sudah pernah dibuat` },
        { status: 409 }
      );
    }

    const periode = await prisma.periodePayroll.create({
      data: {
        bulan,
        tahun,
        nama,
        status: "DRAFT",
      },
    });

    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "PAYROLL_DIBUKA",
      targetId: periode.id,
      targetTipe: "PeriodePayroll",
      aksi: `Membuat periode payroll baru: ${nama}`,
    });

    return NextResponse.json({ success: true, periode });
  } catch (error) {
    console.error("Buat periode payroll error:", error);
    return NextResponse.json(
      { error: "Gagal membuat periode payroll" },
      { status: 500 }
    );
  }
}
