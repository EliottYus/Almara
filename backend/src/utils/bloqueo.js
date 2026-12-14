// ------bloqueo por intentos fallidos de login (guarda el contador en la tabla intentos_login)------
import { consultar } from '../config/baseDatos.js';
import { config } from '../config/entorno.js';
import { calcularFallo, segundosDeBloqueo } from './calculoBloqueo.js';

// ------la clave es el usuario en minusculas, exista o no, asi no se nota cuales usuarios existen------
export function claveDeUsuario(usuario) {
  return String(usuario).trim().toLowerCase().slice(0, 40);
}

// ------dice si el usuario esta bloqueado ahora y cuantos segundos faltan------
export async function obtenerBloqueo(clave) {
  const { rows } = await consultar('select intentos, bloqueado_hasta from intentos_login where clave = $1', [clave]);
  const segundos = segundosDeBloqueo(rows[0] && rows[0].bloqueado_hasta);
  return { bloqueado: segundos > 0, segundosRestantes: segundos };
}

// ------suma un intento fallido y bloquea si llego al maximo------
export async function registrarFallo(clave) {
  const ahora = new Date();
  const { rows } = await consultar('select intentos, bloqueado_hasta from intentos_login where clave = $1', [clave]);
  const nuevo = calcularFallo(rows[0], ahora, config.maxIntentosLogin, config.minutosBloqueo);

  await consultar(
    `insert into intentos_login (clave, intentos, bloqueado_hasta, actualizado_en)
     values ($1, $2, $3, $4)
     on conflict (clave) do update
       set intentos = excluded.intentos,
           bloqueado_hasta = excluded.bloqueado_hasta,
           actualizado_en = excluded.actualizado_en`,
    [clave, nuevo.intentos, nuevo.bloqueadoHasta, ahora],
  );

  const segundos = segundosDeBloqueo(nuevo.bloqueadoHasta, ahora);
  return {
    intentos: nuevo.intentos,
    bloqueado: segundos > 0,
    segundosRestantes: segundos,
    intentosRestantes: Math.max(config.maxIntentosLogin - nuevo.intentos, 0),
  };
}

// ------borra el contador (cuando entra bien, cambia la contrasena o el admin lo desbloquea)------
export async function limpiarIntentos(clave) {
  await consultar('delete from intentos_login where clave = $1', [clave]);
}
