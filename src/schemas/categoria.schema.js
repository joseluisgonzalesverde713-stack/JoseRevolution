const { z } = require("zod");

const categoriaSchema = z.object({
  nombre: z.string({ error: "El nombre es obligatorio" }).trim().min(2, "El nombre debe tener mínimo 2 caracteres").max(100, "Máximo 100 caracteres"),
  descripcion: z.string({ error: "La descripción debe ser texto" }).trim().max(255, "Máximo 255 caracteres").optional(),
});

const actualizarCategoriaSchema = z.object({
  nombre: z.string({ error: "El nombre debe ser texto" }).trim().min(2, "El nombre debe tener mínimo 2 caracteres").max(100, "Máximo 100 caracteres").optional(),
  descripcion: z.string({ error: "La descripción debe ser texto" }).trim().max(255, "Máximo 255 caracteres").optional(),
});

module.exports = { categoriaSchema, actualizarCategoriaSchema };
