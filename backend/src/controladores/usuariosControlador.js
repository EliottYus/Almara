// ------controlador de usuarios (solo administrador): editar rol, activar o desactivar y desbloquear------
import { consultar } from '../config/baseDatos.js';
import { ROLES } from '../config/constantes.js';
import { ErrorApi } from '../utils/errores.js';
import { hayErrores, leerBusqueda, leerEstado, leerId, validarEdicionUsuario } from '../utils/validaciones.js';
import { cambiarEstadoRegistro } from '../utils/estadoRegistros.js';
import { cerrarSesionesDeUsuario } from '../utils/sesiones.js';
import { claveDeUsuario, limpiarIntentos } from '../utils/bloqueo.js';
import { segundosDeBloqueo } from '../utils/calculoBloqueo.js';

// ------lee el :id de la url o corta con 400------
function exigirId(req) {
  const id = leerId(req.params.id);
  if (!id) throw new ErrorApi(400, 'El id del usuario no es válido');
  return id;
}

// ------dice si queda otro administrador activo ademas del que se quiere tocar------
async function haySuplenteAdmin(idExcluido) {
  const { rows } = await consultar(
    'select count(*)::int as total from usuarios where rol = $1 and activo = true and id <> $2',
    [ROLES.ADMIN, idExcluido],
  );
  return rows[0].total > 0;
}

// ------busca un usuario por id (o 404)------
async function buscarUsuario(id) {
  const { rows } = await consultar('select id, nombre, usuario, correo, rol, activo from usuarios where id = $1', [id]);
  if (rows.length === 0) throw new ErrorApi(404, 'No existe ese usuario');
  return rows[0];
}

// ------get /usuarios: lista con estado, buscador y si esta bloqueado por intentos------
export async function listarUsuarios(req, res) {
  const activo = leerEstado(req.query.estado);
  const busqueda = leerBusqueda(req.query.q);
  const { rows } = await consultar(
    `select u.id, u.nombre, u.usuario, u.correo, u.rol, u.activo, u.creado_en as "creadoEn",
            i.bloqueado_hasta as "bloqueadoHasta"
       from usuarios u
       left join intentos_login i on i.clave = lower(u.usuario)
      where ($1::boolean is null or u.activo = $1)
        and ($2::text is null or u.nombre ilike $2 or u.usuario ilike $2 or u.correo ilike $2)
      order by u.activo desc, u.nombre`,
    [activo, busqueda],
  );
  const ahora = new Date();
  res.json(
    rows.map(({ bloqueadoHasta, ...usuario }) => {
      const segundos = segundosDeBloqueo(bloqueadoHasta, ahora);
      return { ...usuario, bloqueado: segundos > 0, segundosBloqueo: segundos };
    }),
  );
}

// ------put /usuarios/:id: cambia nombre, correo o rol------
export async function editarUsuario(req, res) {
  const id = exigirId(req);
  const { errores, valores } = validarEdicionUsuario(req.body ?? {});
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const actual = await buscarUsuario(id);
  const dejaDeSerAdmin = actual.rol === ROLES.ADMIN && valores.rol !== ROLES.ADMIN;
  if (dejaDeSerAdmin && (id === req.usuario.id || !(await haySuplenteAdmin(id)))) {
    throw new ErrorApi(409, 'Debe quedar al menos un administrador activo, no se puede quitar este rol');
  }

  try {
    const { rows } = await consultar(
      `update usuarios set nombre = $1, correo = $2, rol = $3, actualizado_en = $4
        where id = $5
        returning id, nombre, usuario, correo, rol, activo`,
      [valores.nombre, valores.correo, valores.rol, new Date(), id],
    );
    res.json(rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      throw new ErrorApi(409, 'Ese correo ya está registrado', { errores: { correo: 'Ese correo ya está registrado' } });
    }
    throw error;
  }
}

// ------delete /usuarios/:id: eliminacion logica, ademas cierra sus sesiones abiertas------
export async function desactivarUsuario(req, res) {
  const id = exigirId(req);
  if (id === req.usuario.id) throw new ErrorApi(409, 'No puedes desactivar tu propia cuenta');

  const actual = await buscarUsuario(id);
  if (actual.rol === ROLES.ADMIN && !(await haySuplenteAdmin(id))) {
    throw new ErrorApi(409, 'Debe quedar al menos un administrador activo');
  }
  const cambio = await cambiarEstadoRegistro('usuarios', id, false);
  if (!cambio) throw new ErrorApi(404, 'El usuario ya estaba desactivado');
  await cerrarSesionesDeUsuario(id);
  res.json({ mensaje: 'Usuario desactivado, ya no puede iniciar sesión' });
}

// ------patch /usuarios/:id/restaurar: vuelve a activar la cuenta------
export async function restaurarUsuario(req, res) {
  const id = exigirId(req);
  const cambio = await cambiarEstadoRegistro('usuarios', id, true);
  if (!cambio) throw new ErrorApi(404, 'El usuario no existe o ya estaba activo');
  res.json({ mensaje: 'Usuario reactivado' });
}

// ------post /usuarios/:id/desbloquear: borra los intentos fallidos para que pueda entrar ya------
export async function desbloquearUsuario(req, res) {
  const id = exigirId(req);
  const usuario = await buscarUsuario(id);
  await limpiarIntentos(claveDeUsuario(usuario.usuario));
  res.json({ mensaje: 'Usuario desbloqueado' });
}
