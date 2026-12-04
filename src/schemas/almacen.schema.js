const { crearProductoSchema } = require("./base.schema");

const almacenSchema = crearProductoSchema();

module.exports = { almacenSchema };
