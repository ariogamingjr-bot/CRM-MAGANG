"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  user: {
    namaLengkap: string;
    role: "ADMIN_HR" | "MANAGER" | "KARYAWAN";
    email: string;
  };
}

export function Header({ user }: HeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  const roleLabels = {
    ADMIN_HR: { label: "Admin HR", variant: "default" as const },
    MANAGER: { label: "Manager", variant: "secondary" as const },
    KARYAWAN: { label: "Karyawan", variant: "outline" as const },
  };

  const roleInfo = roleLabels[user.role] ?? {
    label: user.role,
    variant: "outline" as const,
  };

  const todayStr = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <header className="h-16 border-b border-border bg-white px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground font-medium">
          {todayStr} (WIB)
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* User Badge & Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
            <User className="w-4 h-4" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {user.namaLengkap}
              </span>
              <Badge variant={roleInfo.variant} className="text-[10px] px-1.5 py-0">
                {roleInfo.label}
              </Badge>
            </div>
            <span className="text-[11px] text-muted-foreground block -mt-0.5">
              {user.email}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          title="Keluar dari akun"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-red-600 px-2.5 py-1.5 rounded-md hover:bg-red-50 transition-colors border border-transparent hover:border-red-200 ml-2"
        >
          {loggingOut ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span className="hidden md:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
