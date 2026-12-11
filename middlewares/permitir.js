// Verifica que el usuario autenticado tenga uno de los roles permitidos.
// Uso: router.put("/ruta", auth, permitir("ADMIN"), controlador)
module.exports = (...rolesPermitidos) => (req, res, next) => {
  if (!req.usuario) {
    return res.status(401).json({ error: "Token requerido" });
  }

  if (!rolesPermitidos.includes(req.usuario.rol)) {
    return res.status(403).json({ error: "No tienes permisos para esta acción" });
  }

  next();
};
