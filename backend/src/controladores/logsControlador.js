// ------controlador del log de acceso (solo administrador, no se puede borrar ni editar)------
import { consultar } from '../config/baseDatos.js';
import { EVENTOS } from '../config/constantes.js';
import { leerBusqueda, leerFecha, leerPaginacion } from '../utils/validaciones.js';

// ------get /logs: ingresos, salidas y fallos con filtros por usuario, evento y fechas, con paginas------
export async function listarLogs(req, res) {
  const usuario = leerBusqueda(req.query.usuario);
  const evento = Object.values(EVENTOS).includes(req.query.evento) ? req.query.evento : null;
  const desde = leerFecha(req.query.desde, false);
  const hasta = leerFecha(req.query.hasta, true);
  const { limite, pagina, desplazamiento } = leerPaginacion(req.query);

  const condiciones = `
    where ($1::text is null or usuario ilike $1)
      and ($2::text is null or evento = $2)
      and ($3::timestamptz is null or fecha_hora >= $3)
      and ($4::timestamptz is null or fecha_hora <= $4)`;
  const filtros = [usuario, evento, desde, hasta];

  const conteo = await consultar(`select count(*)::int as total from logs_acceso ${condiciones}`, filtros);
  const { rows } = await consultar(
    `select id, usuario, evento, ip, navegador, detalle, fecha_hora as "fechaHora"
       from logs_acceso ${condiciones}
      order by fecha_hora desc, id desc
      limit $5 offset $6`,
    [...filtros, limite, desplazamiento],
  );

  const total = conteo.rows[0].total;
  res.json({ datos: rows, total, pagina, limite, paginas: Math.max(1, Math.ceil(total / limite)) });
}
