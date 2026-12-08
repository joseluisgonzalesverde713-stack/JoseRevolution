const { z } = require("zod");

const registerSchema = z.object({
  nombre: z.string().trim().min(2, "Mínimo 2 caracteres").optional(),
  email: z.string().trim().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  rol: z.enum(["USER", "ADMIN"]).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email("Email inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

module.exports = { registerSchema, loginSchema };
