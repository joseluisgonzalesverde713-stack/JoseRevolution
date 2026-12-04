const productoPropiedades = {
    codigo: { type: "string", example: "PROD-001" },
    nombre: { type: "string", example: "Laptop" },
    descripcion: { type: "string", example: "Laptop 15 pulgadas" },
    precio: { type: "number", example: 2500.5 },
    stock: { type: "integer", example: 10 },
    categoria: { type: "string", example: "Tecnología" },
    marca: { type: "string", example: "Lenovo" },
    imagen: { type: "string", example: "https://ejemplo.com/laptop.png" },
    activo: { type: "boolean", example: true },
    fecha: { type: "string", format: "date-time", example: "2026-12-03T00:00:00.000Z" }
};

const productoInput = {
    type: "object",
    required: ["codigo", "nombre", "precio", "categoria", "fecha"],
    properties: productoPropiedades
};

const productoUpdate = {
    type: "object",
    properties: productoPropiedades
};

const productoEjemplo = {
    id: 1,
    sku: "PROD-001",
    titulo: "Laptop",
    detalle: "Laptop 15 pulgadas",
    valorUnitario: "2500.5",
    existencias: 10,
    rubro: "Tecnología",
    fabricante: "Lenovo",
    fotoUrl: "https://ejemplo.com/laptop.png",
    habilitado: true,
    fechaAlta: "2026-12-03T00:00:00.000Z"
};

const idParam = {
    name: "id",
    in: "path",
    required: true,
    description: "ID del producto",
    schema: { type: "integer" }
};

const listarOperacion = (summary) => ({
    get: {
        tags: ["GET"],
        summary,
        responses: {
            200: { $ref: "#/components/responses/ProductoLista" }
        }
    }
});

const obtenerOperacion = (summary) => ({
    get: {
        tags: ["GET"],
        summary,
        parameters: [idParam],
        responses: {
            200: { $ref: "#/components/responses/ProductoEncontrado" },
            400: { description: "ID inválido" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const crearOperacion = (summary) => ({
    post: {
        tags: ["POST"],
        summary,
        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: { $ref: "#/components/schemas/ProductoInput" }
                }
            }
        },
        responses: {
            201: { $ref: "#/components/responses/ProductoCreado" },
            400: { description: "Datos inválidos" }
        }
    }
});

const actualizarOperacion = (summary) => ({
    put: {
        tags: ["PUT"],
        summary,
        parameters: [idParam],
        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: { $ref: "#/components/schemas/ProductoUpdate" }
                }
            }
        },
        responses: {
            200: { $ref: "#/components/responses/ProductoActualizado" },
            400: { description: "Datos inválidos" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const eliminarOperacion = (summary) => ({
    delete: {
        tags: ["DELETE"],
        summary,
        parameters: [idParam],
        responses: {
            200: { $ref: "#/components/responses/ProductoEliminado" },
            400: { description: "ID inválido" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const crudPaths = (ruta, tabla) => ({
    [ruta]: {
        ...listarOperacion(`Lista los registros de ${tabla}`),
        ...crearOperacion(`Crea un nuevo registro en ${tabla}`)
    },
    [`${ruta}/{id}`]: {
        ...obtenerOperacion(`Obtiene un registro de ${tabla} por ID`),
        ...actualizarOperacion(`Actualiza un registro de ${tabla}`),
        ...eliminarOperacion(`Elimina un registro de ${tabla}`)
    }
});

module.exports = {
    openapi: "3.0.0",
    info: {
        title: "Mi primera api en express",
        version: "1.0.0",
        description: "Backend Developer Web"
    },
    tags: [
        { name: "General", description: "Endpoints generales" },
        { name: "Ejercicios", description: "Ejercicios" },
        { name: "GET", description: "Listar y obtener registros" },
        { name: "POST", description: "Crear productos" },
        { name: "PUT", description: "Actualizar productos" },
        { name: "DELETE", description: "Eliminar productos" }
    ],
    paths: {
        "/api/saludo": {
            get: {
                tags: ["General"],
                summary: "Devuelveme un saludo",
                responses: {
                    200: {
                        description: "Saludo devuelto exitosamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Hola desde mi API"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/yo": {
            get: {
                tags: ["Ejercicios"],
                summary: "Devueleveme información sobre mí",
                responses: {
                    200: {
                        description: "Información devuelta exitosamente",
                        content: {
                            "application/json": {
                                example: {
                                    Nombre: "Jose Gonzales",
                                    Carrera: "Ingenieria en software"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/edad/{anio}": {
            get: {
                tags: ["Ejercicios"],
                summary: "Devuelveme mi edad",
                parameters: [
                    {
                        name: "anio",
                        in: "path",
                        required: true,
                        description: "Año de nacimiento",
                        schema: {
                            type: "integer"
                        }
                    }
                ],
                responses: {
                    200: {
                        description: "Edad devuelta exitosamente",
                        content: {
                            "application/json": {
                                example: {
                                    edad: 23,
                                    año: 2003
                                }
                            }
                        }
                    },
                    400: {
                        description: "Año inválido",
                        content: {
                            "application/json": {
                                example: {
                                    error: "Año inválido"
                                }
                            }
                        }
                    }
                }
            }
        },
        ...crudPaths("/api/productos", "productos"),
        ...crudPaths("/api/tienda-productos", "tienda_productos"),
        ...crudPaths("/api/almacen-productos", "Almacen_productos"),
        ...crudPaths("/api/catalogo-productos", "catalogo_productos"),
        ...crudPaths("/api/caja-productos", "caja_productos"),
        ...crudPaths("/api/neutal-productos", "neutal_productos")
    },
    components: {
        schemas: {
            ProductoInput: productoInput,
            ProductoUpdate: productoUpdate
        },
        responses: {
            ProductoLista: {
                description: "Lista de productos",
                content: {
                    "application/json": {
                        example: [productoEjemplo]
                    }
                }
            },
            ProductoEncontrado: {
                description: "Producto encontrado",
                content: {
                    "application/json": {
                        example: productoEjemplo
                    }
                }
            },
            ProductoCreado: {
                description: "Producto creado exitosamente",
                content: {
                    "application/json": {
                        example: productoEjemplo
                    }
                }
            },
            ProductoActualizado: {
                description: "Producto actualizado exitosamente",
                content: {
                    "application/json": {
                        example: {
                            ...productoEjemplo,
                            titulo: "Laptop Gamer",
                            valorUnitario: "2800.5",
                            existencias: 8
                        }
                    }
                }
            },
            ProductoEliminado: {
                description: "Producto eliminado exitosamente",
                content: {
                    "application/json": {
                        example: {
                            mensaje: "Producto eliminado",
                            producto: productoEjemplo
                        }
                    }
                }
            }
        }
    }
}
