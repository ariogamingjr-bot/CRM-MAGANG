import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminHR, AccessDeniedError, UnauthenticatedError } from "@/lib/auth";

export interface TransaksiItem {
  id: string;
  tanggal: string; // ISO date string
  tipe: "PEMASUKAN" | "PENGELUARAN";
  kategori: string;
  jumlah: number;
  keterangan?: string | null;
}

// In-memory initial data matching the user's reference screenshots
let localTransactions: TransaksiItem[] = [
  {
    id: "tx-demo-1",
    tanggal: "2026-10-24T00:00:00.000Z",
    tipe: "PEMASUKAN",
    kategori: "Bonus",
    jumlah: 100000,
    keterangan: "Bonus",
  },
];

export async function GET(req: Request) {
  try {
    await requireAdminHR();

    const { searchParams } = new URL(req.url);
    const bulan = searchParams.get("bulan"); // 0-11
    const tahun = searchParams.get("tahun"); // 2026
    const tanggalFilter = searchParams.get("tanggal"); // YYYY-MM-DD

    let items: TransaksiItem[] = [];

    // Coba ambil dari Database Prisma jika koneksi siap
    try {
      const dbItems = await prisma.transaksiKas.findMany({
        orderBy: { tanggal: "desc" },
      });
      if (dbItems.length > 0) {
        items = dbItems.map((item) => ({
          id: item.id,
          tanggal: item.tanggal.toISOString(),
          tipe: item.tipe,
          kategori: item.kategori,
          jumlah: item.jumlah,
          keterangan: item.keterangan,
        }));
      } else {
        items = localTransactions;
      }
    } catch {
      // Fallback ke local in-memory jika DB belum terkoneksi
      items = localTransactions;
    }

    // Hitung total keseluruhan saldo
    const totalSemuaPemasukan = items
      .filter((i) => i.tipe === "PEMASUKAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const totalSemuaPengeluaran = items
      .filter((i) => i.tipe === "PENGELUARAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const saldoKasSaatIni = totalSemuaPemasukan - totalSemuaPengeluaran;

    // Filter bulanan jika ada param
    const targetBulan = bulan !== null ? parseInt(bulan) : new Date().getMonth();
    const targetTahun = tahun !== null ? parseInt(tahun) : new Date().getFullYear();

    const itemsBulanIni = items.filter((i) => {
      const d = new Date(i.tanggal);
      return d.getMonth() === targetBulan && d.getFullYear() === targetTahun;
    });

    const totalPemasukanBulanIni = itemsBulanIni
      .filter((i) => i.tipe === "PEMASUKAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const totalPengeluaranBulanIni = itemsBulanIni
      .filter((i) => i.tipe === "PENGELUARAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const selisihBulanIni = totalPemasukanBulanIni - totalPengeluaranBulanIni;

    // Filter harian
    let itemsHarian = itemsBulanIni;
    if (tanggalFilter) {
      itemsHarian = items.filter((i) => {
        const itemDateStr = new Date(i.tanggal).toISOString().split("T")[0];
        return itemDateStr === tanggalFilter;
      });
    }

    const totalMasukHariIni = itemsHarian
      .filter((i) => i.tipe === "PEMASUKAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const totalKeluarHariIni = itemsHarian
      .filter((i) => i.tipe === "PENGELUARAN")
      .reduce((acc, curr) => acc + curr.jumlah, 0);
    const selisihHariIni = totalMasukHariIni - totalKeluarHariIni;

    return NextResponse.json({
      items,
      itemsBulanIni,
      itemsHarian,
      saldoKasSaatIni,
      totalPemasukanBulanIni,
      totalPengeluaranBulanIni,
      selisihBulanIni,
      totalMasukHariIni,
      totalKeluarHariIni,
      selisihHariIni,
    });
  } catch (error) {
    console.error("Gagal mengambil transaksi:", error);
    return NextResponse.json({ error: "Gagal mengambil data transaksi" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdminHR();

    const body = await req.json();
    const { tanggal, tipe, kategori, jumlah, keterangan } = body;

    if (!kategori || !jumlah) {
      return NextResponse.json({ error: "Kategori dan jumlah wajib diisi" }, { status: 400 });
    }

    const tglDate = tanggal ? new Date(tanggal) : new Date();

    const newItem: TransaksiItem = {
      id: "tx-" + Date.now(),
      tanggal: tglDate.toISOString(),
      tipe: tipe === "PENGELUARAN" ? "PENGELUARAN" : "PEMASUKAN",
      kategori: String(kategori),
      jumlah: Number(jumlah),
      keterangan: keterangan || String(kategori),
    };

    try {
      const created = await prisma.transaksiKas.create({
        data: {
          tanggal: tglDate,
          tipe: newItem.tipe,
          kategori: newItem.kategori,
          jumlah: newItem.jumlah,
          keterangan: newItem.keterangan,
        },
      });
      newItem.id = created.id;
    } catch {
      // Simpan di local array
      localTransactions.unshift(newItem);
    }

    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    console.error("Gagal mencatat transaksi:", error);
    return NextResponse.json({ error: "Gagal mencatat transaksi" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdminHR();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID wajib disertakan" }, { status: 400 });
    }

    try {
      await prisma.transaksiKas.delete({ where: { id } });
    } catch {
      localTransactions = localTransactions.filter((i) => i.id !== id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus transaksi" }, { status: 500 });
  }
}

