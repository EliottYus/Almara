# Almara ♡ — Pastelería y cafetería

Sitio web de la pastelería **Almara** con panel de administración. Proyecto rehecho desde cero: **frontend en React** y **backend en Node.js** con base de datos **PostgreSQL**.

> Para saber **en qué archivo está cada función** (por ejemplo, la de agregar productos al menú) abre **`MAPA_DEL_PROYECTO.txt`**.

## Objetivo

Que Almara tenga una página pública con su menú y un panel interno donde el personal administra productos y clientes con seguridad: inicio de sesión con captcha, bloqueo por intentos fallidos, contraseñas cifradas, permisos por rol, reportes en PDF, gráficos y un registro de accesos.

## Qué incluye

| Requisito | Dónde / cómo |
| --- | --- |
| Menú | Página pública (`/`) y menú lateral del panel (`/#/panel`) |
| CRUD con eliminación lógica | Productos, clientes y usuarios: nunca se borran, se pone `activo = false` y se pueden reactivar |
| Frontend React | `frontend/` (Vite + React 19 + react-router) |
| Backend Node | `backend/` (Express 5) |
| Validaciones | En el navegador y otra vez en el servidor |
| Reporte PDF | Panel → Reportes → 3 PDF (general, productos, clientes) |
| Gráfico estadístico | Panel → Reportes (barras, torta y línea con Chart.js) |
| Contraseña débil / intermedia / fuerte | Medidor en registro y cambio de contraseña; las débiles se rechazan |
| Contraseña cifrada | bcrypt (solo se guarda el hash) |
| Login con permisos y captcha | Roles `administrador` y `empleado` + captcha de imagen de un solo uso |
| 3 intentos y bloqueo por tiempo | 3 fallos → bloqueo de 2 minutos (configurable) con cuenta regresiva |
| Recuperar contraseña | Enlace de un solo uso que vence en 15 minutos |
| Log de acceso | Usuario, IP, evento (ingreso / salida), navegador, fecha y hora |
| Celular | Diseño adaptable (`@media`) |
| Documentación de la API | Swagger en `/api/docs` |
| Hosting gratis | GitHub Pages (frontend) + Render (backend) + Neon (base de datos) |

## Roles

| | Empleado | Administrador |
| --- | :---: | :---: |
| Ver, agregar y editar productos y clientes | ✔ | ✔ |
| Desactivar clientes | ✔ | ✔ |
| Desactivar / reactivar productos, reactivar clientes | ✘ | ✔ |
| Usuarios, reportes, PDF y registro de actividad | ✘ | ✔ |

---

## 1. Qué tienes que instalar

1. **Node.js 20 o superior** (recomendado 22): <https://nodejs.org>
2. **Git**: <https://git-scm.com>
3. **Una base PostgreSQL**. Elige una:
   - **Neon (gratis, sin instalar nada)**: crea una cuenta en <https://neon.tech>, crea un proyecto y copia la *connection string* (termina en `?sslmode=require`).
   - **PostgreSQL local**: instala PostgreSQL 14+ y crea la base: `createdb almara`.

Las librerías se instalan solas con `npm install` (están en los `package.json`):

- **backend**: `express`, `pg`, `bcryptjs`, `jsonwebtoken`, `svg-captcha`, `pdfkit`, `swagger-ui-express`, `helmet`, `cors`, `dotenv`, `nodemailer`
- **frontend**: `react`, `react-dom`, `react-router-dom`, `chart.js`, `react-chartjs-2` (y `vite` para compilar)

## 2. Correr el proyecto en tu computadora

### Backend

```bash
cd backend
npm install
cp .env.example .env        # en Windows: copy .env.example .env
```

Abre `backend/.env` y completa **al menos**:

- `DATABASE_URL` → la dirección de tu base (Neon o local)
- `JWT_SECRET` → un texto largo y aleatorio. Puedes generarlo con:
  `node -p "require('crypto').randomBytes(48).toString('hex')"`
- `ADMIN_CONTRASENA` → la contraseña del primer administrador (usuario: `admin`)

Luego:

```bash
npm run dev
```

Al arrancar, el servidor **crea las tablas solo**, crea el administrador y carga 7 productos de ejemplo.
Prueba: <http://localhost:4000/api/salud> y la documentación en <http://localhost:4000/api/docs>.

### Frontend (otra terminal)

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:4000/api
npm run dev
```

Abre <http://localhost:5173>. Entra con `admin` y la contraseña que pusiste en `ADMIN_CONTRASENA`.

### Pruebas automáticas del backend

```bash
cd backend
npm test
```

## 3. Cómo mostrar cada requisito (para la exposición)

1. **Captcha**: en `/#/login` aparece la imagen; se renueva en cada intento.
2. **Bloqueo**: escribe mal la contraseña 3 veces → aparece "Acceso bloqueado" con cuenta regresiva de 2 minutos. El administrador puede desbloquear desde Panel → Usuarios.
3. **Contraseña débil / intermedia / fuerte**: en `/#/registro` escribe `abc`, `Abcdef12` y `Zx9$kLm2pQ` y mira el medidor.
4. **Recuperar contraseña**: `/#/recuperar` → en modo demostración el enlace aparece en pantalla.
5. **Eliminación lógica**: Panel → Productos → *Desactivar* (sale del menú público) → filtro *Inactivos* → *Reactivar*.
6. **Permisos**: entra con un empleado y verás que no tiene Usuarios, Reportes ni Actividad.
7. **PDF y gráficos**: Panel → Reportes.
8. **Log de acceso**: Panel → Actividad (ingresos, salidas, intentos fallidos, bloqueos).
9. **Swagger**: `/api/docs`.
10. **Celular**: abre las herramientas del navegador (F12) y activa la vista móvil.

## 4. Publicarlo gratis (todo desde GitHub)

### 4.1 Subir a GitHub

```bash
git init
git add .
git commit -m "Almara: proyecto completo"
git branch -M main
git remote add origin https://github.com/EliottYus/Almara.git
git push -u origin main
```

El archivo `.gitignore` evita subir `node_modules` y tus `.env` (las claves **nunca** se suben).

### 4.2 Base de datos en Neon

Ya la creaste en el paso 1. Guarda la *connection string*. En el plan gratis Neon duerme la base tras unos minutos sin uso; la primera consulta tarda un poco más y luego funciona normal.

### 4.3 Backend en Render

1. En <https://render.com> → **New → Blueprint** → elige tu repositorio (usa `render.yaml`).
2. Render te pedirá los valores marcados como secretos:
   - `DATABASE_URL`: la de Neon
   - `ADMIN_CONTRASENA`: la contraseña del administrador
   - `BREVO_API_KEY` y `CORREO_REMITENTE`: déjalos vacíos si no vas a enviar correos reales
3. Revisa `CORS_ORIGENES` y `FRONTEND_URL` en `render.yaml` (cambia `eliottyus` si tu usuario de GitHub es otro).
4. Cuando termine, tu API queda en algo como `https://almara-api.onrender.com`. Prueba `https://almara-api.onrender.com/api/salud`.

> En el plan gratis, Render **apaga el servidor tras unos 15 minutos sin visitas** y tarda cerca de un minuto en despertar. El menú público muestra un aviso mientras tanto. **Antes de exponer, abre la página una vez para despertarlo.**
>
> Render gratis también **bloquea los puertos SMTP**, por eso el correo se envía por la API HTTP de Brevo (gratis) o se usa el modo demostración, que muestra el enlace de recuperación en pantalla.

### 4.4 Frontend en GitHub Pages

1. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   - Nombre: `VITE_API_URL`
   - Valor: `https://almara-api.onrender.com/api` (la de tu Render, terminando en `/api`)
3. Haz un push (o ve a **Actions → Desplegar frontend → Run workflow**).
4. Tu sitio queda en `https://eliottyus.github.io/Almara/`.

El frontend usa rutas con `#` (`/#/login`) porque GitHub Pages no sabe redirigir rutas internas.

### 4.5 Mensaje para el Inbox de Telegram

El representante envía algo así:

```
Grupo: <nombre del grupo>
Proyecto: Almara (pastelería)
GitHub: https://github.com/EliottYus/Almara
Sitio: https://eliottyus.github.io/Almara/
API (Swagger): https://almara-api.onrender.com/api/docs
```

## 5. Seguridad implementada (resumen)

- Contraseñas con **bcrypt**; las débiles se rechazan en el servidor aunque se salten el navegador.
- Sesión con **JWT** de 2 horas **y** registro de sesión en la base (se puede cerrar desde el servidor). Cierre automático tras 15 minutos de inactividad.
- **Captcha** de un solo uso que vence a los 5 minutos.
- **Bloqueo** por usuario (aunque el usuario no exista, para no revelar quién tiene cuenta).
- Recuperación: el token se guarda **solo como hash**, vence en 15 minutos, se usa una sola vez y se limita a 3 pedidos por hora. La respuesta es siempre la misma exista o no el correo.
- Consultas SQL **parametrizadas**, `helmet`, CORS limitado al frontend.
- El registro de accesos **no se puede editar ni borrar** desde la aplicación.

## 6. Limitaciones y notas honestas

- El proyecto fue escrito y revisado **sin poder instalar paquetes ni ejecutar PostgreSQL** en el entorno donde se creó. Se comprobó la sintaxis de todos los archivos, las pruebas unitarias de las funciones puras (8/8) y que las rutas del servidor coinciden con Swagger y con las llamadas del frontend. **La primera vez que lo corras de verdad puede aparecer algún detalle** (una dependencia, una consulta SQL o el PDF); si pasa, copia el mensaje de error de la terminal y se corrige rápido.
- Las promociones y los textos de "Nosotros" son contenido fijo (no vienen de la base de datos).
- Con `REGISTRO_REQUIERE_APROBACION=true` las cuentas nuevas quedan inactivas hasta que un administrador las active (por defecto es `false`).
- Cambia `ADMIN_CONTRASENA` y `JWT_SECRET` antes de publicar.
