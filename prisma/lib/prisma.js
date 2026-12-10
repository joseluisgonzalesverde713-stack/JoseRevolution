const path = require("path");
const { PrismaClient } = require("../../generated/prisma");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");

function resolverUrl() {
  const raw = process.env.DATABASE_URL || "file:./dev.db";
  if (!raw.startsWith("file:")) return raw;

  const ruta = raw.slice("file:".length);
  if (path.isAbsolute(ruta)) return raw;

  // Las rutas relativas se resuelven desde la carpeta prisma/
  return "file:" + path.resolve(__dirname, "..", ruta);
}

const adapter = new PrismaBetterSqlite3({ url: resolverUrl() });

const prisma = new PrismaClient({ adapter });
module.exports = prisma;
