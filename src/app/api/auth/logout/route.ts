import { NextResponse } from "next/server";
import { getSessionCookieOptions } from "@/lib/session";

export async function POST() {
  const isProduction = process.env.NODE_ENV === "production";
  const cookieOptions = getSessionCookieOptions(isProduction);

  const response = NextResponse.json({ success: true, message: "Berhasil keluar" });
  response.cookies.delete(cookieOptions.name);

  return response;
}
