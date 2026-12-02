import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireManagerOrAdmin } from "@/lib/auth";
import { catatAuditLog } from "@/lib/audit-log";

const persetujuanSchema = z.object({
  aksi: z.enum(["SETUJU", "TOLAK"]),
  alasanTolak: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireManagerOrAdmin();
    const { id } = await params;

    const body = await req.json();
    const parseResult = persetujuanSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({ error: "Input aksi tidak valid" }, { status: 400 });
    }

    const { aksi, alasanTolak } = parseResult.data;

    const pengajuan = await prisma.pengajuanCuti.findUnique({
      where: { id },
      include: {
        karyawan: true,
        jenisCuti: true,
      },
    });

    if (!pengajuan) {
      return NextResponse.json({ error: "Data pengajuan cuti tidak ditemukan" }, { status: 404 });
    }

    // Tidak boleh menyetujui milik sendiri
    if (pengajuan.karyawanId === session.karyawanId) {
      return NextResponse.json(
        { error: "Anda tidak diizinkan menyetujui pengajuan cuti milik sendiri" },
        { status: 403 }
      );
    }

    const isAdmin = session.role === "ADMIN_HR";
    const now = new Date();
    const tahun = pengajuan.tanggalMulai.getFullYear();

    if (aksi === "SETUJU") {
      let statusBaru = pengajuan.status;
      let updatePayload: Record<string, unknown> = {};

      if (session.role === "MANAGER" && !isAdmin) {
        // Manager hanya bisa menyetujui tahap 1
        statusBaru = "DISETUJUI_ATASAN";
        updatePayload = {
          status: statusBaru,
          disetujuiAtasanOleh: session.karyawanId,
          waktuSetujuAtasan: now,
        };
      } else {
        // Admin HR (atau bypass manager jika HR langsung setujui)
        statusBaru = "DISETUJUI_HR";
        updatePayload = {
          status: statusBaru,
          disetujuiHrOleh: session.karyawanId,
          waktuSetujuHr: now,
        };

        // Jika potong kuota, pindahkan dari pending ke terpakai
        if (pengajuan.jenisCuti.potongKuota) {
          const saldo = await prisma.saldoCuti.findFirst({
            where: {
              karyawanId: pengajuan.karyawanId,
              jenisCutiId: pengajuan.jenisCutiId,
              tahun,
            },
          });

          if (saldo) {
            await prisma.saldoCuti.update({
              where: { id: saldo.id },
              data: {
                pending: Math.max(0, saldo.pending - pengajuan.jumlahHariKerja),
                terpakai: saldo.terpakai + pengajuan.jumlahHariKerja,
              },
            });
          }
        }
      }

      await prisma.pengajuanCuti.update({
        where: { id: pengajuan.id },
        data: updatePayload,
      });

      await catatAuditLog({
        karyawanId: session.karyawanId,
        tipeLog: "APPROVAL_CUTI",
        targetId: pengajuan.id,
        targetTipe: "PengajuanCuti",
        aksi: `Menyetujui cuti ${pengajuan.karyawan.namaLengkap} (${statusBaru})`,
      });

      return NextResponse.json({
        success: true,
        message: `Pengajuan cuti berhasil disetujui (${statusBaru})`,
      });
    } else {
      // TOLAK
      await prisma.pengajuanCuti.update({
        where: { id: pengajuan.id },
        data: {
          status: "DITOLAK",
          ditolakOleh: session.karyawanId,
          alasanTolak: alasanTolak ?? "Ditolak oleh atasan / HR",
          waktuTolak: now,
        },
      });

      // Kembalikan pending balance jika potong kuota
      if (pengajuan.jenisCuti.potongKuota) {
        const saldo = await prisma.saldoCuti.findFirst({
          where: {
            karyawanId: pengajuan.karyawanId,
            jenisCutiId: pengajuan.jenisCutiId,
            tahun,
          },
        });

        if (saldo) {
          await prisma.saldoCuti.update({
            where: { id: saldo.id },
            data: {
              pending: Math.max(0, saldo.pending - pengajuan.jumlahHariKerja),
            },
          });
        }
      }

      await catatAuditLog({
        karyawanId: session.karyawanId,
        tipeLog: "APPROVAL_CUTI",
        targetId: pengajuan.id,
        targetTipe: "PengajuanCuti",
        aksi: `Menolak pengajuan cuti ${pengajuan.karyawan.namaLengkap}: ${alasanTolak ?? "-"}`,
      });

      return NextResponse.json({
        success: true,
        message: "Pengajuan cuti telah ditolak",
      });
    }
  } catch (error) {
    console.error("Persetujuan cuti error:", error);
    return NextResponse.json(
      { error: "Gagal memproses persetujuan cuti" },
      { status: 500 }
    );
  }
}
