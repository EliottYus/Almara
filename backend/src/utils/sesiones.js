// ------sesiones: cada login crea una fila y el logout (o el vencimiento) la cierra------
import crypto from 'node:crypto';
import { consultar } from '../config/baseDatos.js';
import { EVENTOS } from '../config/constantes.js';
import { fechaExpiraSesion } from './tokens.js';
import { registrarEvento } from './bitacora.js';

// ------crea una sesion nueva y devuelve su id------
export async function crearSesion({ usuarioId, ip, navegador }) {
  const id = crypto.randomUUID();
  const ahora = new Date();
  await consultar(
    'insert into sesiones (id, usuario_id, ip, navegador, creada_en, expira_en) values ($1, $2, $3, $4, $5, $6)',
    [id, usuarioId, ip, navegador, ahora, fechaExpiraSesion(ahora)],
  );
  return id;
}

// ------cierra una sesion (devuelve true si estaba abierta)------
export async function cerrarSesionPorId(sesionId) {
  const { rows } = await consultar(
    'update sesiones set cerrada_en = $1 where id = $2 and cerrada_en is null returning id',
    [new Date(), sesionId],
  );
  return rows.length > 0;
}

// ------cierra todas las sesiones abiertas de un usuario (al desactivarlo o cambiar su clave)------
export async function cerrarSesionesDeUsuario(usuarioId) {
  await consultar('update sesiones set cerrada_en = $1 where usuario_id = $2 and cerrada_en is null', [new Date(), usuarioId]);
}

// ------cierra las sesiones vencidas y deja el evento salida con la hora en que vencieron------
export async function cerrarSesionesVencidas() {
  const { rows } = await consultar(
    `update sesiones s
        set cerrada_en = s.expira_en
       from usuarios u
      where u.id = s.usuario_id and s.cerrada_en is null and s.expira_en <= $1
  returning s.usuario_id, u.usuario, s.expira_en, s.ip, s.navegador`,
    [new Date()],
  );
  for (const fila of rows) {
    await registrarEvento({
      usuarioId: fila.usuario_id,
      usuario: fila.usuario,
      evento: EVENTOS.SALIDA,
      ip: fila.ip,
      navegador: fila.navegador,
      detalle: 'la sesión venció sin cerrar sesión',
      fecha: fila.expira_en,
    });
  }
  return rows.length;
}
