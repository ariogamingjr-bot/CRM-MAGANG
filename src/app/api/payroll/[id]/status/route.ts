import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import { catatAuditLog } from "@/lib/audit-log";

const statusSchema = z.object({
  status: z.enum(["DRAFT", "DIREVIEW", "FINAL", "DIBAYAR"]),
  alasanDibuka: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminHR();
    const { id } = await params;

    const body = await req.json();
    const parseResult = statusSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    }

    const { status, alasanDibuka } = parseResult.data;

    const periode = await prisma.periodePayroll.findUnique({
      where: { id },
    });

    if (!periode) {
      return NextResponse.json({ error: "Periode payroll tidak ditemukan" }, { status: 404 });
    }

    // Jika membuka kembali status yang sudah FINAL
    if (periode.status === "FINAL" && (status === "DRAFT" || status === "DIREVIEW")) {
      if (!alasanDibuka || alasanDibuka.trim().length < 5) {
        return NextResponse.json(
          { error: "Alasan membuka kembali payroll FINAL wajib diisi (minimal 5 karakter)" },
          { status: 400 }
        );
      }

      const updated = await prisma.periodePayroll.update({
        where: { id },
        data: {
          status,
          alasanDibuka,
          dibukiOleh: session.namaLengkap,
          waktuDibuka: new Date(),
        },
      });

      await catatAuditLog({
        karyawanId: session.karyawanId,
        tipeLog: "PAYROLL_DIBUKA",
        targetId: periode.id,
        targetTipe: "PeriodePayroll",
        aksi: `Membuka kembali payroll FINAL ${periode.nama} dengan alasan: "${alasanDibuka}"`,
      });

      return NextResponse.json({ success: true, periode: updated });
    }

    // Update status normal
    const updated = await prisma.periodePayroll.update({
      where: { id },
      data: { status },
    });

    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "GAJI_KARYAWAN",
      targetId: periode.id,
      targetTipe: "PeriodePayroll",
      aksi: `Mengubah status periode payroll ${periode.nama} menjadi ${status}`,
    });

    return NextResponse.json({ success: true, periode: updated });
  } catch (error) {
    console.error("Update status payroll error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status payroll" },
      { status: 500 }
    );
  }
}
