const { productoSchema } = require("./producto.schema");
const { tiendaSchema } = require("./tienda.schema");
const { almacenSchema } = require("./almacen.schema");
const { catalogoSchema } = require("./catalogo.schema");
const { cajaSchema } = require("./caja.schema");
const { neutalSchema } = require("./neutal.schema");
const { actualizarProductoSchema } = require("./base.schema");
const { registerSchema, loginSchema } = require("./auth.schema");
const { categoriaSchema, actualizarCategoriaSchema } = require("./categoria.schema");

module.exports = {
  registerSchema,
  loginSchema,
  productoSchema,
  tiendaSchema,
  almacenSchema,
  catalogoSchema,
  cajaSchema,
  neutalSchema,
  actualizarProductoSchema,
  categoriaSchema,
  actualizarCategoriaSchema,
};
