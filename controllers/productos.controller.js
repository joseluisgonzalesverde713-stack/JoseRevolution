const { categoriaId, nombre } = req.query;
 
const where = {
  ...(categoriaId && { categoriaId: Number(categoriaId) }),
  ...(nombre && { nombre: { contains: nombre, mode: "insensitive" } }),
};
