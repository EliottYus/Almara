import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { config } from '../config/entorno.js';
export function firmarJwt({ usuarioId, sesionId, rol }) {
  return jwt.sign({ uid: usuarioId, sid: sesionId, rol }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${config.jwtHoras}h`,
  });
}
export function verificarJwt(token) {
  return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
}
export function fechaExpiraSesion(desde = new Date()) {
  return new Date(desde.getTime() + config.jwtHoras * 3600 * 1000);
}
export function crearTokenRecuperacion() {
  return crypto.randomBytes(32).toString('hex');
}

// ------hash sha256 (en la base solo guardo el hash del token, nunca el token)------
export function resumenSha256(texto) {
  return crypto.createHash('sha256').update(String(texto)).digest('hex');
}
