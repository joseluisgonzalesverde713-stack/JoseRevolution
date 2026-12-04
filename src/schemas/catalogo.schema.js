const { crearProductoSchema } = require("./base.schema");

const catalogoSchema = crearProductoSchema();

module.exports = { catalogoSchema };
