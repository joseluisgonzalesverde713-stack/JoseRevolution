const bcrypt = require("bcryptjs");
const prisma = require("../prisma/lib/prisma.js");

exports.registrar = async (req, res, next) => {
  try {
    const hash = await bcrypt.hash(req.body.password, 10);
    const usuario = await prisma.usuario.create({
      data: { ...req.body, password: hash },
    });
    const { password, ...datos } = usuario;
    res.status(201).json(datos);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "El email ya está registrado" });
    }
    next(err);
  }
};

exports.perfil = async (req, res, next) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
    });
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    const { password, ...datos } = usuario;
    res.json(datos);
  } catch (err) {
    next(err);
  }
};
