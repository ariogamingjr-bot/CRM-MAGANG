/**
 * Kalkulasi bisnis untuk HRIS
 * Semua fungsi ini di-unit test dengan Vitest.
 */

// =============================================================================
// GEOFENCE - HAVERSINE FORMULA
// =============================================================================

/**
 * Hitung jarak dua titik koordinat dalam meter menggunakan rumus Haversine.
 *
 * Contoh manual:
 * Titik A: lat=-6.208763, lon=106.845599 (Kantor)
 * Titik B: lat=-6.209000, lon=106.846000 (User)
 * Jarak ≈ ~50 meter
 */
export function hitungJarakHaversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Radius bumi dalam meter
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Cek apakah koordinat berada dalam radius geofence.
 */
export function dalamGeofence(
  latUser: number,
  lonUser: number,
  latKantor: number,
  lonKantor: number,
  radiusMeter: number
): boolean {
  const jarak = hitungJarakHaversine(latUser, lonUser, latKantor, lonKantor);
  return jarak <= radiusMeter;
}

// =============================================================================
// SHIFT DAN ABSENSI
// =============================================================================

export interface InfoShift {
  jamMasuk: string;      // "HH:mm"
  jamKeluar: string;     // "HH:mm"
  toleransiMenit: number;
  melewatiTengahMalam: boolean;
}

/**
 * Hitung menit terlambat berdasarkan waktu clock-in dan shift.
 * Toleransi sudah diperhitungkan.
 *
 * Contoh manual:
 * Shift masuk: 08:00, toleransi: 15 menit
 * Clock-in: 08:20 -> terlambat 20 menit, melebihi toleransi -> TERLAMBAT
 * Clock-in: 08:10 -> terlambat 10 menit, dalam toleransi -> HADIR
 */
export function hitungMenitTerlambat(
  waktuClockIn: Date,
  shift: InfoShift,
  offsetJamTimezone: number = 7
): number {
  // Konversi ke waktu lokal
  const lokal = new Date(waktuClockIn.getTime() + offsetJamTimezone * 3600000);
  const jamClockIn = lokal.getUTCHours() * 60 + lokal.getUTCMinutes();
  
  const [jamShift, menitShift] = shift.jamMasuk.split(":").map(Number);
  const jadwalMasukMenit = jamShift * 60 + menitShift;
  const batasTerlambat = jadwalMasukMenit + shift.toleransiMenit;
  
  if (jamClockIn <= batasTerlambat) return 0;
  return jamClockIn - jadwalMasukMenit;
}

/**
 * Hitung menit pulang cepat berdasarkan waktu clock-out dan shift.
 * Untuk shift yang melewati tengah malam, logika disesuaikan.
 *
 * Contoh manual:
 * Shift keluar: 17:00
 * Clock-out: 16:30 -> pulang cepat 30 menit
 * Clock-out: 17:10 -> tidak pulang cepat (0 menit)
 */
export function hitungMenitPulangCepat(
  waktuClockOut: Date,
  shift: InfoShift,
  offsetJamTimezone: number = 7
): number {
  const lokal = new Date(waktuClockOut.getTime() + offsetJamTimezone * 3600000);
  const jamClockOut = lokal.getUTCHours() * 60 + lokal.getUTCMinutes();
  
  const [jamShift, menitShift] = shift.jamKeluar.split(":").map(Number);
  let jadwalKeluarMenit = jamShift * 60 + menitShift;
  
  // Untuk shift malam yang melewati tengah malam,
  // jam keluar < jam masuk berarti sudah hari berikutnya
  if (shift.melewatiTengahMalam) {
    const [jamMasukShift] = shift.jamMasuk.split(":").map(Number);
    if (jamShift < jamMasukShift) {
      jadwalKeluarMenit += 24 * 60; // Tambah 24 jam
    }
    // Clock-out di hari berikutnya
    if (jamClockOut < 12 * 60) { // Sebelum siang = hari berikutnya
      const clockOutMenitTotal = jamClockOut + 24 * 60;
      if (clockOutMenitTotal >= jadwalKeluarMenit) return 0;
      return jadwalKeluarMenit - clockOutMenitTotal;
    }
  }
  
  if (jamClockOut >= jadwalKeluarMenit) return 0;
  return jadwalKeluarMenit - jamClockOut;
}

/**
 * Hitung jam kerja efektif (dalam jam desimal).
 */
export function hitungJamKerja(clockIn: Date, clockOut: Date): number {
  const selisihMs = clockOut.getTime() - clockIn.getTime();
  return selisihMs / (1000 * 60 * 60);
}

/**
 * Hitung menit lembur setelah jam keluar shift.
 *
 * Contoh manual:
 * Shift keluar: 17:00
 * Clock-out: 19:00 -> lembur 120 menit
 */
export function hitungMenitLembur(
  waktuClockOut: Date,
  shift: InfoShift,
  offsetJamTimezone: number = 7
): number {
  const lokal = new Date(waktuClockOut.getTime() + offsetJamTimezone * 3600000);
  const jamClockOut = lokal.getUTCHours() * 60 + lokal.getUTCMinutes();
  
  const [jamShift, menitShift] = shift.jamKeluar.split(":").map(Number);
  const jadwalKeluarMenit = jamShift * 60 + menitShift;
  
  if (jamClockOut <= jadwalKeluarMenit) return 0;
  return jamClockOut - jadwalKeluarMenit;
}

// =============================================================================
// CUTI - HITUNG HARI KERJA EFEKTIF
// =============================================================================

export interface HariLiburSet {
  has: (tanggalStr: string) => boolean;
}

/**
 * Hitung jumlah hari kerja efektif antara dua tanggal (inklusif).
 * Hari Sabtu, Minggu, dan hari libur nasional tidak dihitung.
 *
 * Contoh manual:
 * Mulai: Senin 21 Okt 2026, Selesai: Rabu 23 Okt 2026
 * -> 3 hari kerja (Senin, Selasa, Rabu)
 *
 * Mulai: Jumat 23 Okt, Selesai: Senin 26 Okt
 * -> 2 hari kerja (Jumat, Senin) - Sabtu Minggu tidak dihitung
 */
export function hitungHariKerjaEfektif(
  tanggalMulai: Date,
  tanggalSelesai: Date,
  hariLibur: HariLiburSet
): number {
  let count = 0;
  const current = new Date(tanggalMulai);
  current.setHours(0, 0, 0, 0);
  const end = new Date(tanggalSelesai);
  end.setHours(0, 0, 0, 0);
  
  while (current <= end) {
    const dayOfWeek = current.getDay(); // 0=Minggu, 6=Sabtu
    const dateStr = current.toISOString().split("T")[0];
    
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !hariLibur.has(dateStr)) {
      count++;
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

/**
 * Validasi apakah ada bentrok dengan pengajuan cuti yang ada.
 *
 * Contoh: 
 * Cuti existing: 21 Okt - 23 Okt
 * Pengajuan baru: 22 Okt - 25 Okt -> BENTROK
 * Pengajuan baru: 24 Okt - 25 Okt -> TIDAK BENTROK
 */
export function cekBentrokCuti(
  newMulai: Date,
  newSelesai: Date,
  existing: Array<{ tanggalMulai: Date; tanggalSelesai: Date }>
): boolean {
  return existing.some(
    (e) =>
      newMulai <= e.tanggalSelesai && newSelesai >= e.tanggalMulai
  );
}

// =============================================================================
// PAYROLL - BPJS
// =============================================================================

export interface KonfigBpjs {
  kesPersenKaryawan: number;
  kesPersenPerusahaan: number;
  kesBatasUpah: number;
  jhtPersenKaryawan: number;
  jhtPersenPerusahaan: number;
  jpPersenKaryawan: number;
  jpPersenPerusahaan: number;
  jpBatasUpah: number;
  jkkPersen: number;  // Sesuai kelas risiko
  jkmPersen: number;
}

export interface HasilBpjs {
  kesKaryawan: number;
  kesPerusahaan: number;
  jhtKaryawan: number;
  jhtPerusahaan: number;
  jpKaryawan: number;
  jpPerusahaan: number;
  jkkPerusahaan: number;
  jkmPerusahaan: number;
  totalPotonganKaryawan: number;
  totalBebanPerusahaan: number;
}

/**
 * Hitung iuran BPJS untuk satu karyawan dalam satu bulan.
 * Semua nilai dalam Rupiah (bilangan bulat, dibulatkan).
 *
 * Contoh manual:
 * Upah: Rp 10.000.000
 * BPJS Kesehatan karyawan: min(10jt, 12jt) * 1% = 100.000
 * BPJS Kesehatan perusahaan: min(10jt, 12jt) * 4% = 400.000
 * JHT karyawan: 10jt * 2% = 200.000
 * JHT perusahaan: 10jt * 3.7% = 370.000
 * JP karyawan: min(10jt, 10.042.300) * 1% = 100.000
 * JP perusahaan: min(10jt, 10.042.300) * 2% = 200.000
 */
export function hitungBpjs(
  upahKotor: number,
  config: KonfigBpjs
): HasilBpjs {
  // BPJS Kesehatan (ada batas upah maksimum)
  const upahKes = Math.min(upahKotor, config.kesBatasUpah);
  const kesKaryawan = Math.round(upahKes * config.kesPersenKaryawan);
  const kesPerusahaan = Math.round(upahKes * config.kesPersenPerusahaan);
  
  // JHT (tidak ada batas upah)
  const jhtKaryawan = Math.round(upahKotor * config.jhtPersenKaryawan);
  const jhtPerusahaan = Math.round(upahKotor * config.jhtPersenPerusahaan);
  
  // JP (ada batas upah)
  const upahJp = Math.min(upahKotor, config.jpBatasUpah);
  const jpKaryawan = Math.round(upahJp * config.jpPersenKaryawan);
  const jpPerusahaan = Math.round(upahJp * config.jpPersenPerusahaan);
  
  // JKK dan JKM (hanya perusahaan)
  const jkkPerusahaan = Math.round(upahKotor * config.jkkPersen);
  const jkmPerusahaan = Math.round(upahKotor * config.jkmPersen);
  
  return {
    kesKaryawan,
    kesPerusahaan,
    jhtKaryawan,
    jhtPerusahaan,
    jpKaryawan,
    jpPerusahaan,
    jkkPerusahaan,
    jkmPerusahaan,
    totalPotonganKaryawan: kesKaryawan + jhtKaryawan + jpKaryawan,
    totalBebanPerusahaan: kesPerusahaan + jhtPerusahaan + jpPerusahaan + jkkPerusahaan + jkmPerusahaan,
  };
}

// =============================================================================
// PAYROLL - LEMBUR
// =============================================================================

export interface KonfigLembur {
  upahBulanan: number;        // Gaji pokok + tunjangan tetap
  hariKerjaAtauLibur: "KERJA" | "LIBUR";
  multiplierLiburJam1?: number;  // Default 2x
  multiplierLiburJamBerikut?: number; // Default 3x
}

/**
 * Hitung upah lembur sesuai Kepmenakertrans 102/2004.
 * Upah per jam = 1/173 x upah bulanan (gaji pokok + tunjangan tetap)
 *
 * Hari Kerja:
 * - Jam pertama: 1.5x upah per jam
 * - Jam berikutnya: 2x upah per jam
 *
 * Hari Libur/Istirahat (konfigurasi, default mengikuti Kepmenakertrans):
 * - Jam 1-8: 2x
 * - Jam 9+: 3x
 *
 * Contoh manual (hari kerja, 3 jam lembur):
 * Upah bulanan: Rp 9.000.000
 * Upah per jam: 9.000.000/173 = Rp 52.023
 * Jam 1: 52.023 * 1.5 = Rp 78.035
 * Jam 2 dan 3: 52.023 * 2 * 2 = Rp 208.092
 * Total: Rp 286.127
 *
 * CATATAN: Semua nilai dibulatkan ke Rupiah terdekat.
 */
export function hitungUpahLembur(
  totalMenitLembur: number,
  config: KonfigLembur
): number {
  if (totalMenitLembur <= 0) return 0;
  
  const upahPerJam = config.upahBulanan / 173;
  const totalJam = totalMenitLembur / 60;
  
  let totalUpah = 0;
  
  if (config.hariKerjaAtauLibur === "KERJA") {
    // Hari kerja: jam pertama 1.5x, berikutnya 2x
    if (totalJam <= 1) {
      totalUpah = upahPerJam * 1.5 * totalJam;
    } else {
      totalUpah = upahPerJam * 1.5; // Jam pertama
      totalUpah += upahPerJam * 2 * (totalJam - 1); // Selebihnya
    }
  } else {
    // Hari libur: sesuai konfigurasi (default mengikuti Kepmenakertrans 102/2004)
    const mul1 = config.multiplierLiburJam1 ?? 2;
    const mul2 = config.multiplierLiburJamBerikut ?? 3;
    const batasJam = 8; // Kepmenakertrans: 8 jam pertama dengan tarif berbeda
    
    if (totalJam <= batasJam) {
      totalUpah = upahPerJam * mul1 * totalJam;
    } else {
      totalUpah = upahPerJam * mul1 * batasJam;
      totalUpah += upahPerJam * mul2 * (totalJam - batasJam);
    }
  }
  
  return Math.round(totalUpah);
}

// =============================================================================
// PAYROLL - PPH 21 (PP 58/2023, PMK 168/2023)
// =============================================================================

export interface TarifTER {
  batasBawah: number;
  batasAtas: number | null;
  tarif: number; // Persentase desimal (0.05 = 5%)
}

export interface TarifProgresif {
  batasBawah: number;
  batasAtas: number | null;
  tarif: number;
}

export interface KonfigPPh21 {
  terTable: TarifTER[];
  progresifTable: TarifProgresif[];
  ptkp: number;           // Per tahun
  kategoriTer: "A" | "B" | "C";
  bulan: number;          // 1-12
  pphDibayarSebelumnya?: number; // Total PPh Jan-Nov (dipakai bulan Desember)
  biayaJabatanPersen?: number;   // Default 0.05 (5%)
  biayaJabatanMaks?: number;     // Default 500.000/bulan
}

/**
 * Dapatkan tarif TER berdasarkan kategori dan penghasilan bruto bulanan.
 *
 * Contoh: Kategori A, penghasilan Rp 8.000.000
 * -> Cari di tabel TER kategori A antara 7.500.001 - 8.550.000
 * -> Tarif 3%
 */
export function getTarifTER(
  penghasilanBruto: number,
  terTable: TarifTER[]
): number {
  const baris = terTable.find(
    (t) =>
      penghasilanBruto >= t.batasBawah &&
      (t.batasAtas === null || penghasilanBruto <= t.batasAtas)
  );
  return baris?.tarif ?? 0;
}

/**
 * Hitung PPh 21 menggunakan metode TER (PP 58/2023, PMK 168/2023).
 *
 * Bulan Januari-November:
 * PPh = tarif TER x penghasilan bruto bulanan
 *
 * Bulan Desember (atau resign):
 * 1. Hitung penghasilan bruto setahun
 * 2. Kurangi biaya jabatan (5%, maks 6jt/tahun)
 * 3. Kurangi iuran pensiun/JHT yang dibayar karyawan
 * 4. Kurangi PTKP
 * 5. Hitung PPh dengan tarif progresif Pasal 17
 * 6. Kurangi PPh yang sudah dipotong Jan-Nov
 *
 * Contoh manual (Jan-Nov, Kategori A, bruto Rp 8.000.000):
 * Tarif TER kategori A untuk Rp 8.000.000 = 3%
 * PPh 21 = 8.000.000 * 3% = Rp 240.000
 */
export function hitungPPh21(
  penghasilanBrutoPerBulan: number,
  config: KonfigPPh21
): number {
  if (config.bulan >= 1 && config.bulan <= 11) {
    // Metode TER: Jan-Nov
    const tarif = getTarifTER(penghasilanBrutoPerBulan, config.terTable);
    return Math.round(penghasilanBrutoPerBulan * tarif);
  }
  
  // Bulan Desember atau resign: hitung ulang setahun penuh
  return hitungPPh21Desember(penghasilanBrutoPerBulan, config);
}

/**
 * Hitung PPh 21 bulan Desember dengan tarif progresif Pasal 17.
 *
 * Contoh manual:
 * Karyawan K/1 (PTKP Rp 63.000.000)
 * Gaji pokok: Rp 10.000.000/bulan
 * Penghasilan bruto setahun: 10.000.000 * 12 = Rp 120.000.000
 * Biaya jabatan: min(5% * 120jt, 6jt) = Rp 6.000.000
 * JHT karyawan setahun: 10jt * 2% * 12 = Rp 2.400.000
 * PKP = 120jt - 6jt - 2.4jt - 63jt = Rp 48.600.000
 * PPh Pasal 17: 5% * 48.600.000 = Rp 2.430.000
 * PPh sudah dipotong Jan-Nov: 11 * X
 * PPh Desember = 2.430.000 - (Jan-Nov)
 */
export function hitungPPh21Desember(
  penghasilanBrutoPerBulan: number,
  config: KonfigPPh21
): number {
  const biayaJabatanPersen = config.biayaJabatanPersen ?? 0.05;
  const biayaJabatanMaksBulan = config.biayaJabatanMaks ?? 500000;
  
  const brutoSetahun = penghasilanBrutoPerBulan * 12;
  
  // Biaya jabatan: 5% dari bruto, maks Rp 6.000.000/tahun
  const biayaJabatanSetahun = Math.min(
    brutoSetahun * biayaJabatanPersen,
    biayaJabatanMaksBulan * 12
  );
  
  const pkp = Math.max(0, brutoSetahun - biayaJabatanSetahun - config.ptkp);
  
  // Hitung PPh dengan tarif progresif
  let pphSetahun = 0;
  let sisa = pkp;
  
  for (const lapisan of config.progresifTable) {
    if (sisa <= 0) break;
    
    const batasAtas = lapisan.batasAtas ?? Infinity;
    const lapisanWidth = batasAtas - lapisan.batasBawah;
    const kenaLapisan = Math.min(sisa, lapisanWidth);
    
    pphSetahun += kenaLapisan * lapisan.tarif;
    sisa -= kenaLapisan;
  }
  
  pphSetahun = Math.round(pphSetahun);
  
  // PPh Desember = Total tahunan - yang sudah dipotong Jan-Nov
  const pphDesember = pphSetahun - (config.pphDibayarSebelumnya ?? 0);
  return Math.max(0, pphDesember);
}

// =============================================================================
// PAYROLL - PROPORSIONAL
// =============================================================================

/**
 * Hitung gaji proporsional untuk karyawan yang masuk/resign di tengah bulan.
 *
 * Contoh manual:
 * Gaji pokok: Rp 10.000.000
 * Hari kerja bulan ini: 22 hari
 * Hari kerja efektif (masuk tgl 10): 15 hari
 * Gaji proporsional: 10.000.000 * (15/22) = Rp 6.818.182 -> dibulatkan ke Rp 6.818.182
 */
export function hitungGajiProporsional(
  gajiPenuh: number,
  hariKerjaEfektif: number,
  hariKerjaBulan: number
): number {
  if (hariKerjaBulan <= 0) return 0;
  if (hariKerjaEfektif >= hariKerjaBulan) return gajiPenuh;
  return Math.round(gajiPenuh * (hariKerjaEfektif / hariKerjaBulan));
}

// =============================================================================
// KATEGORI TER BERDASARKAN STATUS PTKP
// =============================================================================

/**
 * Tentukan kategori TER berdasarkan status perkawinan dan tanggungan.
 * Kategori A: TK/0, TK/1, K/0
 * Kategori B: TK/2, TK/3, K/1, K/2
 * Kategori C: K/3
 */
export function getKategoriTER(
  statusPerkawinan: "BELUM_KAWIN" | "KAWIN" | "CERAI_HIDUP" | "CERAI_MATI",
  jumlahTanggungan: number
): "A" | "B" | "C" {
  const isKawin =
    statusPerkawinan === "KAWIN";
  
  if (!isKawin) {
    // TK
    if (jumlahTanggungan <= 1) return "A"; // TK/0, TK/1
    return "B"; // TK/2, TK/3
  } else {
    // K
    if (jumlahTanggungan === 0) return "A"; // K/0
    if (jumlahTanggungan <= 2) return "B";  // K/1, K/2
    return "C"; // K/3
  }
}

/**
 * Dapatkan kode PTKP berdasarkan status perkawinan dan tanggungan.
 * Contoh: KAWIN, 2 tanggungan -> "K2"
 */
export function getKodePtkp(
  statusPerkawinan: "BELUM_KAWIN" | "KAWIN" | "CERAI_HIDUP" | "CERAI_MATI",
  jumlahTanggungan: number
): string {
  const isKawin = statusPerkawinan === "KAWIN";
  const prefix = isKawin ? "K" : "TK";
  return `${prefix}${Math.min(jumlahTanggungan, 3)}`;
}

// =============================================================================
// KELAS RISIKO JKK BPJS
// =============================================================================

export const PERSEN_JKK: Record<string, number> = {
  KELAS_1: 0.0024,  // 0.24%
  KELAS_2: 0.0054,  // 0.54%
  KELAS_3: 0.0089,  // 0.89%
  KELAS_4: 0.0127,  // 1.27%
  KELAS_5: 0.0174,  // 1.74%
};

export function getPersenJKK(kelasRisiko: string): number {
  return PERSEN_JKK[kelasRisiko] ?? 0.0024;
}
