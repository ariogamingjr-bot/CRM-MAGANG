import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  const karyawan = await prisma.karyawan.findUnique({
    where: { id: session.karyawanId },
    select: {
      id: true,
      nikKaryawan: true,
      namaLengkap: true,
      email: true,
      statusKaryawan: true,
      departemen: { select: { nama: true } },
      jabatan: { select: { nama: true } },
      fotoProfilPath: true,
    },
  });

  return NextResponse.json({
    user: session,
    karyawan,
  });
}
