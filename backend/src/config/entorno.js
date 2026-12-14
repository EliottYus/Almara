// ------aqui se lee el archivo .env y se arma un solo objeto config para todo el backend------
import 'dotenv/config';

// ------lee un numero del .env y si no existe usa el que le doy por defecto------
function leerNumero(nombre, porDefecto) {
  const valor = Number(process.env[nombre]);
  return Number.isFinite(valor) && process.env[nombre] !== '' && process.env[nombre] !== undefined ? valor : porDefecto;
}

// ------lee un true o false del .env------
function leerBooleano(nombre, porDefecto) {
  const valor = process.env[nombre];
  if (valor === undefined || valor === '') return porDefecto;
  return ['true', '1', 'si'].includes(String(valor).toLowerCase());
}

// ------lee una lista separada por comas (para los origenes de cors)------
function leerLista(nombre, porDefecto) {
  const lista = String(process.env[nombre] || '')
    .split(',')
    .map((texto) => texto.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return lista.length ? lista : porDefecto;
}

export const config = Object.freeze({
  produccion: process.env.NODE_ENV === 'production',
  puerto: leerNumero('PORT', 4000),

  databaseUrl: process.env.DATABASE_URL || '',
  dbSsl: leerBooleano('DB_SSL', false),

  jwtSecret: process.env.JWT_SECRET || '',
  jwtHoras: leerNumero('JWT_HORAS', 2),

  corsOrigenes: leerLista('CORS_ORIGENES', ['http://localhost:5173']),
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  trustProxy: leerNumero('TRUST_PROXY', 0),

  maxIntentosLogin: leerNumero('MAX_INTENTOS_LOGIN', 3),
  minutosBloqueo: leerNumero('MINUTOS_BLOQUEO', 2),
  captchaActivo: leerBooleano('CAPTCHA_ACTIVO', true),
  registroRequiereAprobacion: leerBooleano('REGISTRO_REQUIERE_APROBACION', false),

  minutosTokenRecuperacion: leerNumero('MINUTOS_TOKEN_RECUPERACION', 15),
  mostrarEnlaceRecuperacion: leerBooleano('MOSTRAR_ENLACE_RECUPERACION', false),

  admin: {
    usuario: process.env.ADMIN_USUARIO || 'admin',
    nombre: process.env.ADMIN_NOMBRE || 'Administrador de Almara',
    correo: process.env.ADMIN_CORREO || 'admin@almara.com',
    contrasena: process.env.ADMIN_CONTRASENA || '',
  },
  sembrarProductos: leerBooleano('SEMBRAR_PRODUCTOS_DEMO', true),

  correo: {
    remitente: process.env.CORREO_REMITENTE || '',
    nombre: process.env.CORREO_NOMBRE || 'Almara',
    brevoKey: process.env.BREVO_API_KEY || '',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPuerto: leerNumero('SMTP_PUERTO', 587),
    smtpUsuario: process.env.SMTP_USUARIO || '',
    smtpClave: process.env.SMTP_CLAVE || '',
  },
});

// ------revisa que lo indispensable este en el .env y si falta algo corta con un mensaje claro------
export function validarConfiguracion() {
  const faltan = [];
  if (!config.databaseUrl) faltan.push('DATABASE_URL');
  if (config.jwtSecret.length < 32) faltan.push('JWT_SECRET (minimo 32 caracteres)');
  if (!config.admin.contrasena) faltan.push('ADMIN_CONTRASENA');
  if (faltan.length > 0) {
    throw new Error(`falta configurar en el archivo .env: ${faltan.join(', ')}`);
  }
}
