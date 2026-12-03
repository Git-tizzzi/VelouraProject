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


2. Instalar dependencias y levantar el backend:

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

