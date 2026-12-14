// ------controlador de productos del menu: crud con eliminacion logica (columna activo)------
import { consultar } from '../config/baseDatos.js';
import { CATEGORIAS } from '../config/constantes.js';
import { ErrorApi } from '../utils/errores.js';
import { hayErrores, leerBusqueda, leerEstado, leerId, validarProducto } from '../utils/validaciones.js';
import { cambiarEstadoRegistro } from '../utils/estadoRegistros.js';

// ------columnas que se devuelven siempre (en camelcase para el frontend)------
const COLUMNAS = `id, nombre, categoria, precio, descripcion, imagen_url as "imagenUrl",
  activo, creado_en as "creadoEn", actualizado_en as "actualizadoEn"`;

// ------lee el :id de la url o corta con 400------
function exigirId(req) {
  const id = leerId(req.params.id);
  if (!id) throw new ErrorApi(400, 'El id del producto no es válido');
  return id;
}

// ------get /productos: menu publico, solo muestra los activos------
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

// ------get /productos/gestion: lista para el panel, con filtro de activos, inactivos o todos------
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

// ------post /productos: agrega un producto nuevo al menu------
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

// ------put /productos/:id: edita los datos de un producto------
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

// ------delete /productos/:id: eliminacion logica (solo pone activo = false, la fila sigue en la base)------
export async function desactivarProducto(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('productos', id, false);
  if (!cambio) throw new ErrorApi(404, 'El producto no existe o ya estaba desactivado');
  res.json({ mensaje: 'Producto desactivado, ya no aparece en el menú' });
}

// ------patch /productos/:id/restaurar: vuelve a poner activo = true------
export async function restaurarProducto(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('productos', id, true);
  if (!cambio) throw new ErrorApi(404, 'El producto no existe o ya estaba activo');
  res.json({ mensaje: 'Producto reactivado, vuelve a aparecer en el menú' });
}
