// ------conexion a postgres: un pool y dos funciones para hacer consultas------
import pg from 'pg';
import { config } from './entorno.js';

const { Pool, types } = pg;

// ------postgres devuelve bigint y numeric como texto, aqui los paso a numero------
types.setTypeParser(20, (valor) => parseInt(valor, 10));
types.setTypeParser(1700, (valor) => parseFloat(valor));

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.dbSsl ? { rejectUnauthorized: false } : undefined,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 20000,
});

// ------si una conexion inactiva se cae (neon las duerme) solo avisamos, no se cierra la api------
pool.on('error', (error) => {
  console.error('[base de datos] conexion inactiva con error:', error.message);
});

// ------ejecuta una consulta con parametros ($1, $2...) para evitar inyeccion sql------
export function consultar(sql, parametros = []) {
  return pool.query(sql, parametros);
}

// ------ejecuta varias consultas juntas: si una falla se deshace todo------
export async function conTransaccion(trabajo) {
  const cliente = await pool.connect();
  try {
    await cliente.query('begin');
    const resultado = await trabajo(cliente);
    await cliente.query('commit');
    return resultado;
  } catch (error) {
    try {
      await cliente.query('rollback');
    } catch {
      // ------si el rollback tambien falla ya no hay nada mas que hacer------
    }
    throw error;
  } finally {
    cliente.release();
  }
}

// ------cierra todas las conexiones (se usa al apagar el servidor)------
export async function cerrarPool() {
  await pool.end();
}
