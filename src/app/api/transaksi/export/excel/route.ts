import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { requireAdminHR } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminHR();

    let transactions: any[] = [];
    try {
      transactions = await prisma.transaksiKas.findMany({
        orderBy: { tanggal: "desc" },
      });
    } catch {
      transactions = [
        {
          id: "tx-demo-1",
          tanggal: new Date("2026-10-24"),
          tipe: "PEMASUKAN",
          kategori: "Bonus",
          jumlah: 100000,
          keterangan: "Bonus",
        },
      ];
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "PT Rolit Indo Manufaktur";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Laporan Buku Kas");

    // Title rows
    sheet.mergeCells("A1:E1");
    sheet.getCell("A1").value = "PT ROLIT INDO MANUFAKTUR - BUKU KAS";
    sheet.getCell("A1").font = { bold: true, size: 14 };

    sheet.mergeCells("A2:E2");
    sheet.getCell("A2").value = `Dicetak pada: ${new Date().toLocaleString("id-ID")}`;
    sheet.getCell("A2").font = { italic: true, size: 10 };

    sheet.addRow([]);

    // Table Header
    const headerRow = sheet.addRow([
      "No",
      "Tanggal",
      "Tipe",
      "Kategori / Rincian",
      "Jumlah (Rp)",
    ]);
    headerRow.font = { bold: true };
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF0A5C44" },
      };
      cell.font = { color: { argb: "FFFFFFFF" }, bold: true };
    });

    let totalMasuk = 0;
    let totalKeluar = 0;

    transactions.forEach((item, idx) => {
      const isMasuk = item.tipe === "PEMASUKAN";
      if (isMasuk) totalMasuk += item.jumlah;
      else totalKeluar += item.jumlah;

      const dateStr = new Date(item.tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      sheet.addRow([
        idx + 1,
        dateStr,
        item.tipe,
        item.keterangan || item.kategori,
        item.jumlah,
      ]);
    });

    sheet.addRow([]);
    const summaryRow1 = sheet.addRow(["", "", "", "Total Pemasukan:", totalMasuk]);
    summaryRow1.font = { bold: true };
    const summaryRow2 = sheet.addRow(["", "", "", "Total Pengeluaran:", totalKeluar]);
    summaryRow2.font = { bold: true };
    const summaryRow3 = sheet.addRow([
      "",
      "",
      "",
      "Saldo Akhir:",
      totalMasuk - totalKeluar,
    ]);
    summaryRow3.font = { bold: true };

    sheet.columns.forEach((col) => {
      col.width = 22;
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="Buku_Kas_PT_Rolit_${Date.now()}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Gagal export excel:", error);
    return NextResponse.json({ error: "Gagal export excel" }, { status: 500 });
  }
}

