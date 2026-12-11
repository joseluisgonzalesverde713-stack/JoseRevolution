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
    required: ["codigo", "nombre", "precio", "categoria"],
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
    valorUnitario: 2500.5,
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

const pageParam = {
    name: "page",
    in: "query",
    required: false,
    description: "Número de página (>= 1). Por defecto 1.",
    schema: { type: "integer", minimum: 1, default: 1, example: 1 }
};

const limitParam = {
    name: "limit",
    in: "query",
    required: false,
    description: "Registros por página (1 a 100). Por defecto 10.",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 10, example: 10 }
};

const categoriaIdQueryParam = {
    name: "categoriaId",
    in: "query",
    required: false,
    description: "Filtra por la categoría relacionada.",
    schema: { type: "integer", example: 2 }
};

const qQueryParam = {
    name: "q",
    in: "query",
    required: false,
    description: "Filtro por texto: busca en el nombre (título) o el SKU del producto.",
    schema: { type: "string", example: "laptop" }
};

const activoQueryParam = {
    name: "activo",
    in: "query",
    required: false,
    description: "Filtra por estado activo/inactivo.",
    schema: { type: "boolean", example: true }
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
        security: [{ bearerAuth: [] }],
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
            400: { description: "Datos inválidos" },
            401: { description: "Token inválido o ausente" }
        }
    }
});

const actualizarOperacion = (summary) => ({
    put: {
        tags: ["PUT"],
        summary,
        security: [{ bearerAuth: [] }],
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
            401: { description: "Token inválido o ausente" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const eliminarOperacion = (summary) => ({
    delete: {
        tags: ["DELETE"],
        summary,
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: {
            200: { $ref: "#/components/responses/ProductoEliminado" },
            400: { description: "ID inválido" },
            401: { description: "Token inválido o ausente" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const actualizarProductoOperacion = (summary) => {
    const put = actualizarOperacion(summary).put;
    return {
        put: {
            ...put,
            responses: {
                ...put.responses,
                403: { description: "El usuario no tiene rol ADMIN" }
            }
        }
    };
};

const patchProductoOperacion = (summary) => ({
    patch: {
        tags: ["PATCH"],
        summary,
        security: [{ bearerAuth: [] }],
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
            401: { description: "Token inválido o ausente" },
            403: { description: "El usuario no tiene rol ADMIN" },
            404: { description: "Producto no encontrado" }
        }
    }
});

const eliminarProductoOperacion = (summary) => {
    const del = eliminarOperacion(summary).delete;
    return {
        delete: {
            ...del,
            responses: {
                ...del.responses,
                403: { description: "El usuario no tiene rol ADMIN" }
            }
        }
    };
};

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
        { name: "GET", description: "Listar y obtener registros" },
        { name: "POST", description: "Crear registros" },
        { name: "PUT", description: "Actualizar registros" },
        { name: "PATCH", description: "Actualizar parcialmente registros" },
        { name: "DELETE", description: "Eliminar registros" }
    ],
    paths: {
        "/api/saludo": {
            get: {
                tags: ["GET"],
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
                tags: ["GET"],
                summary: "Devueleveme información sobre mí",
                responses: {
                    200: {
                        description: "Información devuelta exitosamente",
                        content: {
                            "application/json": {
                                example: {
                                    nombre: "Jose Gonzales",
                                    carrera: "Ingeniería de Software"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/edad/{anio}": {
            get: {
                tags: ["GET"],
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
        "/api/auth/register": {
            post: {
                tags: ["POST"],
                summary: "Registra un nuevo usuario",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/RegistroInput" }
                        }
                    }
                },
                responses: {
                    201: { description: "Usuario creado" },
                    400: { description: "Datos inválidos" },
                    409: { description: "El email ya está registrado" }
                }
            }
        },
        "/api/auth/login": {
            post: {
                tags: ["POST"],
                summary: "Inicia sesión y devuelve un token",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LoginInput" }
                        }
                    }
                },
                responses: {
                    200: { description: "Token generado" },
                    401: { description: "Credenciales inválidas" }
                }
            }
        },
        "/api/auth/perfil": {
            get: {
                tags: ["GET"],
                summary: "Obtiene el perfil del usuario autenticado",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "Perfil del usuario" },
                    401: { description: "Token inválido o ausente" },
                    404: { description: "Usuario no encontrado" }
                }
            }
        },
        "/api/categorias": {
            get: {
                tags: ["GET"],
                summary: "Lista las categorías con sus productos (include)"
            ,
                responses: {
                    200: {
                        description: "Lista de categorías con productos relacionados",
                        content: {
                            "application/json": {
                                example: [{
                                    id: 1,
                                    nombre: "Tecnología",
                                    descripcion: "Productos tecnológicos",
                                    productos: [productoEjemplo]
                                }]
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["POST"],
                summary: "Crea una categoría",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/CategoriaInput" }
                        }
                    }
                },
                responses: {
                    201: { description: "Categoría creada" },
                    400: { description: "Datos inválidos" },
                    401: { description: "Token inválido o ausente" },
                    409: { description: "La categoría ya existe" }
                }
            }
        },
        "/api/categorias/{id}": {
            get: {
                tags: ["GET"],
                summary: "Obtiene una categoría con sus productos (include)",
                parameters: [idParam],
                responses: {
                    200: { description: "Categoría con productos" },
                    400: { description: "ID inválido" },
                    404: { description: "Categoría no encontrada" }
                }
            },
            put: {
                tags: ["PUT"],
                summary: "Actualiza una categoría",
                security: [{ bearerAuth: [] }],
                parameters: [idParam],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/CategoriaInput" }
                        }
                    }
                },
                responses: {
                    200: { description: "Categoría actualizada" },
                    400: { description: "Datos inválidos" },
                    401: { description: "Token inválido o ausente" },
                    404: { description: "Categoría no encontrada" },
                    409: { description: "La categoría ya existe" }
                }
            },
            delete: {
                tags: ["DELETE"],
                summary: "Elimina una categoría",
                security: [{ bearerAuth: [] }],
                parameters: [idParam],
                responses: {
                    200: { description: "Categoría eliminada" },
                    400: { description: "ID inválido" },
                    401: { description: "Token inválido o ausente" },
                    404: { description: "Categoría no encontrada" }
                }
            }
        },
        "/api/categorias/{id}/productos": {
            get: {
                tags: ["GET"],
                summary: "Lista los productos de una categoría (valida que exista)",
                parameters: [idParam],
                responses: {
                    200: { description: "Productos de la categoría" },
                    400: { description: "La categoría indicada no existe o el ID es inválido" }
                }
            }
        },
        "/api/productos": {
            get: {
                tags: ["GET"],
                summary: "Lista productos con paginación, filtros e include de categoría",
                parameters: [pageParam, limitParam, categoriaIdQueryParam, qQueryParam, activoQueryParam],
                responses: {
                    200: {
                        description: "Resultado paginado con metadatos",
                        content: {
                            "application/json": {
                                example: {
                                    data: [{ ...productoEjemplo, categoriaId: 2, categoriaRel: { id: 2, nombre: "Tecnología" } }],
                                    meta: {
                                        page: 1,
                                        limit: 10,
                                        total: 1,
                                        totalPaginas: 1,
                                        maxLimit: 100,
                                        filtros: { categoriaId: 2, q: null, activo: null }
                                    }
                                }
                            }
                        }
                    },
                    400: { description: "Filtros inválidos" }
                }
            },
            ...crearOperacion("Crea un nuevo producto")
        },
        "/api/productos/{id}": {
            ...obtenerOperacion("Obtiene un producto por ID"),
            ...actualizarProductoOperacion("Actualiza un producto (solo ADMIN)"),
            ...patchProductoOperacion("Actualiza parcialmente un producto (solo ADMIN)"),
            ...eliminarProductoOperacion("Elimina un producto (solo ADMIN)")
        },
        ...crudPaths("/api/tienda-productos", "tienda_productos"),
        ...crudPaths("/api/almacen-productos", "Almacen_productos"),
        ...crudPaths("/api/catalogo-productos", "catalogo_productos"),
        ...crudPaths("/api/caja-productos", "caja_productos"),
        ...crudPaths("/api/neutal-productos", "neutal_productos")
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        },
        schemas: {
            ProductoInput: productoInput,
            ProductoUpdate: productoUpdate,
            CategoriaInput: {
                type: "object",
                required: ["nombre"],
                properties: {
                    nombre: { type: "string", example: "Tecnología" },
                    descripcion: { type: "string", example: "Productos tecnológicos" }
                }
            },
            RegistroInput: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    nombre: { type: "string", example: "Jose Gonzales" },
                    email: { type: "string", format: "email", example: "jose@correo.com" },
                    password: { type: "string", minLength: 6, example: "secreto123" }
                }
            },
            LoginInput: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: { type: "string", format: "email", example: "jose@correo.com" },
                    password: { type: "string", example: "secreto123" }
                }
            }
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
                            valorUnitario: 2800.5,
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
