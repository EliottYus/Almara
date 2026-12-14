// ------controlador de clientes: crud con eliminacion logica (columna activo)------
import { consultar } from '../config/baseDatos.js';
import { ErrorApi } from '../utils/errores.js';
import { hayErrores, leerBusqueda, leerEstado, leerId, validarCliente } from '../utils/validaciones.js';
import { cambiarEstadoRegistro } from '../utils/estadoRegistros.js';

// ------columnas que se devuelven siempre------
const COLUMNAS = `id, nombre, telefono, correo, activo, creado_en as "creadoEn", actualizado_en as "actualizadoEn"`;

// ------lee el :id de la url o corta con 400------
function exigirId(req) {
  const id = leerId(req.params.id);
  if (!id) throw new ErrorApi(400, 'El id del cliente no es válido');
  return id;
}

// ------get /clientes: lista con filtro de estado y buscador------
export async function listarClientes(req, res) {
  const activo = leerEstado(req.query.estado);
  const busqueda = leerBusqueda(req.query.q);
  const { rows } = await consultar(
    `select ${COLUMNAS} from clientes
      where ($1::boolean is null or activo = $1)
        and ($2::text is null or nombre ilike $2 or telefono ilike $2 or correo ilike $2)
      order by activo desc, nombre`,
    [activo, busqueda],
  );
  res.json(rows);
}

// ------post /clientes: registra un cliente nuevo------
export async function crearCliente(req, res) {
  const { errores, valores } = validarCliente(req.body ?? {});
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const { rows } = await consultar(
    `insert into clientes (nombre, telefono, correo, creado_por)
     values ($1, $2, $3, $4)
     returning ${COLUMNAS}`,
    [valores.nombre, valores.telefono, valores.correo, req.usuario.id],
  );
  res.status(201).json(rows[0]);
}

// ------put /clientes/:id: edita un cliente------
export async function editarCliente(req, res) {
  const id = exigirId(req);
  const { errores, valores } = validarCliente(req.body ?? {});
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const { rows } = await consultar(
    `update clientes set nombre = $1, telefono = $2, correo = $3, actualizado_en = $4
      where id = $5
      returning ${COLUMNAS}`,
    [valores.nombre, valores.telefono, valores.correo, new Date(), id],
  );
  if (rows.length === 0) throw new ErrorApi(404, 'No existe ese cliente');
  res.json(rows[0]);
}

// ------delete /clientes/:id: eliminacion logica (activo = false)------
export async function desactivarCliente(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('clientes', id, false);
  if (!cambio) throw new ErrorApi(404, 'El cliente no existe o ya estaba desactivado');
  res.json({ mensaje: 'Cliente desactivado' });
}

// ------patch /clientes/:id/restaurar: vuelve a activar al cliente------
export async function restaurarCliente(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('clientes', id, true);
  if (!cambio) throw new ErrorApi(404, 'El cliente no existe o ya estaba activo');
  res.json({ mensaje: 'Cliente reactivado' });
}
