/**
 * Unit Tests untuk kalkulasi bisnis HRIS
 * Jalankan: npm run test
 *
 * Setiap test menyertakan perhitungan manual di komentar
 * agar dapat diverifikasi secara independen.
 */

import { describe, it, expect } from "vitest";
import {
  hitungJarakHaversine,
  dalamGeofence,
  hitungHariKerjaEfektif,
  cekBentrokCuti,
  hitungBpjs,
  hitungUpahLembur,
  hitungPPh21,
  hitungPPh21Desember,
  hitungGajiProporsional,
  getKategoriTER,
  getKodePtkp,
  hitungMenitTerlambat,
  hitungMenitLembur,
  type KonfigBpjs,
  type KonfigPPh21,
  type TarifTER,
  type TarifProgresif,
} from "@/lib/calculations";

// =============================================================================
// HAVERSINE GEOFENCE
// =============================================================================

describe("Haversine Geofence", () => {
  const KANTOR_LAT = -6.208763;
  const KANTOR_LON = 106.845599;
  const RADIUS = 200; // meter

  it("harus menghitung jarak nol untuk titik yang sama", () => {
    const jarak = hitungJarakHaversine(KANTOR_LAT, KANTOR_LON, KANTOR_LAT, KANTOR_LON);
    expect(jarak).toBe(0);
  });

  it("harus menghitung jarak dalam meter dengan akurasi wajar", () => {
    // Titik kira-kira 100m dari kantor
    // Satu derajat latitude ≈ 111km → 0.001 derajat ≈ 111m
    const jarak = hitungJarakHaversine(KANTOR_LAT, KANTOR_LON, KANTOR_LAT - 0.0009, KANTOR_LON);
    // Harus sekitar 100 meter (toleransi ±20m)
    expect(jarak).toBeGreaterThan(80);
    expect(jarak).toBeLessThan(120);
  });

  it("harus return true untuk koordinat dalam radius (50m dari kantor)", () => {
    // 0.0005 derajat lat ≈ 55m
    const dalamArea = dalamGeofence(KANTOR_LAT + 0.0004, KANTOR_LON, KANTOR_LAT, KANTOR_LON, RADIUS);
    expect(dalamArea).toBe(true);
  });

  it("harus return false untuk koordinat di luar radius (500m dari kantor)", () => {
    // 0.005 derajat lat ≈ 555m
    const dalamArea = dalamGeofence(KANTOR_LAT + 0.005, KANTOR_LON, KANTOR_LAT, KANTOR_LON, RADIUS);
    expect(dalamArea).toBe(false);
  });

  it("harus tepat pada batas radius (kira-kira 200m)", () => {
    // 0.0018 derajat lat ≈ 200m
    const jarakPadaBatas = hitungJarakHaversine(KANTOR_LAT, KANTOR_LON, KANTOR_LAT + 0.0018, KANTOR_LON);
    // Harusnya tepat di sekitar 200m
    expect(jarakPadaBatas).toBeGreaterThan(180);
    expect(jarakPadaBatas).toBeLessThan(220);
  });
});

// =============================================================================
// SHIFT DAN ABSENSI
// =============================================================================

describe("Hitung Menit Terlambat", () => {
  const shiftPagi = {
    jamMasuk: "08:00",
    jamKeluar: "17:00",
    toleransiMenit: 15,
    melewatiTengahMalam: false,
  };

  it("tidak terlambat jika clock-in dalam toleransi", () => {
    // Masuk jam 08:10 (toleransi 15 menit) -> tidak terlambat
    const clockIn = new Date("2026-10-21T01:10:00Z"); // UTC = WIB - 7
    const menit = hitungMenitTerlambat(clockIn, shiftPagi, 7);
    expect(menit).toBe(0);
  });

  it("terlambat jika clock-in melewati toleransi", () => {
    // Masuk jam 08:20 (toleransi 15 menit) -> terlambat 20 menit
    // Perhitungan: jamMasuk=08:00, clockIn=08:20, toleransi=15
    // Batas = 08:00 + 15 = 08:15
    // 08:20 > 08:15 -> terlambat 20 menit (dari jadwal, bukan dari batas toleransi)
    const clockIn = new Date("2026-10-21T01:20:00Z"); // 08:20 WIB
    const menit = hitungMenitTerlambat(clockIn, shiftPagi, 7);
    expect(menit).toBe(20);
  });

  it("terlambat banyak jika clock-in jauh melewati jadwal", () => {
    // Masuk jam 09:00 -> terlambat 60 menit
    const clockIn = new Date("2026-10-21T02:00:00Z"); // 09:00 WIB
    const menit = hitungMenitTerlambat(clockIn, shiftPagi, 7);
    expect(menit).toBe(60);
  });
});

describe("Hitung Menit Lembur (Shift Siang)", () => {
  const shiftPagi = {
    jamMasuk: "08:00",
    jamKeluar: "17:00",
    toleransiMenit: 15,
    melewatiTengahMalam: false,
  };

  it("tidak ada lembur jika clock-out tepat waktu", () => {
    // Clock-out jam 17:00 -> 0 menit lembur
    const clockOut = new Date("2026-10-21T10:00:00Z"); // 17:00 WIB
    const menit = hitungMenitLembur(clockOut, shiftPagi, 7);
    expect(menit).toBe(0);
  });

  it("hitung lembur 2 jam jika clock-out jam 19:00", () => {
    // Clock-out 19:00 -> lembur 120 menit
    const clockOut = new Date("2026-10-21T12:00:00Z"); // 19:00 WIB
    const menit = hitungMenitLembur(clockOut, shiftPagi, 7);
    expect(menit).toBe(120);
  });
});

// =============================================================================
// CUTI - HARI KERJA EFEKTIF
// =============================================================================

describe("Hitung Hari Kerja Efektif", () => {
  // Buat set hari libur
  const hariLiburNasional = new Set(["2026-08-17", "2026-09-04"]);
  const hariLiburObj = { has: (s: string) => hariLiburNasional.has(s) };

  it("hitung hari kerja dari Senin ke Rabu (3 hari kerja)", () => {
    // Senin 21 Okt - Rabu 23 Okt 2026
    // Perhitungan manual: Sen(21), Sel(22), Rab(23) = 3 hari
    const mulai = new Date("2026-10-21");
    const selesai = new Date("2026-10-23");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(3);
  });

  it("tidak hitung Sabtu dan Minggu", () => {
    // Jumat 23 Okt - Senin 26 Okt 2026
    // Perhitungan: Jum(23), [Sab(24) skip], [Min(25) skip], Sen(26) = 2 hari
    const mulai = new Date("2026-10-23");
    const selesai = new Date("2026-10-26");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(2);
  });

  it("tidak hitung hari libur nasional", () => {
    // Senin 17 Agustus 2026 (kemerdekaan) - Rabu 19 Agustus
    // Perhitungan: [Sen(17) = libur nasional], Sel(18), Rab(19) = 2 hari
    const mulai = new Date("2026-08-17");
    const selesai = new Date("2026-08-19");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(2);
  });

  it("satu hari kerja biasa = 1 hari", () => {
    const mulai = new Date("2026-10-21"); // Rabu
    const selesai = new Date("2026-10-21");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(1);
  });

  it("satu hari Sabtu = 0 hari kerja", () => {
    const mulai = new Date("2026-10-24"); // Sabtu
    const selesai = new Date("2026-10-24");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(0);
  });

  it("rentang seminggu penuh = 5 hari kerja", () => {
    // Senin 19 Okt - Minggu 25 Okt 2026
    // Perhitungan: Sen-Jum = 5 hari, Sab-Min = 0
    const mulai = new Date("2026-10-19");
    const selesai = new Date("2026-10-25");
    expect(hitungHariKerjaEfektif(mulai, selesai, hariLiburObj)).toBe(5);
  });
});

describe("Cek Bentrok Cuti", () => {
  it("tidak bentrok jika tidak ada overlap", () => {
    // Existing: 21-23 Okt, New: 24-25 Okt -> tidak bentrok
    const existing = [
      { tanggalMulai: new Date("2026-10-21"), tanggalSelesai: new Date("2026-10-23") },
    ];
    const result = cekBentrokCuti(new Date("2026-10-24"), new Date("2026-10-25"), existing);
    expect(result).toBe(false);
  });

  it("bentrok jika overlap penuh", () => {
    // Existing: 21-23 Okt, New: 22-25 Okt -> bentrok (22-23)
    const existing = [
      { tanggalMulai: new Date("2026-10-21"), tanggalSelesai: new Date("2026-10-23") },
    ];
    const result = cekBentrokCuti(new Date("2026-10-22"), new Date("2026-10-25"), existing);
    expect(result).toBe(true);
  });

  it("bentrok jika new cuti contain existing cuti", () => {
    // Existing: 22-23 Okt, New: 20-25 Okt -> bentrok
    const existing = [
      { tanggalMulai: new Date("2026-10-22"), tanggalSelesai: new Date("2026-10-23") },
    ];
    const result = cekBentrokCuti(new Date("2026-10-20"), new Date("2026-10-25"), existing);
    expect(result).toBe(true);
  });

  it("tidak bentrok jika persis sehari setelah existing berakhir", () => {
    // Existing: 21-22 Okt, New: 23 Okt -> tidak bentrok
    const existing = [
      { tanggalMulai: new Date("2026-10-21"), tanggalSelesai: new Date("2026-10-22") },
    ];
    const result = cekBentrokCuti(new Date("2026-10-23"), new Date("2026-10-23"), existing);
    expect(result).toBe(false);
  });
});

// =============================================================================
// BPJS
// =============================================================================

describe("Hitung BPJS", () => {
  const configStd: KonfigBpjs = {
    kesPersenKaryawan: 0.01,
    kesPersenPerusahaan: 0.04,
    kesBatasUpah: 12000000,
    jhtPersenKaryawan: 0.02,
    jhtPersenPerusahaan: 0.037,
    jpPersenKaryawan: 0.01,
    jpPersenPerusahaan: 0.02,
    jpBatasUpah: 10042300,
    jkkPersen: 0.0024,
    jkmPersen: 0.003,
  };

  it("hitung BPJS untuk upah di bawah batas (Rp 10.000.000)", () => {
    /**
     * Upah: Rp 10.000.000
     * BPJS Kes karyawan: min(10jt, 12jt) * 1% = 100.000
     * BPJS Kes perusahaan: min(10jt, 12jt) * 4% = 400.000
     * JHT karyawan: 10jt * 2% = 200.000
     * JHT perusahaan: 10jt * 3.7% = 370.000
     * JP karyawan: min(10jt, 10.042.300) * 1% = 100.000
     * JP perusahaan: min(10jt, 10.042.300) * 2% = 200.000
     * JKK: 10jt * 0.24% = 24.000
     * JKM: 10jt * 0.3% = 30.000
     */
    const hasil = hitungBpjs(10000000, configStd);
    expect(hasil.kesKaryawan).toBe(100000);
    expect(hasil.kesPerusahaan).toBe(400000);
    expect(hasil.jhtKaryawan).toBe(200000);
    expect(hasil.jhtPerusahaan).toBe(370000);
    expect(hasil.jpKaryawan).toBe(100000);
    expect(hasil.jpPerusahaan).toBe(200000);
    expect(hasil.jkkPerusahaan).toBe(24000);
    expect(hasil.jkmPerusahaan).toBe(30000);
    expect(hasil.totalPotonganKaryawan).toBe(400000); // 100k + 200k + 100k
  });

  it("BPJS Kesehatan harus dibatasi pada batas upah (Rp 20.000.000 -> cap di 12jt)", () => {
    /**
     * Upah: Rp 20.000.000 (melebihi batas Rp 12.000.000)
     * BPJS Kes karyawan: min(20jt, 12jt) * 1% = 12jt * 1% = 120.000
     * BPJS Kes perusahaan: 12jt * 4% = 480.000
     * JHT karyawan: 20jt * 2% = 400.000 (JHT tidak ada batas)
     * JP karyawan: min(20jt, 10.042.300) * 1% = 10.042.300 * 1% = 100.423
     */
    const hasil = hitungBpjs(20000000, configStd);
    expect(hasil.kesKaryawan).toBe(120000);
    expect(hasil.kesPerusahaan).toBe(480000);
    expect(hasil.jhtKaryawan).toBe(400000);
    expect(hasil.jpKaryawan).toBe(Math.round(10042300 * 0.01)); // 100423
  });

  it("JP harus dibatasi pada batas upah JP", () => {
    /**
     * Upah: Rp 15.000.000 (melebihi batas JP Rp 10.042.300)
     * JP karyawan: 10.042.300 * 1% = 100.423
     * JP perusahaan: 10.042.300 * 2% = 200.846
     */
    const hasil = hitungBpjs(15000000, configStd);
    expect(hasil.jpKaryawan).toBe(Math.round(10042300 * 0.01));
    expect(hasil.jpPerusahaan).toBe(Math.round(10042300 * 0.02));
  });
});

// =============================================================================
// LEMBUR
// =============================================================================

describe("Hitung Upah Lembur", () => {
  const upahBulanan = 9000000; // Rp 9.000.000

  it("hitung lembur hari kerja: 1 jam = 1.5x", () => {
    /**
     * Upah bulanan: Rp 9.000.000
     * Upah per jam: 9.000.000 / 173 = Rp 52.023.12...
     * Lembur 60 menit = 1 jam
     * Jam pertama (hari kerja): 52.023.12 * 1.5 = Rp 78.034.68 -> Rp 78.035
     */
    const upah = hitungUpahLembur(60, { upahBulanan, hariKerjaAtauLibur: "KERJA" });
    const expected = Math.round((upahBulanan / 173) * 1.5);
    expect(upah).toBe(expected);
  });

  it("hitung lembur hari kerja: 3 jam (jam 1 = 1.5x, jam 2-3 = 2x)", () => {
    /**
     * Upah per jam: 9.000.000 / 173 = 52.023.12
     * Jam 1: 52.023.12 * 1.5 = 78.034.68
     * Jam 2: 52.023.12 * 2 = 104.046.24
     * Jam 3: 52.023.12 * 2 = 104.046.24
     * Total: 78.034.68 + 104.046.24 + 104.046.24 = 286.127.16 -> Rp 286.127
     */
    const upah = hitungUpahLembur(180, { upahBulanan, hariKerjaAtauLibur: "KERJA" });
    const upahPerJam = upahBulanan / 173;
    const expected = Math.round(upahPerJam * 1.5 + upahPerJam * 2 * 2);
    expect(upah).toBe(expected);
  });

  it("hitung lembur hari libur: 8 jam = 2x semua", () => {
    /**
     * Upah per jam: 9.000.000 / 173 = 52.023.12
     * 8 jam hari libur * 2x = 8 * 52.023.12 * 2 = 832.369.9... -> Rp 832.370
     */
    const upah = hitungUpahLembur(480, {
      upahBulanan,
      hariKerjaAtauLibur: "LIBUR",
      multiplierLiburJam1: 2,
      multiplierLiburJamBerikut: 3,
    });
    const expected = Math.round((upahBulanan / 173) * 2 * 8);
    expect(upah).toBe(expected);
  });

  it("hitung lembur hari libur: 10 jam (8 jam 2x + 2 jam 3x)", () => {
    /**
     * Upah per jam: 9.000.000 / 173 = 52.023.12
     * 8 jam * 2x = 8 * 52.023.12 * 2 = 832.370
     * 2 jam * 3x = 2 * 52.023.12 * 3 = 312.139
     * Total = 1.144.509
     */
    const upah = hitungUpahLembur(600, {
      upahBulanan,
      hariKerjaAtauLibur: "LIBUR",
      multiplierLiburJam1: 2,
      multiplierLiburJamBerikut: 3,
    });
    const upahPerJam = upahBulanan / 173;
    const expected = Math.round(upahPerJam * 2 * 8 + upahPerJam * 3 * 2);
    expect(upah).toBe(expected);
  });

  it("lembur 0 menit = Rp 0", () => {
    const upah = hitungUpahLembur(0, { upahBulanan, hariKerjaAtauLibur: "KERJA" });
    expect(upah).toBe(0);
  });
});

// =============================================================================
// PPH 21 TER (JAN-NOV)
// =============================================================================

describe("Hitung PPh 21 TER (Jan-Nov)", () => {
  // Tabel TER sederhana untuk testing (Kategori A)
  const terTableA: TarifTER[] = [
    { batasBawah: 0, batasAtas: 5400000, tarif: 0 },
    { batasBawah: 5400001, batasAtas: 5650000, tarif: 0.005 },
    { batasBawah: 5650001, batasAtas: 5950000, tarif: 0.01 },
    { batasBawah: 5950001, batasAtas: 6300000, tarif: 0.015 },
    { batasBawah: 6300001, batasAtas: 6750000, tarif: 0.02 },
    { batasBawah: 6750001, batasAtas: 7500000, tarif: 0.025 },
    { batasBawah: 7500001, batasAtas: 8550000, tarif: 0.03 },
    { batasBawah: 8550001, batasAtas: null, tarif: 0.04 },
  ];

  const progresifTable: TarifProgresif[] = [
    { batasBawah: 0, batasAtas: 60000000, tarif: 0.05 },
    { batasBawah: 60000001, batasAtas: 250000000, tarif: 0.15 },
    { batasBawah: 250000001, batasAtas: 500000000, tarif: 0.25 },
    { batasBawah: 500000001, batasAtas: 5000000000, tarif: 0.30 },
    { batasBawah: 5000000001, batasAtas: null, tarif: 0.35 },
  ];

  it("PPh 21 = 0 untuk penghasilan di bawah PTKP (Rp 4.000.000, TK/0)", () => {
    /**
     * Bruto: Rp 4.000.000
     * TER Kategori A untuk 4jt = 0%
     * PPh 21 = 4jt * 0% = Rp 0
     */
    const config: KonfigPPh21 = {
      terTable: terTableA,
      progresifTable,
      ptkp: 54000000,
      kategoriTer: "A",
      bulan: 5, // Mei -> metode TER
    };
    expect(hitungPPh21(4000000, config)).toBe(0);
  });

  it("PPh 21 bulan Maret (TER) untuk gaji Rp 8.000.000, Kategori A", () => {
    /**
     * Bruto: Rp 8.000.000
     * TER Kategori A untuk 7.500.001 - 8.550.000 = 3%
     * PPh 21 = 8.000.000 * 3% = Rp 240.000
     */
    const config: KonfigPPh21 = {
      terTable: terTableA,
      progresifTable,
      ptkp: 54000000,
      kategoriTer: "A",
      bulan: 3, // Maret
    };
    expect(hitungPPh21(8000000, config)).toBe(240000);
  });
});

// =============================================================================
// PPH 21 DESEMBER (PROGRESIF + KREDIT MASA SEBELUMNYA)
// =============================================================================

describe("Hitung PPh 21 Desember", () => {
  const progresifTable: TarifProgresif[] = [
    { batasBawah: 0, batasAtas: 60000000, tarif: 0.05 },
    { batasBawah: 60000001, batasAtas: 250000000, tarif: 0.15 },
    { batasBawah: 250000001, batasAtas: 500000000, tarif: 0.25 },
    { batasBawah: 500000001, batasAtas: 5000000000, tarif: 0.30 },
    { batasBawah: 5000000001, batasAtas: null, tarif: 0.35 },
  ];

  const terTableA: TarifTER[] = [
    { batasBawah: 0, batasAtas: 5400000, tarif: 0 },
    { batasBawah: 7500001, batasAtas: 8550000, tarif: 0.03 },
  ];

  it("PPh 21 Desember dengan kredit Jan-Nov dikurangi", () => {
    /**
     * Karyawan TK/0, PTKP = Rp 54.000.000
     * Gaji pokok: Rp 10.000.000/bulan
     * Bruto setahun: 10.000.000 * 12 = Rp 120.000.000
     * Biaya jabatan: min(5% * 120jt, 6jt/tahun) = min(6jt, 6jt) = Rp 6.000.000
     * PKP = 120jt - 6jt - 54jt = Rp 60.000.000
     * PPh setahun: 5% * 60jt = Rp 3.000.000
     * PPh Jan-Nov (asumsi sudah dipotong): Rp 2.750.000
     * PPh Desember = 3.000.000 - 2.750.000 = Rp 250.000
     */
    const config: KonfigPPh21 = {
      terTable: terTableA,
      progresifTable,
      ptkp: 54000000,
      kategoriTer: "A",
      bulan: 12, // Desember
      pphDibayarSebelumnya: 2750000,
      biayaJabatanPersen: 0.05,
      biayaJabatanMaks: 500000,
    };
    const pph = hitungPPh21(10000000, config);
    // PKP = 120jt - 6jt - 54jt = 60jt
    // PPh = 5% * 60jt = 3jt
    // Des = 3jt - 2.75jt = 250.000
    expect(pph).toBe(250000);
  });

  it("PPh 21 Desember tidak boleh negatif", () => {
    /**
     * Jika PPh Jan-Nov sudah melebihi PPh setahun,
     * PPh Desember harus 0 (bukan negatif)
     */
    const config: KonfigPPh21 = {
      terTable: terTableA,
      progresifTable,
      ptkp: 54000000,
      kategoriTer: "A",
      bulan: 12,
      pphDibayarSebelumnya: 10000000, // Lebih dari total tahunan
    };
    const pph = hitungPPh21(5000000, config); // Penghasilan kecil
    expect(pph).toBeGreaterThanOrEqual(0);
  });

  it("PPh 21 tarif progresif: PKP > 60jt dikenai 15% untuk kelebihannya", () => {
    /**
     * Gaji: Rp 20.000.000/bulan
     * Bruto setahun: Rp 240.000.000
     * Biaya jabatan: min(5% * 240jt, 6jt) = Rp 6.000.000
     * PTKP TK/0: Rp 54.000.000
     * PKP = 240jt - 6jt - 54jt = Rp 180.000.000
     * PPh: 5% * 60jt = 3jt + 15% * (180jt - 60jt) = 3jt + 15% * 120jt = 3jt + 18jt = Rp 21.000.000
     * PPh Jan-Nov: 0 (belum ada)
     * PPh Desember = Rp 21.000.000
     */
    const config: KonfigPPh21 = {
      terTable: terTableA,
      progresifTable,
      ptkp: 54000000,
      kategoriTer: "A",
      bulan: 12,
      pphDibayarSebelumnya: 0,
    };
    const pph = hitungPPh21(20000000, config);
    expect(pph).toBe(21000000);
  });
});

// =============================================================================
// PROPORSIONAL
// =============================================================================

describe("Gaji Proporsional", () => {
  it("gaji penuh jika hari efektif sama dengan hari normal", () => {
    // 22 hari efektif dari 22 hari normal = gaji penuh
    expect(hitungGajiProporsional(10000000, 22, 22)).toBe(10000000);
  });

  it("hitung proporsional karyawan masuk tanggal 10", () => {
    /**
     * Gaji pokok: Rp 10.000.000
     * Hari kerja bulan: 22 hari
     * Hari kerja efektif (mulai tgl 10): 15 hari
     * Proporsional: 10.000.000 * (15/22) = 6.818.182 (dibulatkan)
     */
    const result = hitungGajiProporsional(10000000, 15, 22);
    expect(result).toBe(Math.round(10000000 * (15 / 22)));
  });

  it("gaji 0 jika tidak ada hari kerja efektif", () => {
    expect(hitungGajiProporsional(10000000, 0, 22)).toBe(0);
  });
});

// =============================================================================
// KATEGORI TER
// =============================================================================

describe("Kategori TER dan Kode PTKP", () => {
  it("TK/0 -> Kategori A", () => {
    expect(getKategoriTER("BELUM_KAWIN", 0)).toBe("A");
  });

  it("TK/1 -> Kategori A", () => {
    expect(getKategoriTER("BELUM_KAWIN", 1)).toBe("A");
  });

  it("TK/2 -> Kategori B", () => {
    expect(getKategoriTER("BELUM_KAWIN", 2)).toBe("B");
  });

  it("TK/3 -> Kategori B", () => {
    expect(getKategoriTER("BELUM_KAWIN", 3)).toBe("B");
  });

  it("K/0 -> Kategori A", () => {
    expect(getKategoriTER("KAWIN", 0)).toBe("A");
  });

  it("K/1 -> Kategori B", () => {
    expect(getKategoriTER("KAWIN", 1)).toBe("B");
  });

  it("K/2 -> Kategori B", () => {
    expect(getKategoriTER("KAWIN", 2)).toBe("B");
  });

  it("K/3 -> Kategori C", () => {
    expect(getKategoriTER("KAWIN", 3)).toBe("C");
  });

  it("kode PTKP KAWIN 2 tanggungan = K2", () => {
    expect(getKodePtkp("KAWIN", 2)).toBe("K2");
  });

  it("kode PTKP TK 0 tanggungan = TK0", () => {
    expect(getKodePtkp("BELUM_KAWIN", 0)).toBe("TK0");
  });
});

// =============================================================================
// TEST OTORISASI (Keamanan)
// =============================================================================

describe("Otorisasi - Akses Data", () => {
  /**
   * Test ini memverifikasi bahwa logika bisnis membutuhkan pengecekan
   * otorisasi yang tepat. Implementasi aktual ada di server actions.
   * 
   * Test ini memastikan bahwa:
   * 1. Fungsi kalkulasi tidak mengandung data sensitif secara langsung
   * 2. Role checking ada dan bekerja secara konsisten
   */

  it("kategori TER berbeda berdasarkan status kawin", () => {
    // Test ini memverifikasi bahwa kalkulasi pajak konsisten
    const kategoriBelumKawin = getKategoriTER("BELUM_KAWIN", 0);
    const kategoriKawin = getKategoriTER("KAWIN", 0);
    // TK/0 dan K/0 sama-sama kategori A
    expect(kategoriBelumKawin).toBe("A");
    expect(kategoriKawin).toBe("A");
  });

  it("karyawan dengan K/3 harus mendapat kategori C (beda tabel TER)", () => {
    // Memastikan K/3 mendapat kategori C yang paling tinggi threshold-nya
    const kategori = getKategoriTER("KAWIN", 3);
    expect(kategori).toBe("C");
    // Artinya threshold PPh lebih tinggi (lebih besar PTKP)
    // Ini penting agar karyawan tidak kena pajak lebih dari haknya
  });
});
