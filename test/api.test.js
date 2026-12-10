const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const Database = require("better-sqlite3");

const dbPath = path.join(os.tmpdir(), `joserevolution-test-${Date.now()}.db`);
const migrationsDir = path.join(__dirname, "..", "prisma", "migrations");

process.env.DATABASE_URL = `file:${dbPath}`;
process.env.JWT_SECRET = "test-secret";

const db = new Database(dbPath);
const migraciones = fs
  .readdirSync(migrationsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
for (const dir of migraciones) {
  const archivo = path.join(migrationsDir, dir, "migration.sql");
  if (fs.existsSync(archivo)) db.exec(fs.readFileSync(archivo, "utf8"));
}
db.close();

const app = require("../app.js");
const prisma = require("../prisma/lib/prisma.js");

let server;
let base;
let token;
const email = `test_${Date.now()}@demo.com`;

async function req(method, ruta, body, usarToken) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (usarToken) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(base + ruta, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, data };
}

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;

  const reg = await req("POST", "/api/auth/register", { email, password: "secreto123", rol: "ADMIN" });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.rol, "USER", "el registro no debe permitir elegir rol");

  const login = await req("POST", "/api/auth/login", { email, password: "secreto123" });
  assert.equal(login.status, 200);
  token = login.data.token;
});

after(async () => {
  await prisma.$disconnect();
  await new Promise((resolve) => server.close(resolve));
  for (const sufijo of ["", "-wal", "-shm"]) {
    try {
      fs.rmSync(dbPath + sufijo, { force: true });
    } catch {
      // ignore
    }
  }
});

test("GET /api/saludo responde 200", async () => {
  const r = await req("GET", "/api/saludo");
  assert.equal(r.status, 200);
  assert.equal(r.data.mensaje, "Hola desde mi API");
});

test("ruta inexistente devuelve 404 JSON", async () => {
  const r = await req("GET", "/api/no-existe");
  assert.equal(r.status, 404);
  assert.equal(r.data.error, "Ruta no encontrada");
});

test("JSON malformado devuelve 400 (no 500)", async () => {
  const r = await req("POST", "/api/auth/login", "{ esto no es json");
  assert.equal(r.status, 400);
  assert.equal(r.data.error, "JSON inválido");
});

test("crear producto sin token devuelve 401", async () => {
  const r = await req("POST", "/api/productos", { codigo: "X1", nombre: "Sin token", precio: 5, categoria: "T" });
  assert.equal(r.status, 401);
});

test("crear producto con datos inválidos devuelve 400", async () => {
  const r = await req("POST", "/api/productos", { codigo: "X2" }, true);
  assert.equal(r.status, 400);
  assert.equal(r.data.error, "Datos inválidos");
});

test("CRUD de producto con token", async () => {
  const creado = await req("POST", "/api/productos", {
    codigo: "T-1",
    nombre: "Producto Test",
    precio: 99.9,
    stock: 3,
    categoria: "Test",
    fecha: "2026-12-01",
  }, true);
  assert.equal(creado.status, 201);
  assert.equal(creado.data.sku, "T-1");
  const id = creado.data.id;

  const actualizado = await req("PUT", `/api/productos/${id}`, { precio: 150.5 }, true);
  assert.equal(actualizado.status, 200);
  assert.equal(actualizado.data.valorUnitario, 150.5);

  const invalido = await req("PUT", `/api/productos/${id}`, { precio: -5 }, true);
  assert.equal(invalido.status, 400);

  const obtenido = await req("GET", `/api/productos/${id}`);
  assert.equal(obtenido.status, 200);
  assert.equal(obtenido.data.sku, "T-1");

  const eliminado = await req("DELETE", `/api/productos/${id}`, undefined, true);
  assert.equal(eliminado.status, 200);

  const yaNo = await req("GET", `/api/productos/${id}`);
  assert.equal(yaNo.status, 404);
});

test("paginación devuelve metadatos", async () => {
  const r = await req("GET", "/api/productos?page=1&limit=2");
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.data.data));
  assert.equal(typeof r.data.total, "number");
});

test("CRUD de categoría e include de productos relacionados", async () => {
  const creada = await req("POST", "/api/categorias", { nombre: "Accesorios" }, true);
  assert.equal(creada.status, 201);
  const categoriaId = creada.data.id;

  const duplicada = await req("POST", "/api/categorias", { nombre: "Accesorios" }, true);
  assert.equal(duplicada.status, 409);

  const producto = await req("POST", "/api/productos", {
    codigo: "CAT-1",
    nombre: "Funda",
    precio: 10,
    categoria: "Accesorios",
    categoriaId,
  }, true);
  assert.equal(producto.status, 201);
  assert.equal(producto.data.categoriaId, categoriaId);

  const detalle = await req("GET", `/api/categorias/${categoriaId}`);
  assert.equal(detalle.status, 200);
  assert.ok(Array.isArray(detalle.data.productos));
  assert.ok(detalle.data.productos.some((p) => p.sku === "CAT-1"));

  const lista = await req("GET", "/api/categorias");
  assert.equal(lista.status, 200);
  assert.ok(Array.isArray(lista.data));

  const actualizada = await req("PUT", `/api/categorias/${categoriaId}`, { descripcion: "Accesorios varios" }, true);
  assert.equal(actualizada.status, 200);
  assert.equal(actualizada.data.descripcion, "Accesorios varios");

  const productos = await req("GET", `/api/categorias/${categoriaId}/productos`);
  assert.equal(productos.status, 200);
  assert.ok(productos.data.some((p) => p.sku === "CAT-1"));

  const eliminada = await req("DELETE", `/api/categorias/${categoriaId}`, undefined, true);
  assert.equal(eliminada.status, 200);
});

test("GET productos de una categoría inexistente devuelve 400", async () => {
  const r = await req("GET", "/api/categorias/999999/productos");
  assert.equal(r.status, 400);
  assert.equal(r.data.error, "La categoría indicada no existe");
});

test("crear producto con categoriaId inexistente devuelve 400", async () => {
  const r = await req("POST", "/api/productos", {
    codigo: "BAD-CAT",
    nombre: "Sin categoria",
    precio: 10,
    categoria: "X",
    categoriaId: 999999,
  }, true);
  assert.equal(r.status, 400);
});
