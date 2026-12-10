const { z } = require("zod");

const productoSchemaBase = {
  codigo: z.string({ error: "El código es obligatorio" }).trim().min(1, "El código es obligatorio"),
  nombre: z.string({ error: "El nombre es obligatorio" }).trim().min(3, "El nombre debe tener mínimo 3 caracteres"),
  descripcion: z.string({ error: "La descripción debe ser texto" }).trim().optional(),
  precio: z.number({ error: "El precio debe ser un número" }).nonnegative("El precio no puede ser negativo"),
  stock: z.number({ error: "El stock debe ser un número" }).int("El stock debe ser un entero").min(0, "El stock no puede ser negativo").default(0),
  categoria: z.string({ error: "La categoría es obligatoria" }).trim().min(1, "La categoría es obligatoria"),
  categoriaId: z.number({ error: "El categoriaId debe ser un número" }).int("El categoriaId debe ser un entero").positive("El categoriaId debe ser positivo").optional(),
  marca: z.string({ error: "La marca debe ser texto" }).trim().optional(),
  imagen: z.string({ error: "La imagen debe ser texto" }).url("La imagen debe ser una URL válida").optional(),
  activo: z.boolean({ error: "El campo activo debe ser booleano" }).default(true),
  fecha: z.coerce.date({ error: "La fecha no es válida" }).optional(),
};

const crearProductoSchema = () => z.object(productoSchemaBase);

const actualizarProductoSchema = z.object({
  codigo: z.string({ error: "El código debe ser texto" }).trim().min(1, "El código no puede estar vacío").optional(),
  nombre: z.string({ error: "El nombre debe ser texto" }).trim().min(3, "El nombre debe tener mínimo 3 caracteres").optional(),
  descripcion: z.string({ error: "La descripción debe ser texto" }).trim().optional(),
  precio: z.number({ error: "El precio debe ser un número" }).nonnegative("El precio no puede ser negativo").optional(),
  stock: z.number({ error: "El stock debe ser un número" }).int("El stock debe ser un entero").min(0, "El stock no puede ser negativo").optional(),
  categoria: z.string({ error: "La categoría debe ser texto" }).trim().min(1, "La categoría no puede estar vacía").optional(),
  categoriaId: z.number({ error: "El categoriaId debe ser un número" }).int("El categoriaId debe ser un entero").positive("El categoriaId debe ser positivo").optional(),
  marca: z.string({ error: "La marca debe ser texto" }).trim().optional(),
  imagen: z.string({ error: "La imagen debe ser texto" }).url("La imagen debe ser una URL válida").optional(),
  activo: z.boolean({ error: "El campo activo debe ser booleano" }).optional(),
  fecha: z.coerce.date({ error: "La fecha no es válida" }).optional(),
});

module.exports = { productoSchemaBase, crearProductoSchema, actualizarProductoSchema };
