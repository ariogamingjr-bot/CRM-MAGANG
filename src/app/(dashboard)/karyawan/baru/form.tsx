"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface Option {
  id: string;
  nama?: string;
  namaLengkap?: string;
  jabatan?: { nama: string } | null;
}

interface FormProps {
  departemenList: { id: string; nama: string }[];
  jabatanList: { id: string; nama: string }[];
  atasanList: { id: string; namaLengkap: string; jabatan?: { nama: string } | null }[];
}

export function TambahKaryawanForm({
  departemenList,
  jabatanList,
  atasanList,
}: FormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    namaLengkap: "",
    nikKtp: "",
    npwp: "",
    email: "",
    tempatLahir: "",
    tanggalLahir: "1995-01-01",
    jenisKelamin: "LAKI_LAKI",
    agama: "ISLAM",
    statusPerkawinan: "BELUM_KAWIN",
    jumlahTanggungan: 0,
    alamat: "",
    nomorHp: "",
    namaKontakDarurat: "",
    hubunganKontakDarurat: "Orang Tua",
    nomorHpKontakDarurat: "",
    namaBank: "BCA",
    nomorRekening: "",
    namaPemilikRekening: "",
    departemenId: departemenList[0]?.id ?? "",
    jabatanId: jabatanList[0]?.id ?? "",
    atasanId: "",
    tanggalMasuk: new Date().toISOString().split("T")[0],
    statusKaryawan: "PROBATION",
    tanggalMulaiKontrak: "",
    tanggalBerakhirKontrak: "",
    gajiPokok: 6000000,
    tunjanganJabatan: 500000,
    tunjanganTransportasi: 500000,
    uangMakanHarian: 50000,
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/karyawan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan data karyawan");
        return;
      }

      setSuccess(`Karyawan berhasil didaftarkan dengan NIK ${data.karyawan.nikKaryawan}. Password awal: ${data.defaultPassword}`);
      setTimeout(() => {
        router.push(`/karyawan/${data.karyawan.id}`);
      }, 1500);
    } catch {
      setError("Terjadi kesalahan koneksi server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-md text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Bagian 1: Data Identitas & Pribadi */}
      <div className="bg-white p-5 border border-border rounded-md shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-foreground border-b border-border pb-2">
          1. Data Pribadi & Identitas
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Nama Lengkap Sesuai KTP *</label>
            <input
              type="text"
              name="namaLengkap"
              required
              value={formData.namaLengkap}
              onChange={handleChange}
              placeholder="Contoh: Ahmad Fauzi"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">NIK KTP (16 Digit) *</label>
            <input
              type="text"
              name="nikKtp"
              required
              maxLength={16}
              value={formData.nikKtp}
              onChange={handleChange}
              placeholder="3174xxxxxxxxxxxx"
              className="input-base text-xs font-mono"
            />
          </div>

          <div>
            <label className="form-label">NPWP (15/16 Digit)</label>
            <input
              type="text"
              name="npwp"
              value={formData.npwp}
              onChange={handleChange}
              placeholder="012345678901234"
              className="input-base text-xs font-mono"
            />
          </div>

          <div>
            <label className="form-label">Alamat Email Perusahaan *</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="ahmad.fauzi@company.co.id"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Tempat Lahir *</label>
            <input
              type="text"
              name="tempatLahir"
              required
              value={formData.tempatLahir}
              onChange={handleChange}
              placeholder="Jakarta"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Tanggal Lahir *</label>
            <input
              type="date"
              name="tanggalLahir"
              required
              value={formData.tanggalLahir}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Jenis Kelamin *</label>
            <select
              name="jenisKelamin"
              value={formData.jenisKelamin}
              onChange={handleChange}
              className="input-base text-xs"
            >
              <option value="LAKI_LAKI">Laki-laki</option>
              <option value="PEREMPUAN">Perempuan</option>
            </select>
          </div>

          <div>
            <label className="form-label">Agama *</label>
            <select
              name="agama"
              value={formData.agama}
              onChange={handleChange}
              className="input-base text-xs"
            >
              <option value="ISLAM">Islam</option>
              <option value="KRISTEN_PROTESTAN">Kristen Protestan</option>
              <option value="KRISTEN_KATOLIK">Kristen Katolik</option>
              <option value="HINDU">Hindu</option>
              <option value="BUDDHA">Buddha</option>
              <option value="KONGHUCU">Konghucu</option>
            </select>
          </div>

          <div>
            <label className="form-label">Status Perkawinan *</label>
            <select
              name="statusPerkawinan"
              value={formData.statusPerkawinan}
              onChange={handleChange}
              className="input-base text-xs"
            >
              <option value="BELUM_KAWIN">Belum Kawin (TK)</option>
              <option value="KAWIN">Kawin (K)</option>
              <option value="CERAI_HIDUP">Cerai Hidup</option>
              <option value="CERAI_MATI">Cerai Mati</option>
            </select>
          </div>

          <div>
            <label className="form-label">Jumlah Tanggungan (0-3)</label>
            <input
              type="number"
              name="jumlahTanggungan"
              min={0}
              max={3}
              value={formData.jumlahTanggungan}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Nomor WhatsApp / HP *</label>
            <input
              type="text"
              name="nomorHp"
              required
              value={formData.nomorHp}
              onChange={handleChange}
              placeholder="081234567890"
              className="input-base text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="form-label">Alamat Domisili Lengkap *</label>
            <textarea
              name="alamat"
              rows={2}
              required
              value={formData.alamat}
              onChange={handleChange}
              placeholder="Jl. Nama Jalan No. XX, Kelurahan, Kecamatan, Kota"
              className="input-base text-xs"
            />
          </div>
        </div>
      </div>

      {/* Bagian 2: Kontak Darurat */}
      <div className="bg-white p-5 border border-border rounded-md shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-foreground border-b border-border pb-2">
          2. Kontak Darurat
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="form-label">Nama Kontak Darurat *</label>
            <input
              type="text"
              name="namaKontakDarurat"
              required
              value={formData.namaKontakDarurat}
              onChange={handleChange}
              placeholder="Nama keluarga"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Hubungan *</label>
            <input
              type="text"
              name="hubunganKontakDarurat"
              required
              value={formData.hubunganKontakDarurat}
              onChange={handleChange}
              placeholder="Suami / Istri / Orang Tua"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Nomor HP Kontak Darurat *</label>
            <input
              type="text"
              name="nomorHpKontakDarurat"
              required
              value={formData.nomorHpKontakDarurat}
              onChange={handleChange}
              placeholder="0812xxxxxxxx"
              className="input-base text-xs"
            />
          </div>
        </div>
      </div>

      {/* Bagian 3: Kepegawaian & Penempatan */}
      <div className="bg-white p-5 border border-border rounded-md shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-foreground border-b border-border pb-2">
          3. Penempatan & Status Kerja
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Departemen *</label>
            <select
              name="departemenId"
              value={formData.departemenId}
              onChange={handleChange}
              className="input-base text-xs"
            >
              {departemenList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Jabatan *</label>
            <select
              name="jabatanId"
              value={formData.jabatanId}
              onChange={handleChange}
              className="input-base text-xs"
            >
              {jabatanList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Atasan Langsung (Manager/Supervisor)</label>
            <select
              name="atasanId"
              value={formData.atasanId}
              onChange={handleChange}
              className="input-base text-xs"
            >
              <option value="">Tidak ada (Top level)</option>
              {atasanList.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.namaLengkap} ({a.jabatan?.nama ?? "Atasan"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Status Kepegawaian *</label>
            <select
              name="statusKaryawan"
              value={formData.statusKaryawan}
              onChange={handleChange}
              className="input-base text-xs"
            >
              <option value="PROBATION">Probation (Masa Percobaan)</option>
              <option value="PKWT">PKWT (Kontrak Waktu Tertentu)</option>
              <option value="PKWTT">PKWTT (Tetap)</option>
            </select>
          </div>

          <div>
            <label className="form-label">Tanggal Mulai Bekerja *</label>
            <input
              type="date"
              name="tanggalMasuk"
              required
              value={formData.tanggalMasuk}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Tanggal Berakhir Kontrak (Jika PKWT/Probation)</label>
            <input
              type="date"
              name="tanggalBerakhirKontrak"
              value={formData.tanggalBerakhirKontrak}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>
        </div>
      </div>

      {/* Bagian 4: Gaji & Rekening Bank */}
      <div className="bg-white p-5 border border-border rounded-md shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-foreground border-b border-border pb-2">
          4. Komponen Gaji Pokok & Rekening Payroll
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">Gaji Pokok (Rp) *</label>
            <input
              type="number"
              name="gajiPokok"
              min={0}
              required
              value={formData.gajiPokok}
              onChange={handleChange}
              className="input-base text-xs font-semibold"
            />
          </div>

          <div>
            <label className="form-label">Tunjangan Jabatan (Rp)</label>
            <input
              type="number"
              name="tunjanganJabatan"
              min={0}
              value={formData.tunjanganJabatan}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Tunjangan Transport (Rp)</label>
            <input
              type="number"
              name="tunjanganTransportasi"
              min={0}
              value={formData.tunjanganTransportasi}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Uang Makan / Hari Hadir (Rp)</label>
            <input
              type="number"
              name="uangMakanHarian"
              min={0}
              value={formData.uangMakanHarian}
              onChange={handleChange}
              className="input-base text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border">
          <div>
            <label className="form-label">Nama Bank</label>
            <input
              type="text"
              name="namaBank"
              value={formData.namaBank}
              onChange={handleChange}
              placeholder="BCA / Mandiri / BNI / BRI"
              className="input-base text-xs"
            />
          </div>

          <div>
            <label className="form-label">Nomor Rekening</label>
            <input
              type="text"
              name="nomorRekening"
              value={formData.nomorRekening}
              onChange={handleChange}
              placeholder="1234567890"
              className="input-base text-xs font-mono"
            />
          </div>

          <div>
            <label className="form-label">Nama Pemilik Rekening</label>
            <input
              type="text"
              name="namaPemilikRekening"
              value={formData.namaPemilikRekening}
              onChange={handleChange}
              placeholder="Sesuai buku tabungan"
              className="input-base text-xs"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Menyimpan Data...
            </>
          ) : (
            "Simpan & Daftarkan Karyawan"
          )}
        </button>
      </div>
    </form>
  );
}
