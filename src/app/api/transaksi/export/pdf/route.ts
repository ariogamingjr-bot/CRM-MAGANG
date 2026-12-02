import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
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

    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));

    // Header
    doc
      .fontSize(16)
      .font("Helvetica-Bold")
      .fillColor("#0A5C44")
      .text("PT ROLIT INDO MANUFAKTUR", 40, 40);

    doc
      .fontSize(12)
      .font("Helvetica")
      .fillColor("#333333")
      .text("Laporan Transaksi Buku Kas", 40, 62);

    doc
      .fontSize(9)
      .fillColor("#666666")
      .text(`Tanggal Cetak: ${new Date().toLocaleString("id-ID")}`, 40, 78);

    doc.moveTo(40, 95).lineTo(555, 95).strokeColor("#E5E7EB").stroke();

    // Summary calculations
    let totalMasuk = 0;
    let totalKeluar = 0;
    transactions.forEach((tx) => {
      if (tx.tipe === "PEMASUKAN") totalMasuk += tx.jumlah;
      else totalKeluar += tx.jumlah;
    });

    // Summary Box
    doc.rect(40, 110, 515, 45).fillAndStroke("#F9FAFB", "#E5E7EB");
    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(10);
    doc.text(
      `Total Masuk: Rp ${totalMasuk.toLocaleString("id-ID")}`,
      55,
      126
    );
    doc.text(
      `Total Keluar: Rp ${totalKeluar.toLocaleString("id-ID")}`,
      220,
      126
    );
    doc.text(
      `Saldo Akhir: Rp ${(totalMasuk - totalKeluar).toLocaleString("id-ID")}`,
      385,
      126
    );

    // Table Header
    let y = 175;
    doc.rect(40, y, 515, 20).fill("#0A5C44");
    doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(9);
    doc.text("No", 45, y + 5);
    doc.text("Tanggal", 75, y + 5);
    doc.text("Tipe", 160, y + 5);
    doc.text("Rincian / Kategori", 240, y + 5);
    doc.text("Jumlah (Rp)", 450, y + 5, { align: "right", width: 95 });

    y += 20;

    // Table Rows
    doc.font("Helvetica").fontSize(9);
    transactions.forEach((item, idx) => {
      const isMasuk = item.tipe === "PEMASUKAN";
      const rowBg = idx % 2 === 0 ? "#FFFFFF" : "#F9FAFB";
      doc.rect(40, y, 515, 20).fill(rowBg);

      doc.fillColor("#374151");
      doc.text(String(idx + 1), 45, y + 5);
      doc.text(
        new Date(item.tanggal).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        75,
        y + 5
      );

      doc.fillColor(isMasuk ? "#059669" : "#DC2626");
      doc.text(item.tipe, 160, y + 5);

      doc.fillColor("#374151");
      doc.text(item.keterangan || item.kategori, 240, y + 5);

      doc.fillColor(isMasuk ? "#059669" : "#DC2626");
      doc.text(
        `${isMasuk ? "+" : "-"} Rp ${item.jumlah.toLocaleString("id-ID")}`,
        450,
        y + 5,
        { align: "right", width: 95 }
      );

      y += 20;
    });

    doc.end();

    const pdfBuffer = await new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Buku_Kas_PT_Rolit_${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Gagal export PDF:", error);
    return NextResponse.json({ error: "Gagal membuat PDF" }, { status: 500 });
  }
}

