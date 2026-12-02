import { prisma } from "./prisma";
import type { TipeAuditLog } from "@prisma/client";

interface AuditLogOptions {
  karyawanId?: string;
  tipeLog: TipeAuditLog;
  targetId?: string;
  targetTipe?: string;
  aksi: string;
  nilaiLama?: Record<string, unknown>;
  nilaiBaru?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Helper untuk mencatat audit log.
 * Data sensitif (gaji, NIK) harus di-masking sebelum dikirim ke sini.
 */
export async function logAudit(options: AuditLogOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        karyawanId: options.karyawanId,
        tipeLog: options.tipeLog,
        targetId: options.targetId,
        targetTipe: options.targetTipe,
        aksi: options.aksi,
        nilaiLama: options.nilaiLama ? JSON.stringify(maskSensitiveData(options.nilaiLama)) : undefined,
        nilaiBaru: options.nilaiBaru ? JSON.stringify(maskSensitiveData(options.nilaiBaru)) : undefined,
        ipAddress: options.ipAddress,
        userAgent: options.userAgent,
      },
    });
  } catch (err) {
    // Jangan gagalkan operasi utama hanya karena audit log gagal
    console.error("[AuditLog] Gagal mencatat log:", err);
  }
}

// Field yang perlu di-mask di audit log
const SENSITIVE_FIELDS = [
  "nikKtp",
  "npwp",
  "nomorRekening",
  "gajiPokok",
  "tunjanganJabatan",
  "tunjanganTransportasi",
  "passwordHash",
  "takHomePay",
  "pphTerutang",
];

function maskSensitiveData(data: Record<string, unknown>): Record<string, unknown> {
  const masked: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_FIELDS.includes(key)) {
      if (typeof value === "string" && value.length > 4) {
        masked[key] = `****${value.slice(-4)}`;
      } else if (typeof value === "number") {
        masked[key] = "[TERSEMBUNYI]";
      } else {
        masked[key] = "[TERSEMBUNYI]";
      }
    } else {
      masked[key] = value;
    }
  }
  return masked;
}

export const catatAuditLog = logAudit;
