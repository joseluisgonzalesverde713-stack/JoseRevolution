const { productoSchema } = require("./producto.schema");
const { tiendaSchema } = require("./tienda.schema");
const { almacenSchema } = require("./almacen.schema");
const { catalogoSchema } = require("./catalogo.schema");
const { cajaSchema } = require("./caja.schema");
const { neutalSchema } = require("./neutal.schema");
const { registerSchema, loginSchema } = require("./auth.schema");

module.exports = {
  registerSchema,
  loginSchema,
  productoSchema,
  tiendaSchema,
  almacenSchema,
  catalogoSchema,
  cajaSchema,
  neutalSchema,
};
