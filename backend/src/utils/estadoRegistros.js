import { consultar } from '../config/baseDatos.js';

const TABLAS_PERMITIDAS = new Set(['productos', 'clientes', 'usuarios']);
export async function cambiarEstadoRegistro(tabla, id, activo) {
  if (!TABLAS_PERMITIDAS.has(tabla)) throw new Error(`tabla no permitida: ${tabla}`);
  const { rows } = await consultar(
    `update ${tabla} set activo = $1, actualizado_en = $2 where id = $3 and activo = $4 returning id`,
    [activo, new Date(), id, !activo],
  );
  return rows.length > 0;
}
