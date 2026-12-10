const prisma = require("../prisma/lib/prisma.js");

const crear = (modelo, campos) => async (req, res, next) => {
  try {
    const body = req.body;
    const data = {};

    for (const [campo, destino] of Object.entries(campos)) {
      data[destino] = campo === "fecha"
        ? (body.fecha ? new Date(body.fecha) : undefined)
        : body[campo];
    }

    const nuevo = await modelo.create({ data });
    res.status(201).json(nuevo);
  } catch (err) { next(err); }
};

const actualizar = (modelo, campos) => async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const body = req.body;
    const data = {};

    for (const [campo, destino] of Object.entries(campos)) {
      if (body[campo] === undefined) continue;

      if (campo === "fecha") {
        if (body.fecha) data[destino] = new Date(body.fecha);
        continue;
      }

      data[destino] = body[campo];
    }

    const actualizado = await modelo.update({ where: { id }, data });
    res.json(actualizado);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    next(err);
  }
};

const listar = (modelo) => async (req, res, next) => {
  try {
    const page = Number(req.query.page);
    const limit = Number(req.query.limit);
    const paginar = Number.isInteger(page) && page > 0 && Number.isInteger(limit) && limit > 0;

    if (!paginar) {
      const productos = await modelo.findMany();
      return res.json(productos);
    }

    const [data, total] = await Promise.all([
      modelo.findMany({ skip: (page - 1) * limit, take: limit }),
      modelo.count(),
    ]);
    res.json({ data, total, page, limit, totalPaginas: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

const obtener = (modelo) => async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const producto = await modelo.findUnique({ where: { id } });

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(producto);
  } catch (err) { next(err); }
};

const eliminar = (modelo) => async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const producto = await modelo.delete({ where: { id } });
    res.json({ mensaje: "Producto eliminado", producto });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    next(err);
  }
};

const camposProductos = {
  codigo: "sku",
  nombre: "titulo",
  descripcion: "detalle",
  precio: "valorUnitario",
  stock: "existencias",
  categoria: "rubro",
  categoriaId: "categoriaId",
  marca: "fabricante",
  imagen: "fotoUrl",
  activo: "habilitado",
  fecha: "fechaAlta",
};

const camposTienda = {
  codigo: "ean",
  nombre: "denominacion",
  descripcion: "resena",
  precio: "precioGondola",
  stock: "unidadesDisp",
  categoria: "linea",
  marca: "firma",
  imagen: "miniaturaUrl",
  activo: "enVenta",
  fecha: "fechaIngreso",
};

const camposAlmacen = {
  codigo: "codBarras",
  nombre: "articulo",
  descripcion: "observaciones",
  precio: "importe",
  stock: "saldoAlmacen",
  categoria: "familia",
  marca: "labelMarca",
  imagen: "recursoFoto",
  activo: "vigente",
  fecha: "fechaRegistro",
};

const camposCatalogo = {
  codigo: "clave",
  nombre: "etiqueta",
  descripcion: "ficha",
  precio: "tarifa",
  stock: "cantidad",
  categoria: "seccion",
  marca: "sello",
  imagen: "portada",
  activo: "disponible",
  fecha: "fechaEmision",
};

const camposCaja = {
  codigo: "plu",
  nombre: "descripcionCorta",
  descripcion: "notas",
  precio: "monto",
  stock: "stockLibre",
  categoria: "departamento",
  marca: "casaMarca",
  imagen: "urlFoto",
  activo: "operativo",
  fecha: "diaRegistro",
};

const camposNeutal = {
  codigo: "referencia",
  nombre: "nombreComercial",
  descripcion: "aclaracion",
  precio: "precioBase",
  stock: "inventario",
  categoria: "clasificacion",
  marca: "origenMarca",
  imagen: "enlaceImagen",
  activo: "estadoActivo",
  fecha: "fechaProceso",
};

exports.crear = crear(prisma.productos, camposProductos);
exports.listar = listar(prisma.productos);
exports.obtener = obtener(prisma.productos);
exports.actualizar = actualizar(prisma.productos, camposProductos);
exports.eliminar = eliminar(prisma.productos);

exports.crearTienda = crear(prisma.tienda_productos, camposTienda);
exports.listarTienda = listar(prisma.tienda_productos);
exports.obtenerTienda = obtener(prisma.tienda_productos);
exports.actualizarTienda = actualizar(prisma.tienda_productos, camposTienda);
exports.eliminarTienda = eliminar(prisma.tienda_productos);

exports.crearAlmacen = crear(prisma.almacen_productos, camposAlmacen);
exports.listarAlmacen = listar(prisma.almacen_productos);
exports.obtenerAlmacen = obtener(prisma.almacen_productos);
exports.actualizarAlmacen = actualizar(prisma.almacen_productos, camposAlmacen);
exports.eliminarAlmacen = eliminar(prisma.almacen_productos);

exports.crearCatalogo = crear(prisma.catalogo_productos, camposCatalogo);
exports.listarCatalogo = listar(prisma.catalogo_productos);
exports.obtenerCatalogo = obtener(prisma.catalogo_productos);
exports.actualizarCatalogo = actualizar(prisma.catalogo_productos, camposCatalogo);
exports.eliminarCatalogo = eliminar(prisma.catalogo_productos);

exports.crearCaja = crear(prisma.caja_productos, camposCaja);
exports.listarCaja = listar(prisma.caja_productos);
exports.obtenerCaja = obtener(prisma.caja_productos);
exports.actualizarCaja = actualizar(prisma.caja_productos, camposCaja);
exports.eliminarCaja = eliminar(prisma.caja_productos);

exports.crearNeutal = crear(prisma.neutal_productos, camposNeutal);
exports.listarNeutal = listar(prisma.neutal_productos);
exports.obtenerNeutal = obtener(prisma.neutal_productos);
exports.actualizarNeutal = actualizar(prisma.neutal_productos, camposNeutal);
exports.eliminarNeutal = eliminar(prisma.neutal_productos);
