import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "path";
import fs from "fs";

const dataDir = path.resolve(process.cwd(), "pgdata");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log("Memulai database PostgreSQL lokal (PGlite) di:", dataDir);
const db = new PGlite(dataDir);
await db.waitReady;

const port = process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432;
const host = "127.0.0.1";

const server = new PGLiteSocketServer({
  db,
  port,
  host,
  debug: true,
  maxConnections: 20,
});

await server.start();
console.log(`[PGlite] PostgreSQL wire-protocol server aktif di ${host}:${port}`);
console.log(`[PGlite] Siap menerima koneksi Prisma di postgresql://postgres:password@${host}:${port}/hris_db?sslmode=disable`);

// Tangani termination signal
process.on("SIGINT", async () => {
  console.log("Menghentikan PGlite server...");
  process.exit(0);
});
