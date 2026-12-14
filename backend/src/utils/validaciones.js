// ------validaciones de todos los campos que entran a la api (el frontend tiene otras parecidas, pero estas son las que mandan)------
import { CATEGORIAS, ROLES, DESFASE_ZONA } from '../config/constantes.js';
import { evaluarContrasena } from './seguridadContrasena.js';

const REGEX_NOMBRE = /^[\p{L}][\p{L}\p{M}' .-]{2,79}$/u;
const REGEX_USUARIO = /^[a-zA-Z0-9_.]{4,20}$/;
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\+?[0-9][0-9 -]{5,18}[0-9]$/;
const REGEX_TOKEN = /^[a-f0-9]{64}$/;

// ------dice si el objeto de errores trae algo------
export function hayErrores(errores) {
  return Object.keys(errores).length > 0;
}

// ------quita espacios de los extremos y los repetidos del medio------
export function limpiarTexto(valor) {
  return typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
}

// ------revisa un correo (devuelve true si esta bien)------
export function correoValido(correo) {
  return REGEX_CORREO.test(correo) && correo.length <= 120;
}

// ------revisa un telefono: de 7 a 15 digitos, se permite + espacios y guion------
export function telefonoValido(telefono) {
  const digitos = telefono.replace(/\D/g, '').length;
  return REGEX_TELEFONO.test(telefono) && digitos >= 7 && digitos <= 15;
}

// ------revisa la contrasena nueva y devuelve el mensaje de error (o null si esta bien)------
export function errorDeContrasena(contrasena) {
  if (typeof contrasena !== 'string' || contrasena.length === 0) return 'Escribe una contraseña';
  if (contrasena.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (contrasena.length > 64) return 'La contraseña no puede pasar de 64 caracteres';
  const resultado = evaluarContrasena(contrasena);
  if (resultado.nivel === 'debil') return `Tu contraseña es débil: ${resultado.faltantes.join(', ')}`;
  return null;
}

// ------valida el formulario de registro------
export function validarRegistro(datos = {}) {
  const errores = {};
  const valores = {
    nombre: limpiarTexto(datos.nombre),
    usuario: limpiarTexto(datos.usuario),
    correo: limpiarTexto(datos.correo).toLowerCase(),
    contrasena: typeof datos.contrasena === 'string' ? datos.contrasena : '',
  };
  if (!REGEX_NOMBRE.test(valores.nombre)) errores.nombre = 'Escribe tu nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!REGEX_USUARIO.test(valores.usuario)) errores.usuario = 'El usuario debe tener de 4 a 20 caracteres (letras, números, punto o guion bajo)';
  if (!correoValido(valores.correo)) errores.correo = 'Escribe un correo válido';
  const errorClave = errorDeContrasena(valores.contrasena);
  if (errorClave) errores.contrasena = errorClave;
  if (typeof datos.confirmar === 'string' && datos.confirmar !== valores.contrasena) errores.confirmar = 'Las contraseñas no coinciden';
  return { errores, valores };
}

// ------valida lo minimo del login (no se revisa la fuerza porque solo se compara)------
export function validarLogin(datos = {}) {
  const errores = {};
  const valores = {
    usuario: limpiarTexto(datos.usuario).slice(0, 40),
    contrasena: typeof datos.contrasena === 'string' ? datos.contrasena : '',
  };
  if (!valores.usuario) errores.usuario = 'Escribe tu usuario';
  if (!valores.contrasena) errores.contrasena = 'Escribe tu contraseña';
  else if (valores.contrasena.length > 100) errores.contrasena = 'La contraseña es demasiado larga';
  return { errores, valores };
}

// ------valida el correo del formulario de recuperar contrasena------
export function validarRecuperacion(datos = {}) {
  const errores = {};
  const valores = { correo: limpiarTexto(datos.correo).toLowerCase() };
  if (!correoValido(valores.correo)) errores.correo = 'Escribe un correo válido';
  return { errores, valores };
}

// ------valida el token del enlace y la contrasena nueva------
export function validarRestablecer(datos = {}) {
  const errores = {};
  const valores = {
    token: typeof datos.token === 'string' ? datos.token.trim() : '',
    contrasena: typeof datos.contrasena === 'string' ? datos.contrasena : '',
  };
  if (!REGEX_TOKEN.test(valores.token)) errores.token = 'El enlace no es válido';
  const errorClave = errorDeContrasena(valores.contrasena);
  if (errorClave) errores.contrasena = errorClave;
  if (typeof datos.confirmar === 'string' && datos.confirmar !== valores.contrasena) errores.confirmar = 'Las contraseñas no coinciden';
  return { errores, valores };
}

// ------valida un producto del menu------
export function validarProducto(datos = {}) {
  const errores = {};
  const precio = typeof datos.precio === 'number' ? datos.precio : Number(String(datos.precio ?? '').replace(',', '.'));
  const valores = {
    nombre: limpiarTexto(datos.nombre),
    categoria: limpiarTexto(datos.categoria),
    precio,
    descripcion: limpiarTexto(datos.descripcion),
    imagenUrl: limpiarTexto(datos.imagenUrl),
  };
  if (valores.nombre.length < 3 || valores.nombre.length > 80) errores.nombre = 'El nombre debe tener entre 3 y 80 caracteres';
  if (!CATEGORIAS.includes(valores.categoria)) errores.categoria = 'Elige una categoría válida';
  if (!Number.isFinite(precio) || precio <= 0 || precio > 9999.99) errores.precio = 'El precio debe ser mayor a 0 y menor a 10000';
  else if (Number(precio.toFixed(2)) !== precio) errores.precio = 'El precio solo puede tener 2 decimales';
  if (valores.descripcion.length < 5 || valores.descripcion.length > 200) errores.descripcion = 'La descripción debe tener entre 5 y 200 caracteres';
  if (valores.imagenUrl) {
    let urlBuena = valores.imagenUrl.length <= 300;
    try {
      const direccion = new URL(valores.imagenUrl);
      urlBuena = urlBuena && ['http:', 'https:'].includes(direccion.protocol);
    } catch {
      urlBuena = false;
    }
    if (!urlBuena) errores.imagenUrl = 'Escribe una URL válida que empiece con http o https (máximo 300 caracteres)';
  }
  valores.imagenUrl = valores.imagenUrl || null;
  return { errores, valores };
}

// ------valida un cliente (el correo es opcional)------
export function validarCliente(datos = {}) {
  const errores = {};
  const valores = {
    nombre: limpiarTexto(datos.nombre),
    telefono: limpiarTexto(datos.telefono),
    correo: limpiarTexto(datos.correo).toLowerCase(),
  };
  if (!REGEX_NOMBRE.test(valores.nombre)) errores.nombre = 'Escribe el nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!telefonoValido(valores.telefono)) errores.telefono = 'Escribe un teléfono válido (de 7 a 15 dígitos)';
  if (valores.correo && !correoValido(valores.correo)) errores.correo = 'Escribe un correo válido o déjalo vacío';
  valores.correo = valores.correo || null;
  return { errores, valores };
}

// ------valida lo que el administrador puede cambiar de un usuario------
export function validarEdicionUsuario(datos = {}) {
  const errores = {};
  const valores = {
    nombre: limpiarTexto(datos.nombre),
    correo: limpiarTexto(datos.correo).toLowerCase(),
    rol: limpiarTexto(datos.rol),
  };
  if (!REGEX_NOMBRE.test(valores.nombre)) errores.nombre = 'Escribe el nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!correoValido(valores.correo)) errores.correo = 'Escribe un correo válido';
  if (!Object.values(ROLES).includes(valores.rol)) errores.rol = 'Elige un rol válido';
  return { errores, valores };
}

// ------convierte el id de la url a numero (null si no sirve)------
export function leerId(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 && numero < 2147483647 ? numero : null;
}

// ------filtro de estado: activos (por defecto), inactivos o todos------
export function leerEstado(valor) {
  if (valor === 'inactivos') return false;
  if (valor === 'todos') return null;
  return true;
}

// ------prepara el texto de busqueda para usarlo con ilike------
export function leerBusqueda(valor) {
  const texto = limpiarTexto(typeof valor === 'string' ? valor : '').slice(0, 60);
  if (!texto) return null;
  return `%${texto.replace(/[\\%_]/g, '\\$&')}%`;
}

// ------convierte una fecha yyyy-mm-dd (hora de bolivia) en un date------
export function leerFecha(valor, finDeDia = false) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const fecha = new Date(`${valor}T${finDeDia ? '23:59:59.999' : '00:00:00.000'}${DESFASE_ZONA}`);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

// ------lee pagina y limite de la url con topes para que nadie pida 1 millon de filas------
export function leerPaginacion(consulta = {}) {
  const limite = Math.min(Math.max(parseInt(consulta.limite, 10) || 20, 1), 100);
  const pagina = Math.max(parseInt(consulta.pagina, 10) || 1, 1);
  return { limite, pagina, desplazamiento: (pagina - 1) * limite };
}
