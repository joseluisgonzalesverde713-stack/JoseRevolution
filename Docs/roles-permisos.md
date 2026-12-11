# Roles y permisos

Recurso principal: **productos**.

## Matriz de permisos

| Acción | Método y ruta | Sin token | USER | ADMIN |
| --- | --- | --- | --- | --- |
| Listar | `GET /api/productos` | 200 | 200 | 200 |
| Obtener | `GET /api/productos/:id` | 200 | 200 | 200 |
| Crear | `POST /api/productos` | 401 | 200 | 200 |
| Actualizar | `PUT /api/productos/:id` | 401 | 403 | 200 |
| Actualizar parcial | `PATCH /api/productos/:id` | 401 | 403 | 200 |
| Eliminar | `DELETE /api/productos/:id` | 401 | 403 | 200 |

Reglas:

- `GET` es público.
- `POST` requiere token, cualquier rol autenticado.
- `PUT`, `PATCH` y `DELETE` requieren rol `ADMIN` (middleware `middlewares/permitir.js`).

## Credenciales de prueba

| Rol | Email | Contraseña |
| --- | --- | --- |
| ADMIN | `admin@demo.com` | `admin123` |
| USER | `usuario@demo.com` | `user123` |

Se crean con `npm run seed`.

## Prueba rápida

1. Login admin:

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@demo.com", "password": "admin123" }
```

2. Login usuario normal:

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "usuario@demo.com", "password": "user123" }
```

3. Casos esperados al modificar un producto:

- Sin token: `401` (`Token requerido`).
- Token de `USER`: `403` (`No tienes permisos para esta acción`).
- Token de `ADMIN`: `200`.
