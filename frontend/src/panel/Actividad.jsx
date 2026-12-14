// ------registro de actividad (solo administrador): usuario, ip, evento, navegador y fecha/hora------
import { useState } from 'react';
import { Campo, CampoSelect } from '../componentes/comunes/Campo.jsx';
import { Cargando, ErrorCarga, Vacio } from '../componentes/comunes/Cargando.jsx';
import { useDatos } from '../hooks/useDatos.js';
import { useRetraso } from '../hooks/useRetraso.js';
import { api } from '../servicios/api.js';
import { EVENTOS } from '../utils/constantes.js';
import { formatearFechaHora } from '../utils/formato.js';

const POR_PAGINA = 15;

// ------busca el texto y el color de un evento------
function datosDeEvento(valor) {
  return EVENTOS.find((evento) => evento.valor === valor) || { texto: valor, clase: 'rol' };
}

// ------pagina del historial de accesos (solo se puede leer, no se borra)------
export function Actividad() {
  const [usuario, setUsuario] = useState('');
  const [evento, setEvento] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [pagina, setPagina] = useState(1);

  const usuarioRetrasado = useRetraso(usuario);
  const { datos, cargando, error, recargar } = useDatos(
    () => api.logs.listar({ usuario: usuarioRetrasado.trim(), evento, desde, hasta, pagina, limite: POR_PAGINA }),
    [usuarioRetrasado, evento, desde, hasta, pagina]
  );

  // ------cambia un filtro y vuelve a la primera pagina------
  function cambiarFiltro(poner, valor) {
    poner(valor);
    setPagina(1);
  }

  const registros = datos?.datos || [];

  return (
    <section className="admin-section">
      <h2>Registro de actividad ✿</h2>
      <p>Historial de ingresos, salidas e intentos fallidos. Este registro no se puede borrar ni editar.</p>

      <div className="filtros">
        <Campo
          etiqueta="Usuario"
          placeholder="Buscar usuario"
          value={usuario}
          onChange={(e) => cambiarFiltro(setUsuario, e.target.value)}
        />
        <CampoSelect
          etiqueta="Evento"
          value={evento}
          onChange={(e) => cambiarFiltro(setEvento, e.target.value)}
          opciones={[{ valor: '', texto: 'Todos' }, ...EVENTOS.map((item) => ({ valor: item.valor, texto: item.texto }))]}
        />
        <Campo etiqueta="Desde" tipo="date" value={desde} onChange={(e) => cambiarFiltro(setDesde, e.target.value)} />
        <Campo etiqueta="Hasta" tipo="date" value={hasta} onChange={(e) => cambiarFiltro(setHasta, e.target.value)} />
      </div>

      {cargando && <Cargando texto="Cargando registros..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}
      {!cargando && !error && registros.length === 0 && <Vacio texto="No hay registros con estos filtros." />}

      {registros.length > 0 && (
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Evento</th>
                <th>IP</th>
                <th>Navegador</th>
                <th>Fecha y hora</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((registro) => {
                const info = datosDeEvento(registro.evento);
                return (
                  <tr key={registro.id}>
                    <td><strong>{registro.usuario}</strong></td>
                    <td><span className={`insignia ${info.clase}`}>{info.texto}</span></td>
                    <td>{registro.ip || '-'}</td>
                    <td className="celda-navegador">{registro.navegador || '-'}</td>
                    <td>{formatearFechaHora(registro.fechaHora)}</td>
                    <td className="celda-navegador">{registro.detalle || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {datos && (
        <div className="paginacion">
          <button type="button" className="btn chico gris" disabled={pagina <= 1 || cargando} onClick={() => setPagina(pagina - 1)}>
            ← Anterior
          </button>
          <span>
            Página {datos.pagina} de {datos.paginas} ({datos.total} registros)
          </span>
          <button type="button" className="btn chico gris" disabled={pagina >= datos.paginas || cargando} onClick={() => setPagina(pagina + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </section>
  );
}
