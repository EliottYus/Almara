// ------bitacora: guarda cada evento de acceso (ingreso, salida, fallos) en la tabla logs_acceso------
import { consultar } from '../config/baseDatos.js';

// ------guarda un evento, si falla solo avisa en consola para no tumbar el login------
export async function registrarEvento({
  usuarioId = null,
  usuario,
  evento,
  ip = null,
  navegador = null,
  agente = null,
  detalle = null,
  fecha = new Date(),
}) {
  try {
    await consultar(
      `insert into logs_acceso (usuario_id, usuario, evento, ip, navegador, agente, detalle, fecha_hora)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [usuarioId, String(usuario || 'desconocido').slice(0, 40), evento, ip, navegador, agente, detalle, fecha],
    );
  } catch (error) {
    console.error('[bitacora] no se pudo guardar el evento:', error.message);
  }
}
