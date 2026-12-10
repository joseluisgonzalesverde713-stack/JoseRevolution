require("dotenv/config");

if (!process.env.JWT_SECRET) {
  console.error("Falta la variable de entorno JWT_SECRET. Revisa tu archivo .env");
  process.exit(1);
}

const app = require("./app.js");
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
