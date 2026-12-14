// ------eliminacion logica: en vez de borrar la fila solo se cambia la columna activo------
import { consultar } from '../config/baseDatos.js';

const TABLAS_PERMITIDAS = new Set(['productos', 'clientes', 'usuarios']);

// ------pone activo = true o false en un registro (devuelve false si no existe o ya estaba asi)------
export async function cambiarEstadoRegistro(tabla, id, activo) {
  if (!TABLAS_PERMITIDAS.has(tabla)) throw new Error(`tabla no permitida: ${tabla}`);
  const { rows } = await consultar(
    `update ${tabla} set activo = $1, actualizado_en = $2 where id = $3 and activo = $4 returning id`,
    [activo, new Date(), id, !activo],
  );
  return rows.length > 0;
}
