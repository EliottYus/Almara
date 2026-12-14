// ------validaciones de los formularios (se revisan aqui para avisar rapido, pero el backend las vuelve a revisar)------
import { CATEGORIAS, ROLES } from './constantes.js';
import { errorDeContrasena } from './contrasena.js';

const REGEX_NOMBRE = /^[\p{L}][\p{L}\p{M}' .-]{2,79}$/u;
const REGEX_USUARIO = /^[a-zA-Z0-9_.]{4,20}$/;
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\+?[0-9][0-9 -]{5,18}[0-9]$/;

// ------quita espacios de los extremos y los repetidos del medio------
export function limpiarTexto(valor) {
  return typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
}

// ------dice si el objeto de errores trae algo------
export function hayErrores(errores) {
  return Object.keys(errores).length > 0;
}

// ------revisa un correo------
function correoValido(correo) {
  return REGEX_CORREO.test(correo) && correo.length <= 120;
}

// ------revisa un telefono: de 7 a 15 digitos------
function telefonoValido(telefono) {
  const digitos = telefono.replace(/\D/g, '').length;
  return REGEX_TELEFONO.test(telefono) && digitos >= 7 && digitos <= 15;
}

// ------captcha: obligatorio si esta activo------
export function validarCaptcha(captcha, texto) {
  if (captcha.activo && !String(texto).trim()) return 'Escribe el texto de la imagen';
  return null;
}

// ------formulario de login------
export function validarLogin(campos) {
  const errores = {};
  if (!limpiarTexto(campos.usuario)) errores.usuario = 'Escribe tu usuario';
  if (!campos.contrasena) errores.contrasena = 'Escribe tu contraseña';
  return errores;
}

// ------formulario de registro------
export function validarRegistro(campos) {
  const errores = {};
  if (!REGEX_NOMBRE.test(limpiarTexto(campos.nombre))) errores.nombre = 'Escribe tu nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!REGEX_USUARIO.test(limpiarTexto(campos.usuario))) errores.usuario = 'De 4 a 20 caracteres: letras, números, punto o guion bajo';
  if (!correoValido(limpiarTexto(campos.correo).toLowerCase())) errores.correo = 'Escribe un correo válido';
  const errorClave = errorDeContrasena(campos.contrasena);
  if (errorClave) errores.contrasena = errorClave;
  if (campos.confirmar !== campos.contrasena) errores.confirmar = 'Las contraseñas no coinciden';
  return errores;
}

// ------formulario de recuperar contrasena------
export function validarRecuperacion(campos) {
  const errores = {};
  if (!correoValido(limpiarTexto(campos.correo).toLowerCase())) errores.correo = 'Escribe un correo válido';
  return errores;
}

// ------formulario de contrasena nueva------
export function validarNuevaClave(campos) {
  const errores = {};
  const errorClave = errorDeContrasena(campos.contrasena);
  if (errorClave) errores.contrasena = errorClave;
  if (campos.confirmar !== campos.contrasena) errores.confirmar = 'Las contraseñas no coinciden';
  return errores;
}

// ------formulario de producto------
export function validarProducto(campos) {
  const errores = {};
  const nombre = limpiarTexto(campos.nombre);
  const descripcion = limpiarTexto(campos.descripcion);
  const precio = Number(String(campos.precio).replace(',', '.'));
  const imagen = limpiarTexto(campos.imagenUrl);

  if (nombre.length < 3 || nombre.length > 80) errores.nombre = 'El nombre debe tener entre 3 y 80 caracteres';
  if (!CATEGORIAS.includes(campos.categoria)) errores.categoria = 'Elige una categoría';
  if (!Number.isFinite(precio) || precio <= 0 || precio > 9999.99) errores.precio = 'El precio debe ser mayor a 0 y menor a 10000';
  else if (Number(precio.toFixed(2)) !== precio) errores.precio = 'El precio solo puede tener 2 decimales';
  if (descripcion.length < 5 || descripcion.length > 200) errores.descripcion = 'La descripción debe tener entre 5 y 200 caracteres';
  if (imagen) {
    let buena = imagen.length <= 300;
    try {
      buena = buena && ['http:', 'https:'].includes(new URL(imagen).protocol);
    } catch {
      buena = false;
    }
    if (!buena) errores.imagenUrl = 'Escribe una URL válida que empiece con http o https';
  }
  return errores;
}

// ------formulario de cliente------
export function validarCliente(campos) {
  const errores = {};
  const correo = limpiarTexto(campos.correo).toLowerCase();
  if (!REGEX_NOMBRE.test(limpiarTexto(campos.nombre))) errores.nombre = 'Escribe el nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!telefonoValido(limpiarTexto(campos.telefono))) errores.telefono = 'Escribe un teléfono válido (de 7 a 15 dígitos)';
  if (correo && !correoValido(correo)) errores.correo = 'Escribe un correo válido o déjalo vacío';
  return errores;
}

// ------formulario de edicion de usuario (administrador)------
export function validarUsuario(campos) {
  const errores = {};
  if (!REGEX_NOMBRE.test(limpiarTexto(campos.nombre))) errores.nombre = 'Escribe el nombre completo (solo letras, de 3 a 80 caracteres)';
  if (!correoValido(limpiarTexto(campos.correo).toLowerCase())) errores.correo = 'Escribe un correo válido';
  if (!Object.values(ROLES).includes(campos.rol)) errores.rol = 'Elige un rol';
  return errores;
}
