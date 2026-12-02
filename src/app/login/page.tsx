"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Username atau kata sandi salah.");
        return;
      }

      const role = (data.role as string) || "ADMIN_HR";
      const targetUrl = role === "KARYAWAN" ? "/portal" : "/dashboard";

      window.location.href = targetUrl;
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm px-4 sm:px-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 text-center sm:text-left">
        Masuk ke Buku Kas
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="username"
            className="block text-xs font-medium text-gray-700 mb-1.5"
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            disabled={loading}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition text-gray-900 shadow-sm"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-medium text-gray-700 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition text-gray-900 shadow-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              tabIndex={-1}
              aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !username || !password}
          className="w-full py-2.5 px-4 bg-[#0a5c44] hover:bg-[#074735] text-white text-sm font-semibold rounded-lg shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Memproses...
            </>
          ) : (
            "Masuk"
          )}
        </button>

        <div className="text-center pt-1">
          <a
            href="#daftar"
            onClick={(e) => {
              e.preventDefault();
              alert("Fitur pendaftaran akun baru dapat dilakukan melalui Admin HR.");
            }}
            className="text-xs text-[#0a5c44] hover:underline font-medium"
          >
            Belum punya akun? Daftar
          </a>
        </div>

        <p className="text-center text-xs text-gray-400 pt-3">
          Akun contoh: <span className="font-mono text-gray-600">admin</span> /{" "}
          <span className="font-mono text-gray-600">admin123</span>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#f8faf9]">
      {/* Kolom Kiri: Hero Banner dengan Wave Gradient Dark */}
      <div className="relative w-full md:w-1/2 min-h-[320px] md:min-h-screen flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden bg-[#0c101d]">
        {/* Latar Belakang Wave Fluid Gradient Modern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-85"
          style={{
            background: `
              radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.45) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(13, 148, 136, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 50% 50%, rgba(147, 51, 234, 0.35) 0%, transparent 60%),
              linear-gradient(135deg, #090d16 0%, #151828 50%, #0d1e24 100%)
            `,
          }}
        />

        {/* Dynamic Curved Wave Graphic Overlay */}
        <svg
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,300 C300,500 400,100 700,400 C900,600 1000,300 1000,300 L1000,1000 L0,1000 Z"
            fill="url(#wave-grad)"
          />
          <defs>
            <linearGradient id="wave-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#c084fc" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.5" />
            </linearGradient>
          </defs>
        </svg>

        {/* Konten Hero Kiri */}
        <div className="relative z-10 my-auto py-8">
          <p className="text-amber-400 font-bold text-xs sm:text-sm tracking-widest uppercase mb-4">
            PT ROLIT INDO MANUFAKTUR
          </p>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1] mb-6">
            YOUR HAIR YOU SKIN
            <br />
            YOUR LIFE.
          </h1>

          <p className="text-gray-300 text-xs sm:text-sm max-w-md leading-relaxed font-normal">
            Isi pemasukan dan pengeluaran setiap hari, lalu baca ringkasannya per
            bulan atau cetak sebagai Excel dan PDF.
          </p>
        </div>

        <div className="relative z-10 text-[11px] text-gray-500">
          © {new Date().getFullYear()} PT Rolit Indo Manufaktur. All rights reserved.
        </div>
      </div>

      {/* Kolom Kanan: Form Login */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-[#f8faf9]">
        <Suspense
          fallback={
            <div className="flex items-center justify-center text-xs text-gray-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#0a5c44]" />
              Memuat form...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
