"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  FileCheck2,
  Clock,
  DollarSign,
  ShieldAlert,
  Settings,
  UserCheck,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role: "ADMIN_HR" | "MANAGER" | "KARYAWAN";
  userName: string;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const adminMenu = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Data Karyawan", href: "/karyawan", icon: Users },
    { label: "Absensi & Shift", href: "/absensi", icon: CalendarCheck },
    { label: "Pengajuan Cuti", href: "/cuti", icon: CalendarDays },
    { label: "Persetujuan", href: "/persetujuan", icon: FileCheck2 },
    { label: "Lembur", href: "/lembur", icon: Clock },
    { label: "Payroll", href: "/payroll", icon: DollarSign },
    { label: "Audit Log", href: "/audit-log", icon: ShieldAlert },
    { label: "Pengaturan", href: "/pengaturan", icon: Settings },
  ];

  const managerMenu = [
    { label: "Dashboard Tim", href: "/dashboard", icon: LayoutDashboard },
    { label: "Data Tim", href: "/karyawan", icon: Users },
    { label: "Absensi Tim", href: "/absensi", icon: CalendarCheck },
    { label: "Persetujuan", href: "/persetujuan", icon: FileCheck2 },
    { label: "Portal Saya", href: "/portal", icon: UserCheck },
  ];

  const karyawanMenu = [
    { label: "Portal Saya", href: "/portal", icon: LayoutDashboard },
    { label: "Absensi & Clock-In", href: "/absensi", icon: CalendarCheck },
    { label: "Cuti Saya", href: "/cuti", icon: CalendarDays },
    { label: "Lembur Saya", href: "/lembur", icon: Clock },
    { label: "Slip Gaji", href: "/portal/slip", icon: FileText },
  ];

  const menuItems =
    role === "ADMIN_HR"
      ? adminMenu
      : role === "MANAGER"
      ? managerMenu
      : karyawanMenu;

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border min-h-screen flex flex-col flex-shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border gap-3">
        <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-semibold">
          <Building2 className="w-4 h-4" />
        </div>
        <div>
          <span className="font-semibold text-sm text-sidebar-foreground tracking-tight block">
            HRIS Kantor
          </span>
          <span className="text-[11px] text-muted-foreground block -mt-0.5">
            {role === "ADMIN_HR"
              ? "Administrator HR"
              : role === "MANAGER"
              ? "Portal Manager"
              : "Portal Karyawan"}
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Menu Utama
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/portal" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-sidebar-border text-[11px] text-muted-foreground">
        HRIS Indonesia v1.0.0
      </div>
    </aside>
  );
}
