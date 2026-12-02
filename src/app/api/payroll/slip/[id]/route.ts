import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { formatRupiah, formatTanggal } from "@/lib/format";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    // Ambil data payroll karyawan
    const payroll = await prisma.payrollKaryawan.findUnique({
      where: { id },
      include: {
        periodePayroll: true,
        karyawan: true,
      },
    });

    if (!payroll) {
      return NextResponse.json({ error: "Slip gaji tidak ditemukan" }, { status: 404 });
    }

    // Hanya boleh unduh jika status FINAL atau DIBAYAR
    const statusPeriode = payroll.periodePayroll.status;
    if (statusPeriode !== "FINAL" && statusPeriode !== "DIBAYAR") {
      return NextResponse.json(
        { error: "Slip gaji hanya dapat diunduh jika status payroll sudah FINAL atau DIBAYAR" },
        { status: 403 }
      );
    }

    // Validasi otorisasi: hanya diri sendiri atau Admin HR
    const isAdmin = session.role === "ADMIN_HR";
    const isOwner = session.karyawanId === payroll.karyawanId;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Anda tidak memiliki hak akses untuk mengunduh slip gaji ini" },
        { status: 403 }
      );
    }

    // Password PDF = Tanggal Lahir DDMMYYYY
    const tglLahir = new Date(payroll.karyawan.tanggalLahir);
    const day = String(tglLahir.getDate()).padStart(2, "0");
    const month = String(tglLahir.getMonth() + 1).padStart(2, "0");
    const year = String(tglLahir.getFullYear());
    const pdfPassword = `${day}${month}${year}`;

    // Buat dokumen PDF terenkripsi dengan password
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      userPassword: pdfPassword,
      ownerPassword: pdfPassword,
    });

    const buffers: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => buffers.push(chunk));

    // Desain Slip Gaji Profesional
    // Kop Perusahaan
    doc.rect(40, 40, 515, 60).fill("#0f172a");
    doc.fillColor("#ffffff").fontSize(14).font("Helvetica-Bold").text("PT PERUSAHAAN CONTOH INDONESIA", 55, 52);
    doc.fontSize(9).font("Helvetica").text("SISTEM INFORMASI MANAJEMEN SUMBER DAYA MANUSIA (HRIS)", 55, 70);
    doc.fontSize(8).text(`SLIP GAJI KARYAWAN • PERIODE: ${payroll.periodePayroll.nama.toUpperCase()}`, 55, 83);

    // Identitas Karyawan
    doc.fillColor("#0f172a").fontSize(9).font("Helvetica");
    let y = 115;
    doc.rect(40, y, 515, 65).fillAndStroke("#f8fafc", "#e2e8f0");

    doc.fillColor("#334155").text("Nama Karyawan", 55, y + 10);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotNama}`, 150, y + 10);
    doc.font("Helvetica").fillColor("#334155").text("NIK Karyawan", 320, y + 10);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotNik}`, 400, y + 10);

    doc.font("Helvetica").fillColor("#334155").text("Jabatan", 55, y + 26);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotJabatan ?? "-"}`, 150, y + 26);
    doc.font("Helvetica").fillColor("#334155").text("Departemen", 320, y + 26);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotDepartemen ?? "-"}`, 400, y + 26);

    doc.font("Helvetica").fillColor("#334155").text("Status Pajak (PTKP)", 55, y + 42);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotStatusKawin} / ${payroll.snapshotTanggungan}`, 150, y + 42);
    doc.font("Helvetica").fillColor("#334155").text("Rekening Bank", 320, y + 42);
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(`: ${payroll.snapshotNamaBank ?? "-"} ${payroll.snapshotNoRekening ?? ""}`, 400, y + 42);

    // Tabel Komponen: Pendapatan & Potongan
    y = 195;
    const colWidth = 250;

    // Header Pendapatan
    doc.rect(40, y, colWidth, 20).fill("#1e293b");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9).text("KOMPONEN PENDAPATAN", 48, y + 5);

    // Header Potongan
    doc.rect(40 + colWidth + 15, y, colWidth, 20).fill("#1e293b");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9).text("KOMPONEN POTONGAN", 40 + colWidth + 23, y + 5);

    // Baris Komponen Pendapatan
    let yRow = y + 28;
    const rincianPendapatan = [
      ["Gaji Pokok", payroll.gajiPokok],
      ["Tunjangan Jabatan", payroll.tunjanganJabatan],
      ["Tunjangan Transportasi", payroll.tunjanganTransportasi],
      ["Uang Makan", payroll.uangMakan],
      ["Lembur Kerja", payroll.totalLembur],
    ];

    doc.font("Helvetica").fontSize(8.5).fillColor("#1e293b");
    rincianPendapatan.forEach(([label, val]) => {
      doc.text(label as string, 48, yRow);
      doc.text(formatRupiah(val as number), 200, yRow, { width: 85, align: "right" });
      yRow += 18;
    });

    // Baris Komponen Potongan
    let yRowPot = y + 28;
    const rincianPotongan = [
      ["BPJS Kesehatan (1%)", payroll.bpjsKesKaryawan],
      ["BPJS Ketenagakerjaan (JHT 2%)", payroll.bpjsJhtKaryawan],
      ["BPJS Ketenagakerjaan (JP 1%)", payroll.bpjsJpKaryawan],
      ["PPh 21 (TER / Masa)", payroll.pphTerutang],
      ["Potongan Keterlambatan", payroll.potonganKeterlambatan],
      ["Potongan Alpa", payroll.potonganAlpa],
      ["Potongan Lain", payroll.potonganLain],
    ];

    rincianPotongan.forEach(([label, val]) => {
      doc.text(label as string, 40 + colWidth + 23, yRowPot);
      doc.text(formatRupiah(val as number), 40 + colWidth + 160, yRowPot, { width: 85, align: "right" });
      yRowPot += 18;
    });

    // Total Garis
    const maxY = Math.max(yRow, yRowPot) + 5;
    doc.rect(40, maxY, colWidth, 22).fillAndStroke("#f1f5f9", "#cbd5e1");
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#0f172a");
    doc.text("TOTAL PENDAPATAN", 48, maxY + 6);
    doc.text(formatRupiah(payroll.totalPendapatan), 180, maxY + 6, { width: 105, align: "right" });

    doc.rect(40 + colWidth + 15, maxY, colWidth, 22).fillAndStroke("#f1f5f9", "#cbd5e1");
    doc.text("TOTAL POTONGAN", 40 + colWidth + 23, maxY + 6);
    doc.text(formatRupiah(payroll.totalPotongan), 40 + colWidth + 140, maxY + 6, { width: 105, align: "right" });

    // TAKE HOME PAY BOX
    const yThp = maxY + 35;
    doc.rect(40, yThp, 515, 45).fillAndStroke("#ecfdf5", "#a7f3d0");
    doc.fillColor("#065f46").font("Helvetica-Bold").fontSize(11).text("TAKE HOME PAY (GAJI BERSIH DITERIMA)", 55, yThp + 10);
    doc.fontSize(16).fillColor("#047857").text(formatRupiah(payroll.takHomePay), 320, yThp + 14, { width: 220, align: "right" });

    // Footer Info & Catatan Rahasia
    const yFoot = yThp + 60;
    doc.fontSize(7.5).font("Helvetica").fillColor("#64748b");
    doc.text("* Dokumen ini sah dan diterbitkan secara digital oleh HR Department.", 40, yFoot);
    doc.text("* Bersifat rahasia (CONFIDENTIAL). Dokumen diproteksi dengan enkripsi password (tanggal lahir).", 40, yFoot + 11);
    doc.text(`* Dicetak pada: ${new Date().toLocaleString("id-ID")}`, 40, yFoot + 22);

    doc.end();

    const pdfBuffer = await new Promise<Buffer>((resolve) => {
      doc.on("end", () => {
        resolve(Buffer.concat(buffers));
      });
    });

    const filename = `Slip_Gaji_${payroll.snapshotNik}_${payroll.periodePayroll.bulan}_${payroll.periodePayroll.tahun}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("PDF slip gaji error:", error);
    return NextResponse.json(
      { error: "Gagal membuat slip gaji PDF" },
      { status: 500 }
    );
  }
}
