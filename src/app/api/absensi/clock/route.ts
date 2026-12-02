import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hitungJarakHaversine, dalamGeofence, hitungMenitTerlambat } from "@/lib/calculations";
import { catatAuditLog } from "@/lib/audit-log";

const clockSchema = z.object({
  tipe: z.enum(["CLOCK_IN", "CLOCK_OUT"]),
  latitude: z.number(),
  longitude: z.number(),
  foto: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();

    const parseResult = clockSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Koordinat GPS diperlukan untuk presensi" },
        { status: 400 }
      );
    }

    const { tipe, latitude, longitude, foto } = parseResult.data;
    const now = new Date();
    // Tanggal tanpa jam
    const tanggalHariIni = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

    // Ambil data kantor
    const karyawan = await prisma.karyawan.findUnique({
      where: { id: session.karyawanId },
      include: { lokasiKantor: true },
    });

    if (!karyawan) {
      return NextResponse.json({ error: "Data karyawan tidak ditemukan" }, { status: 404 });
    }

    const kantor = karyawan.lokasiKantor ?? (await prisma.lokasiKantor.findFirst());
    const latKantor = kantor?.latitude ?? -6.208763;
    const lonKantor = kantor?.longitude ?? 106.845599;
    const radius = kantor?.radiusGeofence ?? 200; // meter

    const jarak = Math.round(hitungJarakHaversine(latitude, longitude, latKantor, lonKantor));
    const isDiLuarArea = jarak > radius;

    // Shift default
    const shiftPagi = await prisma.masterShift.findFirst({
      where: { nama: "Shift Pagi" },
    }) ?? {
      jamMasuk: "08:00",
      jamKeluar: "17:00",
      toleransiTerlambat: 15,
      melewatiTengahMalam: false,
    };

    if (tipe === "CLOCK_IN") {
      // Cek apakah sudah pernah clock in hari ini
      const existing = await prisma.absensi.findUnique({
        where: {
          karyawanId_tanggal: {
            karyawanId: karyawan.id,
            tanggal: tanggalHariIni,
          },
        },
      });

      if (existing?.waktuClockIn) {
        return NextResponse.json(
          { error: "Anda sudah melakukan Clock-In untuk hari ini" },
          { status: 400 }
        );
      }

      const menitTerlambat = hitungMenitTerlambat(now, {
        jamMasuk: shiftPagi.jamMasuk,
        jamKeluar: shiftPagi.jamKeluar,
        toleransiMenit: shiftPagi.toleransiTerlambat,
        melewatiTengahMalam: shiftPagi.melewatiTengahMalam,
      });

      const statusAbsensi = menitTerlambat > 0 ? "TERLAMBAT" : "HADIR";

      const absensi = await prisma.absensi.upsert({
        where: {
          karyawanId_tanggal: {
            karyawanId: karyawan.id,
            tanggal: tanggalHariIni,
          },
        },
        update: {
          waktuClockIn: now,
          latitudeClockIn: latitude,
          longitudeClockIn: longitude,
          jarakClockIn: jarak,
          diLuarAreaClockIn: isDiLuarArea,
          statusAbsensi,
          menitTerlambat,
          fotoClockIn: foto ? "selfie_clockin.jpg" : null,
        },
        create: {
          karyawanId: karyawan.id,
          lokasiKantorId: kantor?.id,
          tanggal: tanggalHariIni,
          waktuClockIn: now,
          latitudeClockIn: latitude,
          longitudeClockIn: longitude,
          jarakClockIn: jarak,
          diLuarAreaClockIn: isDiLuarArea,
          statusAbsensi,
          menitTerlambat,
          fotoClockIn: foto ? "selfie_clockin.jpg" : null,
        },
      });

      if (isDiLuarArea) {
        await catatAuditLog({
          karyawanId: karyawan.id,
          tipeLog: "KOREKSI_ABSENSI",
          targetId: absensi.id,
          targetTipe: "Absensi",
          aksi: `Clock-In di luar radius kantor (${jarak} meter dari kantor)`,
        });
      }

      return NextResponse.json({
        success: true,
        message: isDiLuarArea
          ? `Clock-In berhasil dicatat (Peringatan: Berada ${jarak}m di luar area kantor)`
          : `Clock-In berhasil (${jarak}m dari kantor)`,
        absensi,
        jarak,
        diLuarArea: isDiLuarArea,
        statusAbsensi,
      });
    } else {
      // CLOCK_OUT
      const existing = await prisma.absensi.findUnique({
        where: {
          karyawanId_tanggal: {
            karyawanId: karyawan.id,
            tanggal: tanggalHariIni,
          },
        },
      });

      if (!existing || !existing.waktuClockIn) {
        return NextResponse.json(
          { error: "Anda belum melakukan Clock-In hari ini" },
          { status: 400 }
        );
      }

      if (existing.waktuClockOut) {
        return NextResponse.json(
          { error: "Anda sudah melakukan Clock-Out untuk hari ini" },
          { status: 400 }
        );
      }

      // Hitung total jam kerja
      const durasiMs = now.getTime() - new Date(existing.waktuClockIn).getTime();
      const totalJamKerja = Math.round((durasiMs / (1000 * 60 * 60)) * 10) / 10;

      const updated = await prisma.absensi.update({
        where: { id: existing.id },
        data: {
          waktuClockOut: now,
          latitudeClockOut: latitude,
          longitudeClockOut: longitude,
          jarakClockOut: jarak,
          diLuarAreaClockOut: isDiLuarArea,
          totalJamKerja,
          fotoClockOut: foto ? "selfie_clockout.jpg" : null,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Clock-Out berhasil dicatat. Total jam kerja: ${totalJamKerja} jam`,
        absensi: updated,
        totalJamKerja,
      });
    }
  } catch (error) {
    console.error("Presensi clock error:", error);
    return NextResponse.json(
      { error: "Gagal memproses presensi kehadiran" },
      { status: 500 }
    );
  }
}
