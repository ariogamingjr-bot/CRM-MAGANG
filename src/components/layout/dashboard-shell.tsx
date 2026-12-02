"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sun, Moon, Menu, X } from "lucide-react";

interface DashboardShellProps {
  role: "ADMIN_HR" | "MANAGER" | "KARYAWAN";
  userName: string;
  user?: any;
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  userName,
  user,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("rolit_theme");
    if (savedTheme) {
      const dark = savedTheme === "dark";
      setIsDark(dark);
      if (dark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("rolit_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("rolit_theme", "light");
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
    } catch {
      router.push("/login");
    }
  }

  // Navigation Menu persis sesuai desain asli
  const allNavItems = [
    { label: "Dashboard", href: "/dashboard", roles: ["ADMIN_HR", "MANAGER", "KARYAWAN"] },
    { label: "Daftar Member", href: "/karyawan", roles: ["ADMIN_HR", "MANAGER", "KARYAWAN"] },
    { label: "Absensi & Shift", href: "/absensi", roles: ["ADMIN_HR", "MANAGER", "KARYAWAN"] },
    { label: "Cuti", href: "/cuti", roles: ["ADMIN_HR", "MANAGER", "KARYAWAN"] },
    { label: "Persetujuan", href: "/persetujuan", roles: ["ADMIN_HR", "MANAGER"] },
    { label: "Lembur", href: "/lembur", roles: ["ADMIN_HR", "MANAGER", "KARYAWAN"] },
    { label: "Payroll", href: "/payroll", roles: ["ADMIN_HR"] },
    { label: "Pengaturan", href: "/pengaturan", roles: ["ADMIN_HR"] },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(role));

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? "bg-[#0c1412] text-gray-100" : "bg-[#f4f7f5] text-gray-900"
      }`}
    >
      {/* Top Header persis seperti gambar desain asli pengguna */}
      <header
        className={`w-full sticky top-0 z-50 px-4 sm:px-6 py-3.5 border-b transition-colors ${
          isDark
            ? "bg-[#0c1412]/95 backdrop-blur border-[#182a24]"
            : "bg-white/95 backdrop-blur border-gray-200 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Brand Name */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex flex-col">
              <span className="font-bold text-base sm:text-lg tracking-tight hover:opacity-90 transition text-gray-900 dark:text-white">
                PT ROLIT INDO MANUFAKTUR
              </span>
              <span className="text-[10px] text-amber-500 font-semibold tracking-widest uppercase -mt-1 hidden sm:block">
                SISTEM MANAJEMEN HR & OPERASIONAL
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      isActive
                        ? isDark
                          ? "bg-[#182b24] text-white border border-[#254239]"
                          : "bg-gray-100 text-[#0a5c44] font-semibold"
                        : isDark
                        ? "text-gray-400 hover:text-gray-200 hover:bg-[#14231f]"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <span
              className={`hidden sm:inline-block font-medium ${
                isDark ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {userName || "Sari Dewi Kusuma"}
            </span>

            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
                isDark
                  ? "border-[#254239] bg-[#14231f] text-gray-200 hover:bg-[#1a302a]"
                  : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
              title="Ganti Tema Tampilan"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Mode terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">Mode gelap</span>
                </>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                isDark
                  ? "border-[#254239] bg-[#14231f] text-gray-200 hover:bg-[#1a302a]"
                  : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Keluar
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg border border-gray-500/20"
              aria-label="Buka Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className={`lg:hidden pt-3 pb-2 mt-2 border-t grid grid-cols-2 gap-1.5 ${
              isDark ? "border-[#182a24]" : "border-gray-200"
            }`}
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium ${
                    isActive
                      ? isDark
                        ? "bg-[#182b24] text-white"
                        : "bg-gray-100 text-[#0a5c44] font-semibold"
                      : isDark
                      ? "text-gray-400"
                      : "text-gray-600"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
