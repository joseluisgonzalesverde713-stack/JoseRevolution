require("dotenv/config");
const bcrypt = require("bcryptjs");
const prisma = require("./prisma/lib/prisma");

async function main() {
  const password = await bcrypt.hash("admin123", 10);
  const passwordUsuario = await bcrypt.hash("user123", 10);

  await prisma.usuario.upsert({
    where: { email: "admin@demo.com" },
    update: { rol: "ADMIN" },
    create: {
      nombre: "Administrador",
      email: "admin@demo.com",
      password,
      rol: "ADMIN",
    },
  });

  await prisma.usuario.upsert({
    where: { email: "usuario@demo.com" },
    update: { rol: "USER" },
    create: {
      nombre: "Usuario Normal",
      email: "usuario@demo.com",
      password: passwordUsuario,
      rol: "USER",
    },
  });

  const categoria = await prisma.categoria.upsert({
    where: { nombre: "Tecnología" },
    update: {},
    create: { nombre: "Tecnología", descripcion: "Productos tecnológicos" },
  });

  const productos = [
    { sku: "PROD-001", titulo: "Laptop", valorUnitario: 2500.5, existencias: 10, rubro: "Tecnología", fabricante: "Lenovo" },
    { sku: "PROD-002", titulo: "Mouse", valorUnitario: 49.9, existencias: 50, rubro: "Tecnología", fabricante: "Logitech" },
    { sku: "PROD-003", titulo: "Teclado", valorUnitario: 129.0, existencias: 30, rubro: "Tecnología", fabricante: "Redragon" },
  ];

  for (const producto of productos) {
    await prisma.productos.upsert({
      where: { sku: producto.sku },
      update: { categoriaId: categoria.id },
      create: { ...producto, categoriaId: categoria.id },
    });
  }

  console.log("Seed completado: usuarios admin@demo.com (admin123) y usuario@demo.com (user123), categoría y productos de ejemplo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
