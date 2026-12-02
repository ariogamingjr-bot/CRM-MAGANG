import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/session";

// Route yang tidak perlu autentikasi
const PUBLIC_ROUTES = ["/login", "/api/auth/login", "/todos"];

// Route yang hanya bisa diakses Admin HR
const ADMIN_ONLY_ROUTES = [
  "/karyawan/baru",
  "/payroll",
  "/laporan",
  "/pengaturan",
  "/audit-log",
];

// Route yang bisa diakses Manager dan Admin
const MANAGER_ROUTES = [
  "/persetujuan",
  "/tim",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Biarkan public routes lewat
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }
  
  // Skip middleware untuk assets dan API internal Next.js
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }
  
  // Verifikasi session
  const session = await getSessionFromRequest(request);
  
  if (!session) {
    // Redirect ke halaman login dengan menyimpan URL tujuan
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  const role = session.role;
  
  // Cek akses route admin-only
  const isAdminRoute = ADMIN_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  if (isAdminRoute && role !== "ADMIN_HR") {
    return new NextResponse(
      JSON.stringify({ error: "Akses ditolak", code: "FORBIDDEN" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  
  // Karyawan biasa tidak bisa mengakses halaman manager
  const isManagerRoute = MANAGER_ROUTES.some((r) => pathname.startsWith(r));
  if (isManagerRoute && role === "KARYAWAN") {
    return new NextResponse(
      JSON.stringify({ error: "Akses ditolak", code: "FORBIDDEN" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  
  // Tambahkan informasi user ke header (untuk server components)
  const response = NextResponse.next();
  response.headers.set("x-user-id", session.userId);
  response.headers.set("x-karyawan-id", session.karyawanId);
  response.headers.set("x-user-role", session.role);
  
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
