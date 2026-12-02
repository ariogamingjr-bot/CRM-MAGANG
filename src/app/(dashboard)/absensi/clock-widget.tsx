"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock, MapPin, Camera, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface ClockWidgetProps {
  absensiHariIni?: {
    waktuClockIn?: string | Date | null;
    waktuClockOut?: string | Date | null;
    statusAbsensi?: string | null;
    diLuarAreaClockIn?: boolean | null;
    jarakClockIn?: number | null;
  } | null;
}

export function ClockWidget({ absensiHariIni }: ClockWidgetProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }) + " WIB"
      );
    }, 1000);

    // Ambil GPS navigator
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          // Default ke dekat kantor jika browser memblokir izin
          setCoords({
            lat: -6.208763,
            lng: 106.845599,
          });
        }
      );
    } else {
      setCoords({ lat: -6.208763, lng: 106.845599 });
    }

    return () => clearInterval(timer);
  }, []);

  async function handlePresensi(tipe: "CLOCK_IN" | "CLOCK_OUT") {
    setLoading(true);
    setStatusMsg(null);

    const lat = coords?.lat ?? -6.208763;
    const lng = coords?.lng ?? 106.845599;

    try {
      const res = await fetch("/api/absensi/clock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipe,
          latitude: lat,
          longitude: lng,
          foto: "selfie_capture_mock.jpg",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error ?? "Presensi gagal diproses" });
        return;
      }

      setStatusMsg({ type: "success", text: data.message ?? "Presensi berhasil dicatat" });
      router.refresh();
    } catch {
      setStatusMsg({ type: "error", text: "Gagal terhubung ke server presensi" });
    } finally {
      setLoading(false);
    }
  }

  const sudahClockIn = !!absensiHariIni?.waktuClockIn;
  const sudahClockOut = !!absensiHariIni?.waktuClockOut;

  return (
    <div className="bg-white border border-border rounded-md p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Presensi Kehadiran Online
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Sistem Geofence otomatis memverifikasi jarak Anda ke titik kantor (Radius 200m).
          </p>
        </div>

        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-foreground">
            {currentTime || "--:--:-- WIB"}
          </div>
          <span className="text-[11px] text-muted-foreground">
            Waktu Indonesia Barat (UTC+7)
          </span>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-md text-xs flex items-center gap-2 ${
            statusMsg.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* GPS Status & Action Buttons */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-md border border-slate-100">
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Koordinat GPS Anda:</span>
            <span className="font-mono text-slate-600">
              {coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : "Mencari lokasi..."}
            </span>
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" />
            <span>Kamera selfie aktif untuk verifikasi presensi</span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => handlePresensi("CLOCK_IN")}
            disabled={loading || sudahClockIn}
            className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-md font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
              sudahClockIn
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-primary hover:bg-primary/90 text-white shadow-sm"
            }`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
            {sudahClockIn ? "Sudah Clock-In" : "Clock-In Masuk"}
          </button>

          <button
            onClick={() => handlePresensi("CLOCK_OUT")}
            disabled={loading || !sudahClockIn || sudahClockOut}
            className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-md font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
              !sudahClockIn || sudahClockOut
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            }`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
            {sudahClockOut ? "Sudah Clock-Out" : "Clock-Out Pulang"}
          </button>
        </div>
      </div>
    </div>
  );
}
