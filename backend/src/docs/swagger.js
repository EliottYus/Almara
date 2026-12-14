// ------documentacion de la api en formato openapi 3 (se ve con swagger ui en /api/docs)------

// ------apunta a un esquema que esta mas abajo en components------
function ref(nombre) {
  return { $ref: `#/components/schemas/${nombre}` };
}

// ------apunta a una respuesta comun (401, 403, 404, 422)------
function respuestaComun(nombre) {
  return { $ref: `#/components/responses/${nombre}` };
}

// ------cuerpo de la peticion en json------
function cuerpo(nombreEsquema) {
  return { required: true, content: { 'application/json': { schema: ref(nombreEsquema) } } };
}

// ------respuesta con json (o sin cuerpo si no le paso esquema)------
function respuesta(descripcion, esquema) {
  if (!esquema) return { description: descripcion };
  return { description: descripcion, content: { 'application/json': { schema: esquema } } };
}

// ------parametro :id de la url------
const PARAMETRO_ID = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };

// ------filtros de estado y busqueda que usan varios listados------
const PARAMETROS_LISTA = [
  { name: 'estado', in: 'query', description: 'activos (por defecto), inactivos o todos', schema: { type: 'string', enum: ['activos', 'inactivos', 'todos'] } },
  { name: 'q', in: 'query', description: 'texto a buscar', schema: { type: 'string' } },
];

// ------arma una operacion (get, post...) sin repetir el mismo codigo en cada ruta------
function operacion({ tag, resumen, descripcion, protegida = false, parametros = [], entrada, respuestas }) {
  const resultado = { tags: [tag], summary: resumen, responses: respuestas };
  if (descripcion) resultado.description = descripcion;
  if (parametros.length > 0) resultado.parameters = parametros;
  if (entrada) resultado.requestBody = cuerpo(entrada);
  if (protegida) {
    resultado.security = [{ bearerAuth: [] }];
    resultado.responses = { ...respuestas, 401: respuestaComun('NoAutorizado') };
  }
  return resultado;
}

const MENSAJE = ref('Mensaje');

export const especificacion = {
  openapi: '3.0.3',
  info: {
    title: 'API de Almara',
    version: '1.0.0',
    description:
      'API del sistema de la pastelería Almara: menú público, panel para administrador y empleados (productos, clientes, usuarios), ' +
      'autenticación con captcha, bloqueo a los 3 intentos, recuperación de contraseña, log de acceso, estadísticas y reportes en PDF.\n\n' +
      'Para probar rutas protegidas: inicia sesión en la aplicación web, copia el token y pégalo en el botón **Authorize**.',
  },
  servers: [{ url: '/api', description: 'Servidor actual' }],
  tags: [
    { name: 'Sistema' },
    { name: 'Autenticación' },
    { name: 'Productos' },
    { name: 'Clientes' },
    { name: 'Usuarios' },
    { name: 'Log de acceso' },
    { name: 'Reportes' },
  ],
  paths: {
    '/salud': {
      get: operacion({ tag: 'Sistema', resumen: 'Revisa que la API esté viva', respuestas: { 200: respuesta('Todo bien', ref('Salud')) } }),
    },

    '/auth/captcha': {
      get: operacion({
        tag: 'Autenticación',
        resumen: 'Pide un captcha nuevo',
        descripcion: 'Devuelve el id y la imagen en SVG. Cada captcha sirve una sola vez y dura 5 minutos.',
        respuestas: { 200: respuesta('Captcha creado', ref('Captcha')) },
      }),
    },
    '/auth/registro': {
      post: operacion({
        tag: 'Autenticación',
        resumen: 'Registra un usuario nuevo (rol empleado)',
        descripcion: 'La contraseña se evalúa como débil, intermedia o fuerte. Las débiles se rechazan. Se guarda encriptada con bcrypt.',
        entrada: 'RegistroEntrada',
        respuestas: {
          201: respuesta('Cuenta creada', ref('RegistroSalida')),
          400: respuestaComun('CaptchaIncorrecto'),
          409: respuesta('Usuario o correo repetido', ref('Error')),
          422: respuestaComun('Validacion'),
        },
      }),
    },
    '/auth/login': {
      post: operacion({
        tag: 'Autenticación',
        resumen: 'Inicia sesión',
        descripcion: 'Pide captcha. Al tercer intento fallido bloquea el usuario unos minutos. Guarda el evento INGRESO en el log.',
        entrada: 'LoginEntrada',
        respuestas: {
          200: respuesta('Sesión iniciada', ref('LoginSalida')),
          400: respuestaComun('CaptchaIncorrecto'),
          401: respuesta('Usuario o contraseña incorrectos (incluye intentosRestantes)', ref('Error')),
          403: respuesta('Cuenta desactivada o pendiente de aprobación', ref('Error')),
          422: respuestaComun('Validacion'),
          423: respuesta('Usuario bloqueado (incluye segundosRestantes)', ref('Error')),
        },
      }),
    },
    '/auth/logout': {
      post: operacion({
        tag: 'Autenticación',
        resumen: 'Cierra la sesión',
        descripcion: 'Guarda el evento SALIDA en el log. En el cuerpo se puede mandar { "motivo": "inactividad" }.',
        protegida: true,
        respuestas: { 200: respuesta('Sesión cerrada', MENSAJE) },
      }),
    },
    '/auth/perfil': {
      get: operacion({
        tag: 'Autenticación',
        resumen: 'Datos del usuario con sesión',
        protegida: true,
        respuestas: { 200: respuesta('Usuario', ref('Perfil')) },
      }),
    },
    '/auth/olvide-contrasena': {
      post: operacion({
        tag: 'Autenticación',
        resumen: 'Pide el enlace para recuperar la contraseña',
        descripcion:
          'Siempre responde lo mismo exista o no el correo. Si existe, crea un token de un solo uso (dura 15 minutos, en la base solo se guarda su hash) y envía el enlace por correo.',
        entrada: 'OlvideEntrada',
        respuestas: {
          200: respuesta('Solicitud recibida', ref('OlvideSalida')),
          400: respuestaComun('CaptchaIncorrecto'),
          422: respuestaComun('Validacion'),
        },
      }),
    },
    '/auth/restablecer': {
      post: operacion({
        tag: 'Autenticación',
        resumen: 'Cambia la contraseña con el token del correo',
        entrada: 'RestablecerEntrada',
        respuestas: {
          200: respuesta('Contraseña cambiada', MENSAJE),
          400: respuesta('Enlace inválido o vencido', ref('Error')),
          422: respuestaComun('Validacion'),
        },
      }),
    },

    '/productos': {
      get: operacion({
        tag: 'Productos',
        resumen: 'Menú público (solo productos activos)',
        parametros: [{ name: 'categoria', in: 'query', schema: { type: 'string', enum: ['Pasteles', 'Postres', 'Bebidas', 'Especiales'] } }],
        respuestas: { 200: respuesta('Lista de productos', { type: 'array', items: ref('Producto') }) },
      }),
      post: operacion({
        tag: 'Productos',
        resumen: 'Agrega un producto al menú',
        protegida: true,
        entrada: 'ProductoEntrada',
        respuestas: { 201: respuesta('Producto creado', ref('Producto')), 422: respuestaComun('Validacion') },
      }),
    },
    '/productos/gestion': {
      get: operacion({
        tag: 'Productos',
        resumen: 'Lista del panel (activos, inactivos o todos)',
        protegida: true,
        parametros: [
          ...PARAMETROS_LISTA,
          { name: 'categoria', in: 'query', schema: { type: 'string', enum: ['Pasteles', 'Postres', 'Bebidas', 'Especiales'] } },
        ],
        respuestas: { 200: respuesta('Lista de productos', { type: 'array', items: ref('Producto') }) },
      }),
    },
    '/productos/{id}': {
      put: operacion({
        tag: 'Productos',
        resumen: 'Edita un producto',
        protegida: true,
        parametros: [PARAMETRO_ID],
        entrada: 'ProductoEntrada',
        respuestas: { 200: respuesta('Producto actualizado', ref('Producto')), 404: respuestaComun('NoEncontrado'), 422: respuestaComun('Validacion') },
      }),
      delete: operacion({
        tag: 'Productos',
        resumen: 'Eliminación lógica (activo = false)',
        descripcion: 'Solo administrador. La fila no se borra, solo deja de verse en el menú.',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Producto desactivado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado') },
      }),
    },
    '/productos/{id}/restaurar': {
      patch: operacion({
        tag: 'Productos',
        resumen: 'Reactiva un producto desactivado',
        descripcion: 'Solo administrador.',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Producto reactivado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado') },
      }),
    },

    '/clientes': {
      get: operacion({
        tag: 'Clientes',
        resumen: 'Lista de clientes',
        protegida: true,
        parametros: PARAMETROS_LISTA,
        respuestas: { 200: respuesta('Lista de clientes', { type: 'array', items: ref('Cliente') }) },
      }),
      post: operacion({
        tag: 'Clientes',
        resumen: 'Registra un cliente',
        protegida: true,
        entrada: 'ClienteEntrada',
        respuestas: { 201: respuesta('Cliente creado', ref('Cliente')), 422: respuestaComun('Validacion') },
      }),
    },
    '/clientes/{id}': {
      put: operacion({
        tag: 'Clientes',
        resumen: 'Edita un cliente',
        protegida: true,
        parametros: [PARAMETRO_ID],
        entrada: 'ClienteEntrada',
        respuestas: { 200: respuesta('Cliente actualizado', ref('Cliente')), 404: respuestaComun('NoEncontrado'), 422: respuestaComun('Validacion') },
      }),
      delete: operacion({
        tag: 'Clientes',
        resumen: 'Eliminación lógica del cliente',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Cliente desactivado', MENSAJE), 404: respuestaComun('NoEncontrado') },
      }),
    },
    '/clientes/{id}/restaurar': {
      patch: operacion({
        tag: 'Clientes',
        resumen: 'Reactiva un cliente',
        descripcion: 'Solo administrador.',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Cliente reactivado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado') },
      }),
    },

    '/usuarios': {
      get: operacion({
        tag: 'Usuarios',
        resumen: 'Lista de usuarios (solo administrador)',
        protegida: true,
        parametros: PARAMETROS_LISTA,
        respuestas: { 200: respuesta('Lista de usuarios', { type: 'array', items: ref('UsuarioLista') }), 403: respuestaComun('Prohibido') },
      }),
    },
    '/usuarios/{id}': {
      put: operacion({
        tag: 'Usuarios',
        resumen: 'Cambia nombre, correo o rol',
        protegida: true,
        parametros: [PARAMETRO_ID],
        entrada: 'UsuarioEdicion',
        respuestas: { 200: respuesta('Usuario actualizado', ref('Perfil')), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado'), 409: respuesta('Conflicto', ref('Error')), 422: respuestaComun('Validacion') },
      }),
      delete: operacion({
        tag: 'Usuarios',
        resumen: 'Eliminación lógica del usuario',
        descripcion: 'No se puede desactivar a uno mismo ni al último administrador. Cierra sus sesiones abiertas.',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Usuario desactivado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado'), 409: respuesta('Conflicto', ref('Error')) },
      }),
    },
    '/usuarios/{id}/restaurar': {
      patch: operacion({
        tag: 'Usuarios',
        resumen: 'Reactiva un usuario',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Usuario reactivado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado') },
      }),
    },
    '/usuarios/{id}/desbloquear': {
      post: operacion({
        tag: 'Usuarios',
        resumen: 'Quita el bloqueo por intentos fallidos',
        protegida: true,
        parametros: [PARAMETRO_ID],
        respuestas: { 200: respuesta('Usuario desbloqueado', MENSAJE), 403: respuestaComun('Prohibido'), 404: respuestaComun('NoEncontrado') },
      }),
    },

    '/logs': {
      get: operacion({
        tag: 'Log de acceso',
        resumen: 'Log de ingresos y salidas (solo administrador)',
        descripcion: 'Guarda usuario, ip, evento, navegador, fecha y hora. No se puede editar ni borrar desde la API.',
        protegida: true,
        parametros: [
          { name: 'usuario', in: 'query', schema: { type: 'string' } },
          { name: 'evento', in: 'query', schema: { type: 'string', enum: ['INGRESO', 'SALIDA', 'INTENTO_FALLIDO', 'BLOQUEO', 'RECUPERACION', 'CAMBIO_CONTRASENA'] } },
          { name: 'desde', in: 'query', description: 'yyyy-mm-dd', schema: { type: 'string', format: 'date' } },
          { name: 'hasta', in: 'query', description: 'yyyy-mm-dd', schema: { type: 'string', format: 'date' } },
          { name: 'pagina', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limite', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        respuestas: { 200: respuesta('Página del log', ref('LogsPagina')), 403: respuestaComun('Prohibido') },
      }),
    },

    '/reportes/resumen': {
      get: operacion({
        tag: 'Reportes',
        resumen: 'Números para las tarjetas del panel',
        protegida: true,
        respuestas: { 200: respuesta('Resumen', ref('Resumen')) },
      }),
    },
    '/reportes/estadisticas': {
      get: operacion({
        tag: 'Reportes',
        resumen: 'Datos para los gráficos estadísticos',
        protegida: true,
        respuestas: { 200: respuesta('Estadísticas', ref('Estadisticas')), 403: respuestaComun('Prohibido') },
      }),
    },
    '/reportes/pdf': {
      get: operacion({
        tag: 'Reportes',
        resumen: 'Descarga un reporte en PDF',
        protegida: true,
        parametros: [{ name: 'tipo', in: 'query', schema: { type: 'string', enum: ['general', 'productos', 'clientes'], default: 'general' } }],
        respuestas: {
          200: { description: 'Archivo PDF', content: { 'application/pdf': { schema: { type: 'string', format: 'binary' } } } },
          403: respuestaComun('Prohibido'),
        },
      }),
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    responses: {
      NoAutorizado: { description: 'Falta iniciar sesión o la sesión expiró', content: { 'application/json': { schema: ref('Error') } } },
      Prohibido: { description: 'Tu rol no tiene permiso', content: { 'application/json': { schema: ref('Error') } } },
      NoEncontrado: { description: 'No existe el registro', content: { 'application/json': { schema: ref('Error') } } },
      Validacion: { description: 'Algún campo no pasó la validación (el detalle viene en errores)', content: { 'application/json': { schema: ref('Error') } } },
      CaptchaIncorrecto: { description: 'El captcha está mal o venció', content: { 'application/json': { schema: ref('Error') } } },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          ok: { type: 'boolean', example: false },
          mensaje: { type: 'string' },
          errores: { type: 'object', additionalProperties: { type: 'string' }, description: 'mensaje por cada campo con problema' },
          intentosRestantes: { type: 'integer' },
          segundosRestantes: { type: 'integer' },
        },
      },
      Mensaje: { type: 'object', properties: { mensaje: { type: 'string' } } },
      Salud: { type: 'object', properties: { ok: { type: 'boolean' }, servicio: { type: 'string' }, hora: { type: 'string', format: 'date-time' } } },
      Captcha: {
        type: 'object',
        properties: { activo: { type: 'boolean' }, id: { type: 'string', format: 'uuid' }, svg: { type: 'string', description: 'imagen svg' } },
      },
      Perfil: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          usuario: { type: 'string' },
          correo: { type: 'string', format: 'email' },
          rol: { type: 'string', enum: ['administrador', 'empleado'] },
        },
      },
      RegistroEntrada: {
        type: 'object',
        required: ['nombre', 'usuario', 'correo', 'contrasena', 'captchaId', 'captchaTexto'],
        properties: {
          nombre: { type: 'string', example: 'María Fernández' },
          usuario: { type: 'string', example: 'mfernandez' },
          correo: { type: 'string', format: 'email', example: 'maria@correo.com' },
          contrasena: { type: 'string', format: 'password', example: 'Almara#2026' },
          captchaId: { type: 'string' },
          captchaTexto: { type: 'string' },
        },
      },
      RegistroSalida: {
        type: 'object',
        properties: {
          mensaje: { type: 'string' },
          nivelContrasena: { type: 'string', enum: ['intermedia', 'fuerte'] },
          requiereAprobacion: { type: 'boolean' },
        },
      },
      LoginEntrada: {
        type: 'object',
        required: ['usuario', 'contrasena', 'captchaId', 'captchaTexto'],
        properties: {
          usuario: { type: 'string', example: 'admin' },
          contrasena: { type: 'string', format: 'password' },
          captchaId: { type: 'string' },
          captchaTexto: { type: 'string' },
        },
      },
      LoginSalida: { type: 'object', properties: { token: { type: 'string' }, usuario: ref('Perfil') } },
      OlvideEntrada: {
        type: 'object',
        required: ['correo', 'captchaId', 'captchaTexto'],
        properties: { correo: { type: 'string', format: 'email' }, captchaId: { type: 'string' }, captchaTexto: { type: 'string' } },
      },
      OlvideSalida: {
        type: 'object',
        properties: { mensaje: { type: 'string' }, enlaceDemo: { type: 'string', description: 'solo aparece si el modo demo está encendido' } },
      },
      RestablecerEntrada: {
        type: 'object',
        required: ['token', 'contrasena'],
        properties: { token: { type: 'string' }, contrasena: { type: 'string', format: 'password' } },
      },
      Producto: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          categoria: { type: 'string', enum: ['Pasteles', 'Postres', 'Bebidas', 'Especiales'] },
          precio: { type: 'number', format: 'float' },
          descripcion: { type: 'string' },
          imagenUrl: { type: 'string', nullable: true },
          activo: { type: 'boolean' },
          creadoEn: { type: 'string', format: 'date-time' },
          actualizadoEn: { type: 'string', format: 'date-time' },
        },
      },
      ProductoEntrada: {
        type: 'object',
        required: ['nombre', 'categoria', 'precio', 'descripcion'],
        properties: {
          nombre: { type: 'string', example: 'Pastel de fresa' },
          categoria: { type: 'string', enum: ['Pasteles', 'Postres', 'Bebidas', 'Especiales'] },
          precio: { type: 'number', example: 35 },
          descripcion: { type: 'string', example: 'Bizcocho suave con crema y fresas.' },
          imagenUrl: { type: 'string', example: 'https://placehold.co/400x300?text=Pastel' },
        },
      },
      Cliente: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          telefono: { type: 'string' },
          correo: { type: 'string', nullable: true },
          activo: { type: 'boolean' },
          creadoEn: { type: 'string', format: 'date-time' },
          actualizadoEn: { type: 'string', format: 'date-time' },
        },
      },
      ClienteEntrada: {
        type: 'object',
        required: ['nombre', 'telefono'],
        properties: { nombre: { type: 'string' }, telefono: { type: 'string', example: '71234567' }, correo: { type: 'string', format: 'email' } },
      },
      UsuarioLista: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          usuario: { type: 'string' },
          correo: { type: 'string' },
          rol: { type: 'string', enum: ['administrador', 'empleado'] },
          activo: { type: 'boolean' },
          bloqueado: { type: 'boolean' },
          segundosBloqueo: { type: 'integer' },
          creadoEn: { type: 'string', format: 'date-time' },
        },
      },
      UsuarioEdicion: {
        type: 'object',
        required: ['nombre', 'correo', 'rol'],
        properties: { nombre: { type: 'string' }, correo: { type: 'string', format: 'email' }, rol: { type: 'string', enum: ['administrador', 'empleado'] } },
      },
      LogAcceso: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          usuario: { type: 'string' },
          evento: { type: 'string' },
          ip: { type: 'string', nullable: true },
          navegador: { type: 'string', nullable: true },
          detalle: { type: 'string', nullable: true },
          fechaHora: { type: 'string', format: 'date-time' },
        },
      },
      LogsPagina: {
        type: 'object',
        properties: {
          datos: { type: 'array', items: ref('LogAcceso') },
          total: { type: 'integer' },
          pagina: { type: 'integer' },
          limite: { type: 'integer' },
          paginas: { type: 'integer' },
        },
      },
      Resumen: {
        type: 'object',
        properties: {
          totalProductos: { type: 'integer' },
          productosActivos: { type: 'integer' },
          productosInactivos: { type: 'integer' },
          totalClientes: { type: 'integer' },
          clientesActivos: { type: 'integer' },
          clientesInactivos: { type: 'integer' },
          totalUsuarios: { type: 'integer' },
          usuariosActivos: { type: 'integer' },
        },
      },
      Estadisticas: {
        type: 'object',
        properties: {
          resumen: ref('Resumen'),
          porCategoria: { type: 'array', items: { type: 'object', properties: { categoria: { type: 'string' }, total: { type: 'integer' } } } },
          estadoProductos: { type: 'object', properties: { activos: { type: 'integer' }, inactivos: { type: 'integer' } } },
          ingresosPorDia: { type: 'array', items: { type: 'object', properties: { dia: { type: 'string', format: 'date' }, total: { type: 'integer' } } } },
        },
      },
    },
  },
};
