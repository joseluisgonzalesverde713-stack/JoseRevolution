const prisma = require("../prisma/lib/prisma.js");

const parseId = (req) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// POST /api/categorias
exports.crear = async (req, res, next) => {
  try {
    const { nombre, descripcion } = req.body;
    const nueva = await prisma.categoria.create({ data: { nombre, descripcion } });
    res.status(201).json(nueva);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "La categoría ya existe" });
    }
    next(err);
  }
};

// GET /api/categorias  (incluye los productos relacionados)
exports.listar = async (req, res, next) => {
  try {
    const categorias = await prisma.categoria.findMany({
      include: { productos: true },
    });
    res.json(categorias);
  } catch (err) {
    next(err);
  }
};

// GET /api/categorias/:id  (include de productos relacionados)
exports.obtener = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const categoria = await prisma.categoria.findUnique({
      where: { id },
      include: { productos: true },
    });

    if (!categoria) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }

    res.json(categoria);
  } catch (err) {
    next(err);
  }
};

// PUT /api/categorias/:id
exports.actualizar = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const actualizada = await prisma.categoria.update({
      where: { id },
      data: req.body,
    });
    res.json(actualizada);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }
    if (err.code === "P2002") {
      return res.status(409).json({ error: "La categoría ya existe" });
    }
    next(err);
  }
};

// DELETE /api/categorias/:id
exports.eliminar = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const categoria = await prisma.categoria.delete({ where: { id } });
    res.json({ mensaje: "Categoría eliminada", categoria });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }
    next(err);
  }
};

// GET /api/categorias/:id/productos
// Si el id relacionado no existe debe responder 400.
exports.productosPorCategoria = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const existe = await prisma.categoria.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existe) {
      return res.status(400).json({ error: "La categoría indicada no existe" });
    }

    const productos = await prisma.productos.findMany({
      where: { categoriaId: id },
    });

    res.json(productos);
  } catch (err) {
    next(err);
  }
};
