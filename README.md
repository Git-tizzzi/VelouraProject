# VelouraProject

Veloura es un e-commerce de ropa desarrollado como proyecto integrador de 7° año.
Hecho por Tiziano Grandiccelli y Martina Lalin.

## Tecnologías

- Frontend: HTML, CSS y JavaScript
- Backend: Node.js + Express
- Base de datos: MySQL/MariaDB
- Autenticación: bcryptjs + JSON Web Token (JWT)

## Estructura

```
veloura/
  backend/
    controllers/
    db/
    middlewares/
    routes/
    server.js
    .env
  frontend/
    css/
    js/
    img/
    *.html
  docs/
  veloura_db.sql
```

## Instalación y ejecución

1. Importar la base de datos:

```bash
mysql -u root -p veloura_db < veloura_db.sql
```

Si la base ya existe y solo falta la Etapa 3, ejecutar la migración:

```bash
mysql -u root -p veloura_db < backend/db/etapa3_auth.sql
```

2. Crear `backend/.env` tomando como referencia estas variables:

```env
DB_HOST=localhost
DB_USER=veloura_user
DB_PASSWORD=tu_password
DB_NAME=veloura_db
JWT_SECRET=una_clave_secreta_larga
JWT_EXPIRES_IN=2h
PORT=3000
```

3. Instalar dependencias y levantar el backend:

```bash
cd backend
npm install
npm start
```

El servidor queda disponible en `http://localhost:3000`.

4. Abrir el frontend con Live Server o desde el navegador. El login y el registro consumen la API en `http://localhost:3000`.

## Usuarios iniciales

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@veloura.com | 1234 |
| Vendedor | vendedor@veloura.com | 1234 |

Las contraseñas se guardan hasheadas con bcryptjs. El usuario que se registra desde el formulario siempre obtiene el rol `cliente`.

## Endpoints de autenticación

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/auth/register` | Registra un usuario cliente y devuelve un token |
| POST | `/auth/login` | Inicia sesión y devuelve un token JWT |
| GET | `/auth/perfil` | Devuelve el usuario del token (ruta protegida) |

Para las rutas protegidas se debe enviar el token en el encabezado:

```
Authorization: Bearer <token>
```

## Permisos de productos

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/productos` | Público |
| POST | `/productos` | Admin y vendedor |
| PUT | `/productos/:id` | Admin y vendedor |
| DELETE | `/productos/:id` | Admin y vendedor |

## Notas

- El archivo `.env` está incluido en `.gitignore` y no debe subirse al repositorio.
- En esta etapa el catálogo del frontend continúa usando `localStorage`. La integración completa de productos con la API corresponde a la Etapa 4.
