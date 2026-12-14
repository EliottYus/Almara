// ------tokens: el jwt de la sesion y el token del enlace de recuperar contrasena------
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { config } from '../config/entorno.js';

// ------crea el jwt de sesion con el id del usuario, el id de la sesion y el rol------
export function firmarJwt({ usuarioId, sesionId, rol }) {
  return jwt.sign({ uid: usuarioId, sid: sesionId, rol }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${config.jwtHoras}h`,
  });
}

// ------revisa el jwt y devuelve su contenido (lanza error si esta mal o vencido)------
export function verificarJwt(token) {
  return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
}

// ------fecha en la que vence una sesion nueva------
export function fechaExpiraSesion(desde = new Date()) {
  return new Date(desde.getTime() + config.jwtHoras * 3600 * 1000);
}

// ------token largo y aleatorio para el enlace de recuperar contrasena------
export function crearTokenRecuperacion() {
  return crypto.randomBytes(32).toString('hex');
}

// ------hash sha256 (en la base solo guardo el hash del token, nunca el token)------
export function resumenSha256(texto) {
  return crypto.createHash('sha256').update(String(texto)).digest('hex');
}
