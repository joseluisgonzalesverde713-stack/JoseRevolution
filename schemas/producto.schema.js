   const { z } = require("zod");
 //por que nunca confies en lo que llega al req.body
 //zod es el portero que revisa antes  que llegue a la puerta de prima
const productoSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres"),
  precio: z.number().positive("Debe ser mayor a 0"),
  stock: z.number().int().min(0).default(0),
  fecha: z.coerce.date(),
});
 
module.exports = { productoSchema };
