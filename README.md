# Almara

Sitio web para la pastelería Almara. Incluye una página pública con el menú y un panel para gestionar productos, clientes y usuarios.

- Sitio: https://eliottyus.github.io/Almara/
- API: https://almara-api.onrender.com/api/docs

## Funciones

En la página pública se pueden consultar los productos activos, filtrarlos por categoría y ver las promociones y la información del negocio.

El panel permite gestionar productos y clientes. El administrador también puede gestionar usuarios, consultar reportes y revisar el historial de actividad. Los registros se desactivan en vez de borrarse y, cuando corresponde, se pueden reactivar.

El acceso al panel requiere una cuenta. La aplicación incluye permisos por rol, captcha en el inicio de sesión, bloqueo temporal tras varios intentos fallidos y recuperación de contraseña.

## Roles

| Función | Empleado | Administrador |
| --- | :---: | :---: |
| Consultar y editar productos y clientes | Sí | Sí |
| Desactivar clientes | Sí | Sí |
| Desactivar o reactivar productos | No | Sí |
| Reactivar clientes | No | Sí |
| Gestionar usuarios, reportes y actividad | No | Sí |

## Tecnologías

- **Frontend:** React, Vite, React Router y Chart.js
- **Backend:** Node.js y Express
- **Base de datos:** PostgreSQL
- **Otros:** bcrypt, JWT, svg-captcha, PDFKit y Swagger

## Ejecutar en local

Se necesita Node.js 20 o superior y una base de datos PostgreSQL.

1. Configura el backend en `backend/.env` con estos valores:

   ```env
   DATABASE_URL=tu_url_de_postgresql
   JWT_SECRET=una_clave_aleatoria_de_al_menos_32_caracteres
   ADMIN_CONTRASENA=una_contrasena_segura
   ```

   La aplicación crea las tablas al iniciar. Si no existe un administrador, crea uno con el usuario `admin` y la contraseña indicada en `ADMIN_CONTRASENA`.

2. En una terminal, instala las dependencias e inicia el backend:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   La API queda disponible en `http://localhost:4000`; su documentación está en `http://localhost:4000/api/docs`.

3. En otra terminal, instala las dependencias e inicia el frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Vite mostrará la dirección local para abrir la página. Para usar una API distinta a la local, define `VITE_API_URL` con la dirección base de la API, por ejemplo `https://almara-api.onrender.com/api`.

## Publicación

El frontend está configurado para GitHub Pages y el archivo `render.yaml` contiene la configuración del backend para Render. El backend necesita una base de datos PostgreSQL; las credenciales y claves se configuran como variables de entorno en el servicio y no deben subirse al repositorio.

## Estructura

```text
backend/       API, base de datos y documentación Swagger
frontend/      Sitio público y panel de administración
render.yaml    Configuración del servicio de backend en Render
```
