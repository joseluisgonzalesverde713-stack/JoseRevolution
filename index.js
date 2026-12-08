require("dotenv/config");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const {
  productoSchema,
  tiendaSchema,
  almacenSchema,
  catalogoSchema,
  cajaSchema,
  neutalSchema,
  registerSchema,
  loginSchema,
} = require("./src/schemas");
const validar = require("./src/utils/validar");
const openapi = require("./Docs/openapi.js");
const app = express();
const PORT = process.env.PORT || 3000;
const productoController = require("./controllers/Producto.controllers.js");
const authController = require("./controllers/auth.controllers.js");
const loginController = require("./controllers/login.controllers.js");
const auth = require("./middlewares/auth.js");
app.use(express.json());
app.use("/api-Docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.get("/", (req, res) => res.redirect("/api-Docs"));

app.get("/api/saludo", (req, res) => {

res.json({ mensaje: "Hola desde mi API" });
});

app.get("/api/yo", (req, res) => {
res.json({ nombre: "Jose Gonzales", carrera: "Ingeniería de Software" });
});
app.get("/api/edad/:anio", (req, res) => {


const anioActual = new Date().getFullYear();
const anio = parseInt(req.params.anio);

if (!Number.isInteger(anio) || anio < 1900 || anio > anioActual) {
  return res.status(400).json({ error: "Año invalido" });

}

res.json({ anioNacimiento: anio, edad: anioActual - anio });
});
// Autenticación
app.post("/api/auth/register", validar(registerSchema), authController.registrar);
app.post("/api/auth/login", validar(loginSchema), loginController.login);
app.get("/api/auth/perfil", auth, authController.perfil);

//Nivel 3
app.post("/api/productos", auth, validar(productoSchema), productoController.crear);
app.post("/api/tienda-productos", validar(tiendaSchema), productoController.crearTienda);
app.post("/api/almacen-productos", validar(almacenSchema), productoController.crearAlmacen);
app.post("/api/catalogo-productos", validar(catalogoSchema), productoController.crearCatalogo);
app.post("/api/caja-productos", validar(cajaSchema), productoController.crearCaja);
app.post("/api/neutal-productos", validar(neutalSchema), productoController.crearNeutal);
app.put("/api/productos/:id", productoController.actualizar);
app.put("/api/tienda-productos/:id", productoController.actualizarTienda);
app.put("/api/almacen-productos/:id", productoController.actualizarAlmacen);
app.put("/api/catalogo-productos/:id", productoController.actualizarCatalogo);
app.put("/api/caja-productos/:id", productoController.actualizarCaja);
app.put("/api/neutal-productos/:id", productoController.actualizarNeutal);
app.get("/api/productos", productoController.listar);
app.get("/api/productos/:id", productoController.obtener);
app.delete("/api/productos/:id", productoController.eliminar);
app.get("/api/tienda-productos", productoController.listarTienda);
app.get("/api/tienda-productos/:id", productoController.obtenerTienda);
app.delete("/api/tienda-productos/:id", productoController.eliminarTienda);
app.get("/api/almacen-productos", productoController.listarAlmacen);
app.get("/api/almacen-productos/:id", productoController.obtenerAlmacen);
app.delete("/api/almacen-productos/:id", productoController.eliminarAlmacen);
app.get("/api/catalogo-productos", productoController.listarCatalogo);
app.get("/api/catalogo-productos/:id", productoController.obtenerCatalogo);
app.delete("/api/catalogo-productos/:id", productoController.eliminarCatalogo);
app.get("/api/caja-productos", productoController.listarCaja);
app.get("/api/caja-productos/:id", productoController.obtenerCaja);
app.delete("/api/caja-productos/:id", productoController.eliminarCaja);
app.get("/api/neutal-productos", productoController.listarNeutal);
app.get("/api/neutal-productos/:id", productoController.obtenerNeutal);
app.delete("/api/neutal-productos/:id", productoController.eliminarNeutal);
app.listen(PORT, () => console.log("API lista"));
