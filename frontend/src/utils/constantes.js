// ------constantes del frontend (tienen que coincidir con las del backend)------

// ------categorias del menu------
export const CATEGORIAS = ['Pasteles', 'Postres', 'Bebidas', 'Especiales'];

// ------roles del sistema------
export const ROLES = { ADMIN: 'administrador', EMPLEADO: 'empleado' };

// ------como se muestra cada rol------
export const NOMBRE_ROL = { administrador: 'Administrador', empleado: 'Empleado' };

// ------eventos del log de acceso: texto que se muestra y color de la insignia------
export const EVENTOS = [
  { valor: 'INGRESO', texto: 'Ingreso', clase: 'ok' },
  { valor: 'SALIDA', texto: 'Salida', clase: 'rol' },
  { valor: 'INTENTO_FALLIDO', texto: 'Intento fallido', clase: 'off' },
  { valor: 'BLOQUEO', texto: 'Bloqueo', clase: 'off' },
  { valor: 'RECUPERACION', texto: 'Recuperación', clase: 'aviso' },
  { valor: 'CAMBIO_CONTRASENA', texto: 'Cambio de contraseña', clase: 'aviso' },
];

// ------colores del grafico (los mismos rosados y lilas del diseno)------
export const PALETA = ['#d98eae', '#cbb7df', '#edb8cd', '#b9a2d3', '#e7a4bd', '#9c6f82'];
