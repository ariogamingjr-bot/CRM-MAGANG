import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";
import {
  hitungBpjs,
  hitungUpahLembur,
  hitungPPh21,
  getKategoriTER,
  type TarifTER,
  type TarifProgresif,
} from "@/lib/calculations";
import { catatAuditLog } from "@/lib/audit-log";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminHR();
    const { id } = await params;

    const periode = await prisma.periodePayroll.findUnique({
      where: { id },
    });

    if (!periode) {
      return NextResponse.json({ error: "Periode payroll tidak ditemukan" }, { status: 404 });
    }

    if (periode.status === "FINAL" || periode.status === "DIBAYAR") {
      return NextResponse.json(
        { error: "Periode payroll yang sudah FINAL tidak dapat dikalkulasi ulang" },
        { status: 400 }
      );
    }

    // Ambil pengaturan payroll
    const pengaturan = (await prisma.pengaturanPayroll.findUnique({
      where: { tahun: periode.tahun },
    })) ?? {
      pembaginGajiHarian: 25,
      bpjsKesPersenKaryawan: 0.01,
      bpjsKesPersenPerusahaan: 0.04,
      bpjsKesBatasUpah: 12000000,
      bpjsJhtPersenKaryawan: 0.02,
      bpjsJhtPersenPerusahaan: 0.037,
      bpjsJpPersenKaryawan: 0.01,
      bpjsJpPersenPerusahaan: 0.02,
      bpjsJpBatasUpah: 10042300,
      bpjsJkmPersenPerusahaan: 0.003,
      potonganKeterlambatanAktif: true,
      potonganPerMenitTerlambat: 2000,
      multiplierLemburHariIstirahatJam1: 2.0,
      multiplierLemburHariIstirahatJamBerikut: 3.0,
    };

    // Ambil tabel TER dan Progresif
    const [terDbList, progresifDbList] = await Promise.all([
      prisma.terTable.findMany({ where: { tahun: periode.tahun } }),
      prisma.tarifProgresifTable.findMany({ where: { tahun: periode.tahun }, orderBy: { batasBawah: "asc" } }),
    ]);

    const terTableMapped: TarifTER[] = terDbList.map((t) => ({
      batasBawah: t.batasBawahPenghasilan,
      batasAtas: t.batasAtasPenghasilan,
      tarif: t.tarifPersen,
    }));

    const progresifTableMapped: TarifProgresif[] = progresifDbList.map((p) => ({
      batasBawah: p.batasBawah,
      batasAtas: p.batasAtas,
      tarif: p.tarifPersen,
    }));

    // Ambil semua karyawan aktif yang punya komponen gaji
    const karyawanList = await prisma.karyawan.findMany({
      where: {
        statusKaryawan: { not: "RESIGN" },
        komponenGaji: { isNot: null },
      },
      include: {
        komponenGaji: true,
        jabatan: true,
        departemen: true,
      },
    });

    const startDate = new Date(Date.UTC(periode.tahun, periode.bulan - 1, 1));
    const endDate = new Date(Date.UTC(periode.tahun, periode.bulan, 0, 23, 59, 59));

    let processedCount = 0;

    for (const k of karyawanList) {
      if (!k.komponenGaji) continue;

      const gp = k.komponenGaji.gajiPokok;
      const tj = k.komponenGaji.tunjanganJabatan;
      const tt = k.komponenGaji.tunjanganTransportasi;
      const upahBulanan = gp + tj + tt;

      // Hitung absensi bulan ini
      const [hariHadir, hariAlpa, totalMenitTerlambat] = await Promise.all([
        prisma.absensi.count({
          where: {
            karyawanId: k.id,
            tanggal: { gte: startDate, lte: endDate },
            statusAbsensi: { in: ["HADIR", "TERLAMBAT"] },
          },
        }),
        prisma.absensi.count({
          where: {
            karyawanId: k.id,
            tanggal: { gte: startDate, lte: endDate },
            statusAbsensi: "ALPA",
          },
        }),
        prisma.absensi.aggregate({
          where: {
            karyawanId: k.id,
            tanggal: { gte: startDate, lte: endDate },
            statusAbsensi: "TERLAMBAT",
          },
          _sum: { menitTerlambat: true },
        }),
      ]);

      const uangMakan = (hariHadir > 0 ? hariHadir : 22) * k.komponenGaji.uangMakanHarian;

      // Hitung lembur yang disetujui bulan ini
      const lemburDisetujui = await prisma.pengajuanLembur.findMany({
        where: {
          karyawanId: k.id,
          tanggal: { gte: startDate, lte: endDate },
          status: "DISETUJUI",
        },
      });

      let totalUpahLembur = 0;
      for (const l of lemburDisetujui) {
        totalUpahLembur += hitungUpahLembur(l.totalMenit, {
          upahBulanan,
          hariKerjaAtauLibur: "KERJA",
        });
      }

      // Potongan
      const gajiHarian = Math.round(upahBulanan / pengaturan.pembaginGajiHarian);
      const potonganAlpa = hariAlpa * gajiHarian;
      const menitTelat = totalMenitTerlambat._sum.menitTerlambat ?? 0;
      const potonganKeterlambatan = pengaturan.potonganKeterlambatanAktif
        ? menitTelat * pengaturan.potonganPerMenitTerlambat
        : 0;

      // BPJS
      const bpjsRes = hitungBpjs(upahBulanan, {
        kesPersenKaryawan: pengaturan.bpjsKesPersenKaryawan,
        kesPersenPerusahaan: pengaturan.bpjsKesPersenPerusahaan,
        kesBatasUpah: pengaturan.bpjsKesBatasUpah,
        jhtPersenKaryawan: pengaturan.bpjsJhtPersenKaryawan,
        jhtPersenPerusahaan: pengaturan.bpjsJhtPersenPerusahaan,
        jpPersenKaryawan: pengaturan.bpjsJpPersenKaryawan,
        jpPersenPerusahaan: pengaturan.bpjsJpPersenPerusahaan,
        jpBatasUpah: pengaturan.bpjsJpBatasUpah,
        jkkPersen: 0.0024,
        jkmPersen: pengaturan.bpjsJkmPersenPerusahaan,
      });

      // PPh 21
      const totalBruto = upahBulanan + uangMakan + totalUpahLembur;
      const kategoriTer = getKategoriTER(
        k.statusPerkawinan,
        k.jumlahTanggungan
      );

      const pph21 = hitungPPh21(totalBruto, {
        terTable: terTableMapped,
        progresifTable: progresifTableMapped,
        ptkp: 54000000,
        kategoriTer,
        bulan: periode.bulan,
      });

      const totalPendapatan = totalBruto;
      const totalPotongan =
        potonganAlpa +
        potonganKeterlambatan +
        bpjsRes.totalPotonganKaryawan +
        pph21 +
        k.komponenGaji.potonganLain;
      const takHomePay = Math.max(0, totalPendapatan - totalPotongan);

      // Upsert Payroll Karyawan
      await prisma.payrollKaryawan.upsert({
        where: {
          periodePayrollId_karyawanId: {
            periodePayrollId: periode.id,
            karyawanId: k.id,
          },
        },
        update: {
          snapshotNama: k.namaLengkap,
          snapshotNik: k.nikKaryawan,
          snapshotJabatan: k.jabatan?.nama,
          snapshotDepartemen: k.departemen?.nama,
          snapshotStatusKawin: k.statusPerkawinan,
          snapshotTanggungan: k.jumlahTanggungan,
          snapshotNamaBank: k.namaBank,
          snapshotNoRekening: k.nomorRekening,
          snapshotNamaPemilik: k.namaPemilikRekening,
          snapshotNoBpjsKes: k.nomorBpjsKesehatan,
          snapshotNoBpjsTK: k.nomorBpjsTK,
          gajiPokok: gp,
          tunjanganJabatan: tj,
          tunjanganTransportasi: tt,
          uangMakan,
          totalLembur: totalUpahLembur,
          potonganKeterlambatan,
          potonganAlpa,
          potonganLain: k.komponenGaji.potonganLain,
          bpjsKesKaryawan: bpjsRes.kesKaryawan,
          bpjsKesPerusahaan: bpjsRes.kesPerusahaan,
          bpjsJhtKaryawan: bpjsRes.jhtKaryawan,
          bpjsJhtPerusahaan: bpjsRes.jhtPerusahaan,
          bpjsJpKaryawan: bpjsRes.jpKaryawan,
          bpjsJpPerusahaan: bpjsRes.jpPerusahaan,
          bpjsJkkPerusahaan: bpjsRes.jkkPerusahaan,
          bpjsJkmPerusahaan: bpjsRes.jkmPerusahaan,
          pphTerutang: pph21,
          hariKerjaEfektif: hariHadir,
          hariKerjaNormal: pengaturan.pembaginGajiHarian,
          totalPendapatan,
          totalPotongan,
          takHomePay,
        },
        create: {
          periodePayrollId: periode.id,
          karyawanId: k.id,
          snapshotNama: k.namaLengkap,
          snapshotNik: k.nikKaryawan,
          snapshotJabatan: k.jabatan?.nama,
          snapshotDepartemen: k.departemen?.nama,
          snapshotStatusKawin: k.statusPerkawinan,
          snapshotTanggungan: k.jumlahTanggungan,
          snapshotNamaBank: k.namaBank,
          snapshotNoRekening: k.nomorRekening,
          snapshotNamaPemilik: k.namaPemilikRekening,
          snapshotNoBpjsKes: k.nomorBpjsKesehatan,
          snapshotNoBpjsTK: k.nomorBpjsTK,
          gajiPokok: gp,
          tunjanganJabatan: tj,
          tunjanganTransportasi: tt,
          uangMakan,
          totalLembur: totalUpahLembur,
          potonganKeterlambatan,
          potonganAlpa,
          potonganLain: k.komponenGaji.potonganLain,
          bpjsKesKaryawan: bpjsRes.kesKaryawan,
          bpjsKesPerusahaan: bpjsRes.kesPerusahaan,
          bpjsJhtKaryawan: bpjsRes.jhtKaryawan,
          bpjsJhtPerusahaan: bpjsRes.jhtPerusahaan,
          bpjsJpKaryawan: bpjsRes.jpKaryawan,
          bpjsJpPerusahaan: bpjsRes.jpPerusahaan,
          bpjsJkkPerusahaan: bpjsRes.jkkPerusahaan,
          bpjsJkmPerusahaan: bpjsRes.jkmPerusahaan,
          pphTerutang: pph21,
          hariKerjaEfektif: hariHadir,
          hariKerjaNormal: pengaturan.pembaginGajiHarian,
          totalPendapatan,
          totalPotongan,
          takHomePay,
        },
      });

      processedCount++;
    }

    // Ubah status ke DIREVIEW jika masih DRAFT
    if (periode.status === "DRAFT") {
      await prisma.periodePayroll.update({
        where: { id: periode.id },
        data: { status: "DIREVIEW" },
      });
    }

    await catatAuditLog({
      karyawanId: session.karyawanId,
      tipeLog: "GAJI_KARYAWAN",
      targetId: periode.id,
      targetTipe: "PeriodePayroll",
      aksi: `Menjalankan kalkulasi payroll periode ${periode.nama} untuk ${processedCount} karyawan`,
    });

    return NextResponse.json({
      success: true,
      message: `Kalkulasi payroll berhasil dihitung untuk ${processedCount} karyawan`,
      processedCount,
    });
  } catch (error) {
    console.error("Kalkulasi payroll error:", error);
    return NextResponse.json(
      { error: "Gagal memproses kalkulasi payroll" },
      { status: 500 }
    );
  }
}
