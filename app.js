require("dotenv/config");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit").rateLimit;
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
  actualizarProductoSchema,
  categoriaSchema,
  actualizarCategoriaSchema,
} = require("./src/schemas");
const validar = require("./src/utils/validar");
const openapi = require("./Docs/openapi.js");
const productoController = require("./controllers/Producto.controllers.js");
const categoriaController = require("./controllers/categoria.controllers.js");
const authController = require("./controllers/auth.controllers.js");
const loginController = require("./controllers/login.controllers.js");
const auth = require("./middlewares/auth.js");
const permitir = require("./middlewares/permitir.js");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors());
app.use(express.json());

const limitadorLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Intenta de nuevo más tarde." },
});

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
app.post("/api/auth/login", limitadorLogin, validar(loginSchema), loginController.login);
app.get("/api/auth/perfil", auth, authController.perfil);

// Productos y variantes (escrituras protegidas con JWT)
app.post("/api/productos", auth, validar(productoSchema), productoController.crear);
app.put("/api/productos/:id", auth, permitir("ADMIN"), validar(actualizarProductoSchema), productoController.actualizar);
app.patch("/api/productos/:id", auth, permitir("ADMIN"), validar(actualizarProductoSchema), productoController.actualizar);
app.delete("/api/productos/:id", auth, permitir("ADMIN"), productoController.eliminar);
app.get("/api/productos", productoController.listar);
app.get("/api/productos/:id", productoController.obtener);

// Categorías (relación 1:N con productos)
app.post("/api/categorias", auth, validar(categoriaSchema), categoriaController.crear);
app.get("/api/categorias", categoriaController.listar);
app.get("/api/categorias/:id", categoriaController.obtener);
app.get("/api/categorias/:id/productos", categoriaController.productosPorCategoria);
app.put("/api/categorias/:id", auth, validar(actualizarCategoriaSchema), categoriaController.actualizar);
app.delete("/api/categorias/:id", auth, categoriaController.eliminar);

app.post("/api/tienda-productos", auth, validar(tiendaSchema), productoController.crearTienda);
app.put("/api/tienda-productos/:id", auth, validar(actualizarProductoSchema), productoController.actualizarTienda);
app.delete("/api/tienda-productos/:id", auth, productoController.eliminarTienda);
app.get("/api/tienda-productos", productoController.listarTienda);
app.get("/api/tienda-productos/:id", productoController.obtenerTienda);

app.post("/api/almacen-productos", auth, validar(almacenSchema), productoController.crearAlmacen);
app.put("/api/almacen-productos/:id", auth, validar(actualizarProductoSchema), productoController.actualizarAlmacen);
app.delete("/api/almacen-productos/:id", auth, productoController.eliminarAlmacen);
app.get("/api/almacen-productos", productoController.listarAlmacen);
app.get("/api/almacen-productos/:id", productoController.obtenerAlmacen);

app.post("/api/catalogo-productos", auth, validar(catalogoSchema), productoController.crearCatalogo);
app.put("/api/catalogo-productos/:id", auth, validar(actualizarProductoSchema), productoController.actualizarCatalogo);
app.delete("/api/catalogo-productos/:id", auth, productoController.eliminarCatalogo);
app.get("/api/catalogo-productos", productoController.listarCatalogo);
app.get("/api/catalogo-productos/:id", productoController.obtenerCatalogo);

app.post("/api/caja-productos", auth, validar(cajaSchema), productoController.crearCaja);
app.put("/api/caja-productos/:id", auth, validar(actualizarProductoSchema), productoController.actualizarCaja);
app.delete("/api/caja-productos/:id", auth, productoController.eliminarCaja);
app.get("/api/caja-productos", productoController.listarCaja);
app.get("/api/caja-productos/:id", productoController.obtenerCaja);

app.post("/api/neutal-productos", auth, validar(neutalSchema), productoController.crearNeutal);
app.put("/api/neutal-productos/:id", auth, validar(actualizarProductoSchema), productoController.actualizarNeutal);
app.delete("/api/neutal-productos/:id", auth, productoController.eliminarNeutal);
app.get("/api/neutal-productos", productoController.listarNeutal);
app.get("/api/neutal-productos/:id", productoController.obtenerNeutal);

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Manejo central de errores
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: "JSON inválido" });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ error: "Registro duplicado", campos: err.meta?.target });
  }
  if (err.code === "P2003") {
    return res.status(400).json({ error: "El id relacionado no existe" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ error: "Recurso no encontrado" });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

module.exports = app;
