import { consultar } from '../config/baseDatos.js';
import { CATEGORIAS } from '../config/constantes.js';
import { ErrorApi } from '../utils/errores.js';
import { hayErrores, leerBusqueda, leerEstado, leerId, validarProducto } from '../utils/validaciones.js';
import { cambiarEstadoRegistro } from '../utils/estadoRegistros.js';
const COLUMNAS = `id, nombre, categoria, precio, descripcion, imagen_url as "imagenUrl",
  activo, creado_en as "creadoEn", actualizado_en as "actualizadoEn"`;
function exigirId(req) {
  const id = leerId(req.params.id);
  if (!id) throw new ErrorApi(400, 'El id del producto no es válido');
  return id;
}
export async function listarPublicos(req, res) {
  const categoria = CATEGORIAS.includes(req.query.categoria) ? req.query.categoria : null;
  const { rows } = await consultar(
    `select ${COLUMNAS} from productos
      where activo = true and ($1::text is null or categoria = $1)
      order by categoria, nombre`,
    [categoria],
  );
  res.json(rows);
}
export async function listarGestion(req, res) {
  const activo = leerEstado(req.query.estado);
  const categoria = CATEGORIAS.includes(req.query.categoria) ? req.query.categoria : null;
  const busqueda = leerBusqueda(req.query.q);
  const { rows } = await consultar(
    `select ${COLUMNAS} from productos
      where ($1::boolean is null or activo = $1)
        and ($2::text is null or categoria = $2)
        and ($3::text is null or nombre ilike $3 or descripcion ilike $3)
      order by activo desc, categoria, nombre`,
    [activo, categoria, busqueda],
  );
  res.json(rows);
}
export async function crearProducto(req, res) {
  const { errores, valores } = validarProducto(req.body ?? {});
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const { rows } = await consultar(
    `insert into productos (nombre, categoria, precio, descripcion, imagen_url, creado_por)
     values ($1, $2, $3, $4, $5, $6)
     returning ${COLUMNAS}`,
    [valores.nombre, valores.categoria, valores.precio, valores.descripcion, valores.imagenUrl, req.usuario.id],
  );
  res.status(201).json(rows[0]);
}
export async function editarProducto(req, res) {
  const id = exigirId(req);
  const { errores, valores } = validarProducto(req.body ?? {});
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const { rows } = await consultar(
    `update productos
        set nombre = $1, categoria = $2, precio = $3, descripcion = $4, imagen_url = $5, actualizado_en = $6
      where id = $7
      returning ${COLUMNAS}`,
    [valores.nombre, valores.categoria, valores.precio, valores.descripcion, valores.imagenUrl, new Date(), id],
  );
  if (rows.length === 0) throw new ErrorApi(404, 'No existe ese producto');
  res.json(rows[0]);
}
export async function desactivarProducto(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('productos', id, false);
  if (!cambio) throw new ErrorApi(404, 'El producto no existe o ya estaba desactivado');
  res.json({ mensaje: 'Producto desactivado, ya no aparece en el menú' });
}
export async function restaurarProducto(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('productos', id, true);
  if (!cambio) throw new ErrorApi(404, 'El producto no existe o ya estaba activo');
  res.json({ mensaje: 'Producto reactivado, vuelve a aparecer en el menú' });
}
