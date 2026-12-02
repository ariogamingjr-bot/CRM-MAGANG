"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan, coba lagi.");
        return;
      }

      // Redirect sesuai peran
      const role = data.role as string;
      if (data.harusGantiPassword) {
        router.push("/ganti-password?first=true");
      } else if (role === "ADMIN_HR" || role === "MANAGER") {
        router.push(redirect.startsWith("/portal") ? "/dashboard" : redirect);
      } else {
        router.push(redirect.startsWith("/dashboard") ? "/portal" : redirect);
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 bg-primary rounded-[6px] flex items-center justify-center mb-3">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">HRIS Kantor</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Sistem Manajemen Sumber Daya Manusia
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-[6px] border border-border shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground mb-5">Masuk ke Akun</h2>

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="form-label">
                  Alamat Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@perusahaan.co.id"
                  className="input-base"
                  disabled={loading}
                  aria-describedby={error ? "login-error" : undefined}
                />
              </div>

              <div>
                <label htmlFor="password" className="form-label">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="input-base pr-10"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error message - generic untuk keamanan */}
              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="alert-error text-xs"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="btn-primary w-full justify-center"
                id="btn-login"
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
            </div>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Lupa kata sandi? Hubungi Admin HR untuk reset akun.
        </p>
      </div>
    </div>
  );
}
