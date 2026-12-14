// ------controlador de autenticacion: registro, login (captcha + bloqueo), logout, perfil y recuperar contrasena------
import { config } from '../config/entorno.js';
import { consultar, conTransaccion } from '../config/baseDatos.js';
import { EVENTOS, ROLES } from '../config/constantes.js';
import { ErrorApi } from '../utils/errores.js';
import {
  hayErrores,
  validarLogin,
  validarRecuperacion,
  validarRegistro,
  validarRestablecer,
} from '../utils/validaciones.js';
import { evaluarContrasena } from '../utils/seguridadContrasena.js';
import { cifrarContrasena, compararContrasena, obtenerHashFalso } from '../utils/cifrado.js';
import { crearCaptcha, verificarCaptcha } from '../utils/captcha.js';
import { crearTokenRecuperacion, firmarJwt, resumenSha256 } from '../utils/tokens.js';
import { claveDeUsuario, limpiarIntentos, obtenerBloqueo, registrarFallo } from '../utils/bloqueo.js';
import { cerrarSesionPorId, crearSesion } from '../utils/sesiones.js';
import { registrarEvento } from '../utils/bitacora.js';
import { datosCliente } from '../utils/navegador.js';
import { enviarCorreoRecuperacion } from '../utils/correo.js';

// ------revisa el captcha, si esta mal corta con error 400 (cada captcha sirve una sola vez)------
function exigirCaptcha(datos) {
  if (!config.captchaActivo) return;
  if (!verificarCaptcha(datos.captchaId, datos.captchaTexto)) {
    throw new ErrorApi(400, 'El texto de la imagen no coincide, prueba con la imagen nueva', {
      errores: { captcha: 'Texto incorrecto o vencido' },
    });
  }
}

// ------arma el error 423 con los segundos que faltan para poder entrar otra vez------
function errorBloqueado(segundos) {
  return new ErrorApi(423, `Demasiados intentos fallidos. Intenta de nuevo en ${segundos} segundos`, {
    segundosRestantes: segundos,
  });
}

// ------get /auth/captcha: entrega la imagen svg y el id para validarla despues------
export async function obtenerCaptcha(req, res) {
  res.set('Cache-Control', 'no-store');
  if (!config.captchaActivo) return res.json({ activo: false });
  const { id, svg } = crearCaptcha();
  return res.json({ activo: true, id, svg });
}

// ------post /auth/registro: crea un empleado nuevo (contrasena revisada y encriptada)------
export async function registrarUsuario(req, res) {
  const datos = req.body ?? {};
  const { errores, valores } = validarRegistro(datos);
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });
  exigirCaptcha(datos);

  const nivel = evaluarContrasena(valores.contrasena).nivel;
  const hash = await cifrarContrasena(valores.contrasena);
  const activo = !config.registroRequiereAprobacion;

  try {
    await consultar(
      `insert into usuarios (nombre, usuario, correo, contrasena_hash, rol, activo)
       values ($1, $2, $3, $4, $5, $6)`,
      [valores.nombre, valores.usuario, valores.correo, hash, ROLES.EMPLEADO, activo],
    );
  } catch (error) {
    // ------23505 es el codigo de postgres para "ya existe", el nombre del indice dice cual campo se repite------
    if (error.code === '23505') {
      const campo = String(error.constraint || '').includes('correo') ? 'correo' : 'usuario';
      throw new ErrorApi(409, `Ese ${campo} ya está registrado`, { errores: { [campo]: `Ese ${campo} ya está registrado` } });
    }
    throw error;
  }

  return res.status(201).json({
    mensaje: activo
      ? 'Cuenta creada correctamente, ya puedes iniciar sesión'
      : 'Cuenta creada, un administrador debe activarla antes de que puedas entrar',
    nivelContrasena: nivel,
    requiereAprobacion: !activo,
  });
}

// ------post /auth/login: valida captcha, bloqueo, contrasena y abre la sesion------
export async function iniciarSesion(req, res) {
  const datos = req.body ?? {};
  const { errores, valores } = validarLogin(datos);
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });
  exigirCaptcha(datos);

  const cliente = datosCliente(req);
  const clave = claveDeUsuario(valores.usuario);

  // ------si ya esta bloqueado ni siquiera se revisa la contrasena------
  const bloqueo = await obtenerBloqueo(clave);
  if (bloqueo.bloqueado) throw errorBloqueado(bloqueo.segundosRestantes);

  const { rows } = await consultar(
    'select id, nombre, usuario, correo, rol, activo, contrasena_hash from usuarios where lower(usuario) = $1',
    [clave],
  );
  const usuario = rows[0];

  // ------si el usuario no existe igual se compara contra un hash falso para tardar lo mismo------
  const hashParaComparar = usuario ? usuario.contrasena_hash : await obtenerHashFalso();
  const coincide = await compararContrasena(valores.contrasena, hashParaComparar);

  if (!usuario || !coincide) {
    const fallo = await registrarFallo(clave);
    await registrarEvento({
      usuarioId: usuario ? usuario.id : null,
      usuario: valores.usuario,
      evento: EVENTOS.FALLIDO,
      ...cliente,
      detalle: `intento ${fallo.intentos} de ${config.maxIntentosLogin}`,
    });
    if (fallo.bloqueado) {
      await registrarEvento({
        usuarioId: usuario ? usuario.id : null,
        usuario: valores.usuario,
        evento: EVENTOS.BLOQUEO,
        ...cliente,
        detalle: `bloqueado por ${config.minutosBloqueo} minutos`,
      });
      throw errorBloqueado(fallo.segundosRestantes);
    }
    throw new ErrorApi(401, 'Usuario o contraseña incorrectos', { intentosRestantes: fallo.intentosRestantes });
  }

  if (!usuario.activo) {
    throw new ErrorApi(403, 'Tu cuenta está desactivada o pendiente de aprobación. Habla con el administrador.');
  }

  // ------entro bien: se borra el contador, se abre la sesion y se anota el ingreso------
  await limpiarIntentos(clave);
  const sesionId = await crearSesion({ usuarioId: usuario.id, ip: cliente.ip, navegador: cliente.navegador });
  const token = firmarJwt({ usuarioId: usuario.id, sesionId, rol: usuario.rol });
  await registrarEvento({ usuarioId: usuario.id, usuario: usuario.usuario, evento: EVENTOS.INGRESO, ...cliente });

  return res.json({
    token,
    usuario: { id: usuario.id, nombre: usuario.nombre, usuario: usuario.usuario, correo: usuario.correo, rol: usuario.rol },
  });
}

// ------post /auth/logout: cierra la sesion y anota la salida------
export async function cerrarSesion(req, res) {
  await cerrarSesionPorId(req.sesionId);
  const porInactividad = req.body && req.body.motivo === 'inactividad';
  await registrarEvento({
    usuarioId: req.usuario.id,
    usuario: req.usuario.usuario,
    evento: EVENTOS.SALIDA,
    ...datosCliente(req),
    detalle: porInactividad ? 'sesión cerrada por inactividad' : 'cierre de sesión manual',
  });
  res.json({ mensaje: 'Sesión cerrada' });
}

// ------get /auth/perfil: devuelve el usuario dueno del token------
export async function verPerfil(req, res) {
  res.json(req.usuario);
}

// ------post /auth/olvide-contrasena: crea un token de un solo uso y manda el enlace por correo------
export async function olvideContrasena(req, res) {
  const datos = req.body ?? {};
  const { errores, valores } = validarRecuperacion(datos);
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });
  exigirCaptcha(datos);

  // ------siempre se responde lo mismo exista o no el correo, para no revelar quien tiene cuenta------
  const respuesta = {
    mensaje: 'Si el correo está registrado, te enviamos un enlace para cambiar tu contraseña. Revisa tu bandeja de entrada.',
  };

  const { rows } = await consultar('select id, nombre, usuario, activo from usuarios where lower(correo) = $1', [valores.correo]);
  const usuario = rows[0];
  if (!usuario || !usuario.activo) return res.json(respuesta);

  // ------maximo 3 enlaces por hora para que nadie llene el correo de otra persona------
  const recientes = await consultar(
    'select count(*)::int as total from tokens_recuperacion where usuario_id = $1 and creado_en > $2',
    [usuario.id, new Date(Date.now() - 60 * 60 * 1000)],
  );
  if (recientes.rows[0].total >= 3) return res.json(respuesta);

  const token = crearTokenRecuperacion();
  await consultar(
    'insert into tokens_recuperacion (usuario_id, token_hash, expira_en) values ($1, $2, $3)',
    [usuario.id, resumenSha256(token), new Date(Date.now() + config.minutosTokenRecuperacion * 60 * 1000)],
  );

  // ------con hashrouter el enlace lleva el # antes de la ruta------
  const enlace = `${config.frontendUrl}/#/restablecer?token=${token}`;
  enviarCorreoRecuperacion({ para: valores.correo, nombre: usuario.nombre, enlace }).catch((error) => {
    console.error('[correo] no se pudo enviar el enlace de recuperacion:', error.message);
  });
  await registrarEvento({
    usuarioId: usuario.id,
    usuario: usuario.usuario,
    evento: EVENTOS.RECUPERACION,
    ...datosCliente(req),
    detalle: 'se pidió un enlace para cambiar la contraseña',
  });

  if (config.mostrarEnlaceRecuperacion) respuesta.enlaceDemo = enlace;
  return res.json(respuesta);
}

// ------post /auth/restablecer: cambia la contrasena usando el token del correo------
export async function restablecerContrasena(req, res) {
  const datos = req.body ?? {};
  const { errores, valores } = validarRestablecer(datos);
  if (hayErrores(errores)) throw new ErrorApi(422, 'Revisa los campos del formulario', { errores });

  const ahora = new Date();
  const hash = await cifrarContrasena(valores.contrasena);

  // ------todo en una transaccion: si algo falla no queda a medias------
  const usuario = await conTransaccion(async (db) => {
    const token = await db.query(
      'update tokens_recuperacion set usado = true where token_hash = $1 and usado = false and expira_en > $2 returning usuario_id',
      [resumenSha256(valores.token), ahora],
    );
    if (token.rows.length === 0) {
      throw new ErrorApi(400, 'El enlace no es válido o ya venció. Pide uno nuevo.', { errores: { token: 'Enlace inválido o vencido' } });
    }
    const usuarioId = token.rows[0].usuario_id;
    const encontrado = await db.query('select id, usuario, activo from usuarios where id = $1', [usuarioId]);
    if (!encontrado.rows[0] || !encontrado.rows[0].activo) {
      throw new ErrorApi(400, 'Esta cuenta no está activa, habla con el administrador');
    }
    await db.query('update usuarios set contrasena_hash = $1, actualizado_en = $2 where id = $3', [hash, ahora, usuarioId]);
    await db.query('update tokens_recuperacion set usado = true where usuario_id = $1 and usado = false', [usuarioId]);
    await db.query('update sesiones set cerrada_en = $1 where usuario_id = $2 and cerrada_en is null', [ahora, usuarioId]);
    await db.query('delete from intentos_login where clave = $1', [claveDeUsuario(encontrado.rows[0].usuario)]);
    return encontrado.rows[0];
  });

  await registrarEvento({
    usuarioId: usuario.id,
    usuario: usuario.usuario,
    evento: EVENTOS.CAMBIO_CLAVE,
    ...datosCliente(req),
    detalle: 'contraseña cambiada con enlace de recuperación, se cerraron las otras sesiones',
  });
  res.json({ mensaje: 'Tu contraseña se cambió correctamente. Ya puedes iniciar sesión.' });
}
