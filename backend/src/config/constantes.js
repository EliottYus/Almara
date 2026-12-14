// ------archivo de constantes que usa todo el backend------

// ------categorias del menu (tienen que ser las mismas que en el frontend)------
export const CATEGORIAS = ['Pasteles', 'Postres', 'Bebidas', 'Especiales'];

// ------roles que existen en el sistema------
export const ROLES = Object.freeze({
  ADMIN: 'administrador',
  EMPLEADO: 'empleado',
});

// ------tipos de evento que se guardan en el log de acceso------
export const EVENTOS = Object.freeze({
  INGRESO: 'INGRESO',
  SALIDA: 'SALIDA',
  FALLIDO: 'INTENTO_FALLIDO',
  BLOQUEO: 'BLOQUEO',
  RECUPERACION: 'RECUPERACION',
  CAMBIO_CLAVE: 'CAMBIO_CONTRASENA',
});

// ------zona horaria de bolivia (no tiene horario de verano)------
export const ZONA_HORARIA = 'America/La_Paz';
export const DESFASE_ZONA = '-04:00';
