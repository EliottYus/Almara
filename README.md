PROGRAMACION WEB 3
-------------------
Almara ♡ — Pastelería y cafetería

Sitio web de la pastelería Almara: una página pública con el menú de productos y un panel interno para administrar el negocio de forma segura.

Sitio: https://eliottyus.github.io/Almara/
Documentación de la API (Swagger): https://almara-api.onrender.com/api/docs
Objetivo

Dar a Almara una vitrina en internet donde los clientes puedan ver el menú, y una herramienta para que el personal administre productos y clientes, con control de acceso, reportes y un historial de actividad.

Qué hace

Página pública

Portada, menú de productos con filtro por categoría, promociones, sección "Nosotros" y ubicación.
Solo se muestran los productos activos.
Diseño adaptable a celular.

Panel interno

Productos: agregar al menú, editar, desactivar y reactivar.
Clientes: registrar, editar, desactivar y reactivar.
Usuarios: cambiar el rol, activar, desactivar y desbloquear cuentas.
Reportes: descarga en PDF (general, productos y clientes) y gráficos estadísticos.
Actividad: historial de ingresos, salidas e intentos fallidos con usuario, IP, navegador, fecha y hora.

Eliminación lógica. Los registros no se borran de la base de datos: se marcan como inactivos y se pueden reactivar.

Seguridad
Contraseñas: se clasifican como débiles, intermedias o fuertes; las débiles se rechazan. Se guardan cifradas con bcrypt.
Inicio de sesión: captcha de imagen de un solo uso y sesión con token.
Bloqueo: tras 3 intentos fallidos la cuenta se bloquea por 2 minutos, con cuenta regresiva en pantalla.
Recuperación de contraseña: enlace de un solo uso que vence en 15 minutos.
Inactividad: la sesión se cierra tras 15 minutos sin actividad.
Validaciones: los datos se revisan en el navegador y otra vez en el servidor.
Roles
	Empleado	Administrador
Ver, agregar y editar productos y clientes	✔	✔
Desactivar clientes	✔	✔
Desactivar / reactivar productos y reactivar clientes	✘	✔
Usuarios, reportes, PDF y actividad	✘	✔
