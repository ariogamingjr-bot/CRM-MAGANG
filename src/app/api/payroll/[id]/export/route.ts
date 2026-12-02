import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminHR();
    const { id } = await params;

    const periode = await prisma.periodePayroll.findUnique({
      where: { id },
      include: {
        payrollKaryawan: {
          orderBy: { snapshotNama: "asc" },
        },
      },
    });

    if (!periode) {
      return NextResponse.json({ error: "Periode payroll tidak ditemukan" }, { status: 404 });
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "HRIS Kantor Indonesia";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(`Payroll ${periode.nama}`);

    // Kolom Header
    worksheet.columns = [
      { header: "No", key: "no", width: 6 },
      { header: "NIK", key: "nik", width: 15 },
      { header: "Nama Lengkap", key: "nama", width: 25 },
      { header: "Departemen", key: "dept", width: 20 },
      { header: "Jabatan", key: "jab", width: 20 },
      { header: "Nama Bank", key: "bank", width: 12 },
      { header: "No. Rekening", key: "norek", width: 18 },
      { header: "Atas Nama", key: "an", width: 22 },
      { header: "Gaji Pokok", key: "gp", width: 15 },
      { header: "Tunj. Jabatan", key: "tj", width: 15 },
      { header: "Tunj. Transport", key: "tt", width: 15 },
      { header: "Uang Makan", key: "um", width: 15 },
      { header: "Lembur", key: "lembur", width: 15 },
      { header: "Total Pendapatan", key: "bruto", width: 18 },
      { header: "BPJS Kes (1%)", key: "bpjsKes", width: 15 },
      { header: "BPJS JHT (2%)", key: "bpjsJht", width: 15 },
      { header: "BPJS JP (1%)", key: "bpjsJp", width: 15 },
      { header: "PPh 21", key: "pph", width: 15 },
      { header: "Pot. Alpa", key: "potAlpa", width: 15 },
      { header: "Pot. Telat", key: "potTelat", width: 15 },
      { header: "Total Potongan", key: "totPot", width: 18 },
      { header: "Take Home Pay", key: "thp", width: 20 },
    ];

    // Format Header Style
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0F172A" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };

    // Isi Baris Data
    periode.payrollKaryawan.forEach((p, idx) => {
      worksheet.addRow({
        no: idx + 1,
        nik: p.snapshotNik,
        nama: p.snapshotNama,
        dept: p.snapshotDepartemen ?? "-",
        jab: p.snapshotJabatan ?? "-",
        bank: p.snapshotNamaBank ?? "-",
        norek: p.snapshotNoRekening ?? "-",
        an: p.snapshotNamaPemilik ?? "-",
        gp: p.gajiPokok,
        tj: p.tunjanganJabatan,
        tt: p.tunjanganTransportasi,
        um: p.uangMakan,
        lembur: p.totalLembur,
        bruto: p.totalPendapatan,
        bpjsKes: p.bpjsKesKaryawan,
        bpjsJht: p.bpjsJhtKaryawan,
        bpjsJp: p.bpjsJpKaryawan,
        pph: p.pphTerutang,
        potAlpa: p.potonganAlpa,
        potTelat: p.potonganKeterlambatan,
        totPot: p.totalPotongan,
        thp: p.takHomePay,
      });
    });

    // Format Angka Rupiah untuk kolom numerik (9 sampai 22)
    for (let rowIdx = 2; rowIdx <= periode.payrollKaryawan.length + 1; rowIdx++) {
      const row = worksheet.getRow(rowIdx);
      for (let colIdx = 9; colIdx <= 22; colIdx++) {
        row.getCell(colIdx).numFmt = '#,##0';
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `Rekap_Payroll_${periode.nama.replace(/\s+/g, "_")}.xlsx`;

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Ekspor payroll Excel error:", error);
    return NextResponse.json(
      { error: "Gagal membuat berkas Excel rekap payroll" },
      { status: 500 }
    );
  }
}
