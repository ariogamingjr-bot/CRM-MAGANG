import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, getSessionCookieOptions } from "@/lib/session";
import { catatAuditLog } from "@/lib/audit-log";

const loginSchema = z.object({
  email: z.string().min(1, "Username atau email wajib diisi").toLowerCase().trim(),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

// Maksimal percobaan login sebelum akun dikunci
const MAX_ATTEMPTS = Number(process.env.LOGIN_MAX_ATTEMPTS ?? 5);

// Lama waktu penguncian akun karena percobaan gagal (dalam menit)
const LOCKOUT_MINUTES = Number(process.env.LOGIN_LOCKOUT_MINUTES ?? 5);

export async function POST(req: Request) {
  try {
    const contentLength = req.headers.get("content-length");
    if (contentLength && Number(contentLength) > 16_384) {
      return NextResponse.json({ error: "Payload terlalu besar" }, { status: 413 });
    }

    const body = await req.json();
    const parseResult = loginSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.errors[0]?.message ?? "Input tidak valid" },
        { status: 400 }
      );
    }

    const { email: identifier, password } = parseResult.data;

    // 1. Cari akun langsung di database. Demo/fallback login dinonaktifkan.
    let akun: any = null;
    try {
      akun = await prisma.akunUser.findUnique({
        where: { email: identifier },
        include: { karyawan: true },
      });
    } catch (dbErr) {
      console.error("Database connection error:", dbErr);
      return NextResponse.json(
        { error: "Layanan autentikasi tidak tersedia saat ini" },
        { status: 503 }
      );
    }

    // Lindungi dari generic error
    if (!akun || !akun.karyawan) {
      return NextResponse.json(
        { error: "Username atau kata sandi tidak valid" },
        { status: 401 }
      );
    }

    // Cek apakah akun non-aktif
    if (!akun.aktif) {
      return NextResponse.json(
        { error: "Akun ini telah dinonaktifkan. Hubungi HR." },
        { status: 403 }
      );
    }

    // Cek rate limiting / lockout
    const now = new Date();
    if (akun.dikunciSampai && akun.dikunciSampai > now) {
      const sisaMenit = Math.ceil(
        (akun.dikunciSampai.getTime() - now.getTime()) / (1000 * 60)
      );
      return NextResponse.json(
        {
          error: `Akun dikunci sementara karena terlalu banyak percobaan gagal. Silakan coba lagi dalam ${sisaMenit} menit.`,
        },
        { status: 429 }
      );
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, akun.passwordHash);

    if (!isPasswordValid) {
      const percobaanBaru = akun.jumlahPercobaanLogin + 1;
      let updateData: { jumlahPercobaanLogin: number; dikunciSampai?: Date } = {
        jumlahPercobaanLogin: percobaanBaru,
      };

      if (percobaanBaru >= MAX_ATTEMPTS) {
        updateData.dikunciSampai = new Date(
          now.getTime() + LOCKOUT_MINUTES * 60 * 1000
        );

        try {
          await catatAuditLog({
            karyawanId: akun.karyawanId,
            tipeLog: "LOGIN_GAGAL",
            targetId: akun.id,
            targetTipe: "AkunUser",
            aksi: `Akun dikunci karena ${MAX_ATTEMPTS}x percobaan gagal berturut-turut`,
          });
        } catch {}
      } else {
        try {
          await catatAuditLog({
            karyawanId: akun.karyawanId,
            tipeLog: "LOGIN_GAGAL",
            targetId: akun.id,
            targetTipe: "AkunUser",
            aksi: `Percobaan login gagal ke-${percobaanBaru}`,
          });
        } catch {}
      }

      try {
        await prisma.akunUser.update({
          where: { id: akun.id },
          data: updateData,
        });
      } catch {}

      return NextResponse.json(
        { error: "Username atau kata sandi tidak valid" },
        { status: 401 }
      );
    }

    // Login berhasil: reset counter
    if (akun.jumlahPercobaanLogin > 0 || akun.dikunciSampai) {
      try {
        await prisma.akunUser.update({
          where: { id: akun.id },
          data: {
            jumlahPercobaanLogin: 0,
            dikunciSampai: null,
          },
        });
      } catch {}
    }

    // Buat session JWT
    const token = await createSession({
      userId: akun.id,
      karyawanId: akun.karyawan.id,
      email: akun.email,
      role: akun.role as "ADMIN_HR" | "MANAGER" | "KARYAWAN",
      namaLengkap: akun.karyawan.namaLengkap,
    });

    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = getSessionCookieOptions(isProduction);

    const response = NextResponse.json({
      success: true,
      role: akun.role,
      harusGantiPassword: akun.harusGantiPassword,
      karyawan: {
        id: akun.karyawan.id,
        nama: akun.karyawan.namaLengkap,
        nik: akun.karyawan.nikKaryawan,
      },
    });

    response.cookies.set(cookieOptions.name, token, cookieOptions);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat memproses login" },
      { status: 500 }
    );
  }
}
