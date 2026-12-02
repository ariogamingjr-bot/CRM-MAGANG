import { getSession } from "./session";
import { prisma } from "./prisma";
import type { SessionPayload } from "./session";

// Tipe peran yang diizinkan
type AllowedRole = "ADMIN_HR" | "MANAGER" | "KARYAWAN";

// Error akses ditolak
export class AccessDeniedError extends Error {
  constructor(message = "Akses ditolak") {
    super(message);
    this.name = "AccessDeniedError";
  }
}

export class UnauthenticatedError extends Error {
  constructor(message = "Belum login") {
    super(message);
    this.name = "UnauthenticatedError";
  }
}

/**
 * Ambil session dari cookie dan pastikan sudah login.
 * Gunakan di server action / route handler.
 */
export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new UnauthenticatedError();
  }

  const akun = await prisma.akunUser.findUnique({
    where: { id: session.userId },
    select: {
      aktif: true,
      role: true,
      karyawanId: true,
      karyawan: { select: { id: true, namaLengkap: true } },
    },
  });

  if (!akun || !akun.aktif || !akun.karyawan) {
    throw new UnauthenticatedError("Sesi tidak lagi aktif");
  }

  return {
    ...session,
    role: akun.role as SessionPayload["role"],
    karyawanId: akun.karyawanId,
    namaLengkap: akun.karyawan.namaLengkap,
  };
}

/**
 * Pastikan session memiliki salah satu peran yang diizinkan.
 */
export async function requireRole(...roles: AllowedRole[]): Promise<SessionPayload> {
  const session = await requireAuth();
  if (!roles.includes(session.role as AllowedRole)) {
    throw new AccessDeniedError(
      `Akses ditolak. Peran dibutuhkan: ${roles.join(" atau ")}`
    );
  }
  return session;
}

/**
 * Pastikan user adalah Admin HR.
 */
export async function requireAdminHR(): Promise<SessionPayload> {
  return requireRole("ADMIN_HR");
}

/**
 * Pastikan user adalah Admin HR atau Manager.
 */
export async function requireManagerOrAdmin(): Promise<SessionPayload> {
  return requireRole("ADMIN_HR", "MANAGER");
}

/**
 * Verifikasi bahwa karyawan yang diakses adalah diri sendiri
 * ATAU pengguna adalah Admin HR.
 * Mencegah IDOR (Insecure Direct Object Reference).
 */
export async function requireSelfOrAdmin(targetKaryawanId: string): Promise<SessionPayload> {
  const session = await requireAuth();
  
  if (session.role === "ADMIN_HR") return session;
  
  if (session.karyawanId !== targetKaryawanId) {
    throw new AccessDeniedError("Anda tidak berhak mengakses data karyawan lain");
  }
  
  return session;
}

/**
 * Manager hanya bisa mengakses data bawahannya langsung.
 * Admin HR bisa mengakses semua.
 */
export async function requireSelfOrAdminOrDirectManager(
  targetKaryawanId: string
): Promise<SessionPayload> {
  const session = await requireAuth();
  
  if (session.role === "ADMIN_HR") return session;
  if (session.karyawanId === targetKaryawanId) return session;
  
  if (session.role === "MANAGER") {
    // Cek apakah target adalah bawahan langsung
    const bawahan = await prisma.karyawan.findFirst({
      where: {
        id: targetKaryawanId,
        atasanId: session.karyawanId,
      },
    });
    if (bawahan) return session;
  }
  
  throw new AccessDeniedError("Anda tidak berhak mengakses data ini");
}

/**
 * Pastikan Manager tidak melihat data gaji.
 */
export async function requireCanSeeSalary(): Promise<SessionPayload> {
  const session = await requireAuth();
  if (session.role === "MANAGER") {
    throw new AccessDeniedError("Manager tidak berhak melihat data gaji");
  }
  return session;
}

/**
 * Cek apakah session yang diberikan bisa menyetujui cuti karyawan target.
 * Tidak boleh menyetujui milik sendiri.
 */
export async function requireCutiApprover(
  pengajuanKaryawanId: string
): Promise<SessionPayload> {
  const session = await requireManagerOrAdmin();
  
  if (session.karyawanId === pengajuanKaryawanId) {
    throw new AccessDeniedError("Tidak bisa menyetujui pengajuan cuti sendiri");
  }
  
  return session;
}
