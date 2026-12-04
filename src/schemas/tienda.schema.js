const { crearProductoSchema } = require("./base.schema");

const tiendaSchema = crearProductoSchema();

module.exports = { tiendaSchema };
