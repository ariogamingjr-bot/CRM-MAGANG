"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  UserPlus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Trash2,
} from "lucide-react";

interface TransaksiItem {
  id: string;
  tanggal: string;
  tipe: "PEMASUKAN" | "PENGELUARAN";
  kategori: string;
  jumlah: number;
  keterangan?: string | null;
}

interface DashboardClientProps {
  userName: string;
  role: string;
  initialHR: {
    totalKaryawan: number;
    hadirHariIni: number;
    cutiHariIni: number;
    karyawanBaru: number;
    kontrakAkanBerakhir: any[];
    pengajuanPending: any[];
    lemburPending: any[];
    departemenStats: { nama: string; total: number }[];
  };
}

const BULAN_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const KAS_QUICK_TAGS = ["Operasional", "Bonus", "ATK", "Snack/Makan", "Transport", "Lainnya"];

export function DashboardClient({
  userName,
  role,
  initialHR,
}: DashboardClientProps) {
  // Mode Tab: SDM vs KAS
  const [dashboardMode, setDashboardMode] = useState<"HRIS" | "KAS">("HRIS");

  // Filter Bulan & Tahun
  const [selectedBulan, setSelectedBulan] = useState(new Date().getMonth());
  const [selectedTahun, setSelectedTahun] = useState(new Date().getFullYear());
  const [selectedTanggal, setSelectedTanggal] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [viewTab, setViewTab] = useState<"Harian" | "Bulanan">("Harian");

  // Form input kas
  const [formTipe, setFormTipe] = useState<"PENGELUARAN" | "PEMASUKAN">("PENGELUARAN");
  const [formTanggal, setFormTanggal] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [formKategori, setFormKategori] = useState("");
  const [formJumlah, setFormJumlah] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Transaksi Kas
  const [transactions, setTransactions] = useState<TransaksiItem[]>([
    {
      id: "tx-demo-1",
      tanggal: new Date().toISOString(),
      tipe: "PEMASUKAN",
      kategori: "Bonus",
      jumlah: 100000,
      keterangan: "Bonus Kinerja Tim",
    },
    {
      id: "tx-demo-2",
      tanggal: new Date().toISOString(),
      tipe: "PEMASUKAN",
      kategori: "Operasional",
      jumlah: 500000,
      keterangan: "Kas Operasional",
    },
  ]);

  async function loadData() {
    try {
      const res = await fetch(
        `/api/transaksi?bulan=${selectedBulan}&tahun=${selectedTahun}&tanggal=${selectedTanggal}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          setTransactions(data.items);
        }
      }
    } catch {
      // Fallback
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedBulan, selectedTahun, selectedTanggal]);

  async function handleSimpanTransaksi(e: React.FormEvent) {
    e.preventDefault();
    if (!formKategori || !formJumlah) return;

    setIsSubmitting(true);
    try {
      const payload = {
        tanggal: formTanggal,
        tipe: formTipe,
        kategori: formKategori,
        jumlah: Number(formJumlah.replace(/\D/g, "")),
        keterangan: formKategori,
      };

      const res = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await loadData();
        setFormJumlah("");
        setFormKategori("");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Perhitungan Kas
  const itemsHarian = transactions.filter((t) => {
    const dStr = new Date(t.tanggal).toISOString().split("T")[0];
    return dStr === selectedTanggal;
  });

  const displayItems = viewTab === "Harian" ? itemsHarian : transactions;

  const totalMasukHariIni = itemsHarian
    .filter((t) => t.tipe === "PEMASUKAN")
    .reduce((sum, t) => sum + t.jumlah, 0);

  const totalKeluarHariIni = itemsHarian
    .filter((t) => t.tipe === "PENGELUARAN")
    .reduce((sum, t) => sum + t.jumlah, 0);

  const selisihHariIni = totalMasukHariIni - totalKeluarHariIni;

  function prevDay() {
    const d = new Date(selectedTanggal);
    d.setDate(d.getDate() - 1);
    setSelectedTanggal(d.toISOString().split("T")[0]);
  }

  function nextDay() {
    const d = new Date(selectedTanggal);
    d.setDate(d.getDate() + 1);
    setSelectedTanggal(d.toISOString().split("T")[0]);
  }

  function setToday() {
    setSelectedTanggal(new Date().toISOString().split("T")[0]);
  }

  return (
    <div className="space-y-6">
      {/* ===================== SUB BAR (TABS & BUTTONS) ===================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Toggle Mode Tab */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDashboardMode("HRIS")}
            className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
              dashboardMode === "HRIS"
                ? "bg-[#0a5c44] text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
            }`}
          >
            Ringkasan Manajemen SDM & HR
          </button>
          <button
            onClick={() => setDashboardMode("KAS")}
            className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
              dashboardMode === "KAS"
                ? "bg-[#0a5c44] text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
            }`}
          >
            Buku Kas Operasional
          </button>
        </div>

        {/* Action Buttons kanan */}
        <div className="flex items-center gap-2">
          {role === "ADMIN_HR" && (
            <Link
              href="/karyawan/baru"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0a5c44] hover:bg-[#084835] text-white shadow-sm transition flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Karyawan Baru</span>
            </Link>
          )}

          <Link
            href="/absensi"
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm transition flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Clock-In Absensi</span>
          </Link>
        </div>
      </div>

      {/* ===================== KARTU STATISTIK UTAMA (SESUAI GAMBAR) ===================== */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-sm space-y-6">
        {/* Baris Atas: Total Karyawan & Filter Bulan/Tahun */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs text-gray-500 font-medium block mb-1">
              Total Karyawan Aktif Perusahaan
            </span>
            <div className="inline-block">
              <span className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight block">
                {initialHR.totalKaryawan} Karyawan
              </span>
              <div className="h-1 w-full bg-emerald-500 rounded-full mt-1.5" />
            </div>
          </div>

          {/* Dropdown Bulan & Tahun */}
          <div className="flex items-center gap-2">
            <div>
              <span className="block text-[10px] text-gray-400 font-medium mb-1">Bulan</span>
              <select
                value={selectedBulan}
                onChange={(e) => setSelectedBulan(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                {BULAN_NAMES.map((name, idx) => (
                  <option key={idx} value={idx}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[10px] text-gray-400 font-medium mb-1">Tahun</span>
              <select
                value={selectedTahun}
                onChange={(e) => setSelectedTahun(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
                <option value={2024}>2024</option>
              </select>
            </div>
          </div>
        </div>

        {/* Baris Bawah: 3 Kolom Metrik */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
          <div>
            <span className="text-xs text-gray-500 font-medium block">Hadir Hari Ini</span>
            <span className="text-2xl sm:text-3xl font-bold text-emerald-500 block mt-1">
              {initialHR.hadirHariIni} Orang
            </span>
          </div>

          <div>
            <span className="text-xs text-gray-500 font-medium block">Cuti / Izin / Sakit</span>
            <span className="text-2xl sm:text-3xl font-bold text-rose-400 block mt-1">
              {initialHR.cutiHariIni} Orang
            </span>
          </div>

          <div>
            <span className="text-xs text-gray-500 font-medium block">Persetujuan Cuti Menunggu</span>
            <span className="text-2xl sm:text-3xl font-bold text-teal-500 block mt-1">
              {initialHR.pengajuanPending?.length || 0} Pengajuan
            </span>
          </div>
        </div>
      </div>

      {/* ===================== KONTEN BAWAH (2 KOLOM) ===================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* KOLOM KIRI (5 DARI 12) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          {dashboardMode === "HRIS" ? (
            /* TAMPILAN SDM: Persetujuan Tertunda & Pengingat */
            <>
              <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-sm">
                  Pengajuan Butuh Persetujuan
                </h3>
                <Link href="/persetujuan" className="text-xs text-emerald-700 font-semibold hover:underline">
                  Lihat Semua →
                </Link>
              </div>

              {initialHR.pengajuanPending && initialHR.pengajuanPending.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {initialHR.pengajuanPending.map((p: any) => (
                    <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-gray-900 block">{p.karyawan?.namaLengkap}</span>
                        <span className="text-[11px] text-gray-500">
                          {p.jenisCuti?.nama} • {p.jumlahHariKerja} Hari
                        </span>
                      </div>
                      <Link
                        href="/persetujuan"
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#0a5c44] text-white hover:bg-[#084835] transition"
                      >
                        Tinjau
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-500 flex flex-col items-center gap-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  <span>Tidak ada pengajuan cuti yang tertunda.</span>
                </div>
              )}

              {/* Pengingat Kontrak Berakhir */}
              <div className="pt-3 border-t border-gray-100">
                <h4 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Pengingat Masa Kontrak (30 Hari ke Depan)
                </h4>
                {initialHR.kontrakAkanBerakhir && initialHR.kontrakAkanBerakhir.length > 0 ? (
                  <div className="space-y-1.5">
                    {initialHR.kontrakAkanBerakhir.map((k: any) => (
                      <div key={k.id} className="flex justify-between text-xs py-1">
                        <span className="text-gray-700 font-medium">{k.namaLengkap}</span>
                        <span className="text-rose-600 font-semibold text-[11px]">
                          Habis: {new Date(k.tanggalBerakhirKontrak).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Semua kontrak karyawan masih aktif.</span>
                )}
              </div>
            </>
          ) : (
            /* TAMPILAN KAS: Form Pencatatan Kas */
            <>
              <h3 className="font-bold text-gray-900 text-sm">
                Pengajuan & Transaksi Kas
              </h3>

              {/* Tab Pengeluaran vs Pemasukan */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormTipe("PENGELUARAN")}
                  className={`py-2 rounded-lg text-xs font-semibold transition ${
                    formTipe === "PENGELUARAN"
                      ? "bg-rose-400 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => setFormTipe("PEMASUKAN")}
                  className={`py-2 rounded-lg text-xs font-semibold transition ${
                    formTipe === "PEMASUKAN"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Pemasukan
                </button>
              </div>

              <form onSubmit={handleSimpanTransaksi} className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Kategori / Rincian
                  </label>
                  <input
                    type="text"
                    placeholder="Pilih di bawah atau ketik sendiri"
                    value={formKategori}
                    onChange={(e) => setFormKategori(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-emerald-700 mb-2"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {KAS_QUICK_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setFormKategori(tag)}
                        className={`px-2.5 py-1 rounded border text-[11px] transition ${
                          formKategori === tag
                            ? "bg-emerald-100 border-emerald-400 text-emerald-800 font-semibold"
                            : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Jumlah (Rp)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formJumlah}
                    onChange={(e) => setFormJumlah(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-lg font-semibold bg-[#0a5c44] hover:bg-[#074735] text-white shadow-sm transition mt-2 disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
                </button>
              </form>
            </>
          )}
        </div>

        {/* KOLOM KANAN (7 DARI 12) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          {dashboardMode === "HRIS" ? (
            /* TAMPILAN SDM KANAN: Distribusi Karyawan & Shift */
            <>
              <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-sm">
                  Distribusi Karyawan & Jadwal Kantor
                </h3>
                <span className="text-xs text-gray-400">PT ROLIT INDO</span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider block mb-2">
                    Jumlah Karyawan per Departemen
                  </span>
                  <div className="space-y-2">
                    {initialHR.departemenStats && initialHR.departemenStats.length > 0 ? (
                      initialHR.departemenStats.map((dept, i) => (
                        <div key={i} className="flex justify-between items-center py-1 border-b border-gray-50">
                          <span className="text-gray-700 font-medium">{dept.nama}</span>
                          <span className="font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                            {dept.total} Orang
                          </span>
                        </div>
                      ))
                    ) : (
                      <span className="text-gray-400">Belum ada departemen.</span>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider block mb-2">
                    Jadwal Shift Kerja & Lokasi
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                      <span className="font-bold text-gray-900 block">Shift Pagi</span>
                      <span className="text-gray-500 text-[11px]">08:00 - 17:00 WIB</span>
                    </div>
                    <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                      <span className="font-bold text-gray-900 block">Shift Malam</span>
                      <span className="text-gray-500 text-[11px]">22:00 - 06:00 WIB</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* TAMPILAN KAS KANAN: Daftar Transaksi & Cetak (Sesuai Gambar) */
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                {/* Tabs Harian / Bulanan */}
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <button
                    onClick={() => setViewTab("Harian")}
                    className={`transition ${
                      viewTab === "Harian"
                        ? "text-gray-900 border-b-2 border-gray-900 pb-1"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Harian
                  </button>
                  <button
                    onClick={() => setViewTab("Bulanan")}
                    className={`transition ${
                      viewTab === "Bulanan"
                        ? "text-gray-900 border-b-2 border-gray-900 pb-1"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Bulanan
                  </button>
                </div>

                {/* Tombol Cetak Excel & PDF */}
                <div className="flex items-center gap-2">
                  <a
                    href="/api/transaksi/export/excel"
                    target="_blank"
                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 shadow-sm transition"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Cetak Excel</span>
                  </a>
                  <a
                    href="/api/transaksi/export/pdf"
                    target="_blank"
                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-semibold text-rose-600 flex items-center gap-1 shadow-sm transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Cetak PDF</span>
                  </a>
                </div>
              </div>

              {/* Navigator Tanggal & Ringkasan Hari Ini */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs py-1">
                <div className="flex items-center gap-1">
                  <button
                    onClick={prevDay}
                    className="p-1 rounded border border-gray-200 hover:bg-gray-100 text-gray-600"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="date"
                    value={selectedTanggal}
                    onChange={(e) => setSelectedTanggal(e.target.value)}
                    className="px-2 py-1 border border-gray-200 rounded text-xs bg-white text-gray-800"
                  />
                  <button
                    onClick={nextDay}
                    className="p-1 rounded border border-gray-200 hover:bg-gray-100 text-gray-600"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={setToday}
                    className="text-emerald-700 hover:underline font-semibold ml-2 text-[11px]"
                  >
                    Hari ini
                  </button>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-medium">
                  <span>Masuk: <strong className="text-emerald-600">Rp {totalMasukHariIni.toLocaleString("id-ID")}</strong></span>
                  <span>Keluar: <strong className="text-rose-500">Rp {totalKeluarHariIni.toLocaleString("id-ID")}</strong></span>
                  <span>Selisih hari ini: <strong className="text-emerald-600">+ Rp {selisihHariIni.toLocaleString("id-ID")}</strong></span>
                </div>
              </div>

              {/* Tabel Transaksi */}
              <div className="overflow-x-auto pt-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  DAFTAR AKTIVITAS & TRANSAKSI
                </span>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 text-[11px]">
                      <th className="py-2">Tanggal</th>
                      <th className="py-2">Rincian / Kategori</th>
                      <th className="py-2 text-right">Jumlah</th>
                      <th className="py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {displayItems.length > 0 ? (
                      displayItems.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition">
                          <td className="py-2.5 text-gray-600 font-medium">
                            {new Date(item.tanggal).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-2.5">
                            <span className="font-semibold text-gray-900 mr-2">{item.kategori}</span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600 font-medium uppercase">
                              {item.tipe}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-bold text-emerald-600">
                            {item.tipe === "PEMASUKAN" ? "+ " : "- "}
                            Rp {item.jumlah.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 text-right text-[11px]">
                            <button className="text-emerald-700 hover:underline font-medium mr-2">
                              Ubah
                            </button>
                            <button className="text-rose-500 hover:underline font-medium">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-gray-400">
                          Tidak ada aktivitas transaksi pada tanggal ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export const BukuKasDashboard = DashboardClient;
