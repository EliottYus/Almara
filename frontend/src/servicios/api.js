const URL_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
const CLAVE_TOKEN = 'almara_token';
const ESPERA_MAXIMA_MS = 70000;
let alExpirarSesion = null;
export function leerToken() {
  try {
    return sessionStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}
export function guardarToken(token) {
  try {
    sessionStorage.setItem(CLAVE_TOKEN, token);
  } catch {
  }
}
export function borrarToken() {
  try {
    sessionStorage.removeItem(CLAVE_TOKEN);
  } catch {
  }
}
export function configurarSesionExpirada(funcion) {
  alExpirarSesion = funcion;
}
export class ErrorDeApi extends Error {
  constructor(mensaje, estado, datos = {}) {
    super(mensaje);
    this.name = 'ErrorDeApi';
    this.estado = estado;
    this.datos = datos;
    this.errores = datos.errores || {};
  }
}
function armarConsulta(consulta) {
  const parametros = new URLSearchParams();
  Object.entries(consulta || {}).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') parametros.set(clave, valor);
  });
  const texto = parametros.toString();
  return texto ? `?${texto}` : '';
}
async function pedir(ruta, { metodo = 'GET', cuerpo, consulta, formato = 'json', publico = false } = {}) {
  const cabeceras = {};
  const token = leerToken();
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (token && !publico) cabeceras.Authorization = `Bearer ${token}`;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), ESPERA_MAXIMA_MS);

  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}${armarConsulta(consulta)}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      signal: controlador.signal,
    });
  } catch (error) {
    const agotado = error?.name === 'AbortError';
    throw new ErrorDeApi(
      agotado
        ? 'El servidor tardó demasiado en responder. Intenta de nuevo en unos segundos.'
        : 'No se pudo conectar con el servidor. Revisa tu conexión e intenta otra vez.',
      0
    );
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.ok) {
    if (formato === 'blob') return respuesta.blob();
    if (respuesta.status === 204) return null;
    return respuesta.json();
  }

  let datos = {};
  try {
    datos = await respuesta.json();
  } catch {
  }

  if (respuesta.status === 401 && token && !publico && alExpirarSesion) {
    alExpirarSesion(datos.mensaje);
  }

  throw new ErrorDeApi(datos.mensaje || `Error del servidor (${respuesta.status})`, respuesta.status, datos);
}
export const api = {
  captcha: () => pedir('/auth/captcha', { publico: true }),
  registro: (cuerpo) => pedir('/auth/registro', { metodo: 'POST', cuerpo, publico: true }),
  login: (cuerpo) => pedir('/auth/login', { metodo: 'POST', cuerpo, publico: true }),
  logout: (motivo) => pedir('/auth/logout', { metodo: 'POST', cuerpo: { motivo } }),
  perfil: () => pedir('/auth/perfil'),
  olvideContrasena: (cuerpo) => pedir('/auth/olvide-contrasena', { metodo: 'POST', cuerpo, publico: true }),
  restablecer: (cuerpo) => pedir('/auth/restablecer', { metodo: 'POST', cuerpo, publico: true }),
  productos: {
    menu: (categoria) => pedir('/productos', { consulta: { categoria }, publico: true }),
    gestion: (consulta) => pedir('/productos/gestion', { consulta }),
    crear: (cuerpo) => pedir('/productos', { metodo: 'POST', cuerpo }),
    editar: (id, cuerpo) => pedir(`/productos/${id}`, { metodo: 'PUT', cuerpo }),
    desactivar: (id) => pedir(`/productos/${id}`, { metodo: 'DELETE' }),
    restaurar: (id) => pedir(`/productos/${id}/restaurar`, { metodo: 'PATCH' }),
  },
  clientes: {
    listar: (consulta) => pedir('/clientes', { consulta }),
    crear: (cuerpo) => pedir('/clientes', { metodo: 'POST', cuerpo }),
    editar: (id, cuerpo) => pedir(`/clientes/${id}`, { metodo: 'PUT', cuerpo }),
    desactivar: (id) => pedir(`/clientes/${id}`, { metodo: 'DELETE' }),
    restaurar: (id) => pedir(`/clientes/${id}/restaurar`, { metodo: 'PATCH' }),
  },
  usuarios: {
    listar: (consulta) => pedir('/usuarios', { consulta }),
    editar: (id, cuerpo) => pedir(`/usuarios/${id}`, { metodo: 'PUT', cuerpo }),
    desactivar: (id) => pedir(`/usuarios/${id}`, { metodo: 'DELETE' }),
    restaurar: (id) => pedir(`/usuarios/${id}/restaurar`, { metodo: 'PATCH' }),
    desbloquear: (id) => pedir(`/usuarios/${id}/desbloquear`, { metodo: 'POST' }),
  },
  logs: {
    listar: (consulta) => pedir('/logs', { consulta }),
  },
  reportes: {
    resumen: () => pedir('/reportes/resumen'),
    estadisticas: () => pedir('/reportes/estadisticas'),
    pdf: (tipo) => pedir('/reportes/pdf', { consulta: { tipo }, formato: 'blob' }),
  },
};
