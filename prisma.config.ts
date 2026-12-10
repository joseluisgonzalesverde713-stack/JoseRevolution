// Configuración de Prisma (Prisma 7). Debe llamarse prisma.config.ts en la raíz.
import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "prisma/config";

const raiz = path.dirname(fileURLToPath(import.meta.url));

function resolverUrl() {
  const raw = process.env.DATABASE_URL || "file:./dev.db";
  if (!raw.startsWith("file:")) return raw;

  const ruta = raw.slice("file:".length);
  if (path.isAbsolute(ruta)) return raw;

  // Las rutas relativas de SQLite viven en la carpeta prisma/
  return "file:" + path.resolve(raiz, "prisma", ruta);
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node seed.js",
  },
  datasource: {
    url: resolverUrl(),
  },
});
