// ------reportes (solo administrador): graficos estadisticos con chart.js y descarga de pdf------
import { useState } from 'react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Cargando, ErrorCarga } from '../componentes/comunes/Cargando.jsx';
import { useAvisos } from '../hooks/useAvisos.js';
import { useDatos } from '../hooks/useDatos.js';
import { api } from '../servicios/api.js';
import { PALETA } from '../utils/constantes.js';
import { formatearFechaHora } from '../utils/formato.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

// ------opciones comunes: el eje vertical solo muestra numeros enteros------
const OPCIONES_EJES = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
};

const OPCIONES_TORTA = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom' } },
};

// ------los pdf que se pueden descargar------
const PDFS = [
  { tipo: 'general', texto: 'PDF general' },
  { tipo: 'productos', texto: 'PDF de productos' },
  { tipo: 'clientes', texto: 'PDF de clientes' },
];

// ------convierte 2026-12-13 en 13/12 para el eje del grafico------
function etiquetaDeDia(dia) {
  const [, mes, numero] = dia.split('-');
  return `${numero}/${mes}`;
}

// ------pagina de reportes------
export function Reportes() {
  const { avisar } = useAvisos();
  const [descargando, setDescargando] = useState('');
  const { datos, cargando, error, recargar } = useDatos(() => api.reportes.estadisticas(), []);

  // ------pide el pdf al backend y lo descarga en el navegador------
  async function descargarPdf(tipo) {
    setDescargando(tipo);
    try {
      const archivo = await api.reportes.pdf(tipo);
      const direccion = URL.createObjectURL(archivo);
      const enlace = document.createElement('a');
      enlace.href = direccion;
      enlace.download = `almara-reporte-${tipo}.pdf`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(direccion);
      avisar('Reporte descargado');
    } catch (falla) {
      avisar(falla.message, 'error');
    } finally {
      setDescargando('');
    }
  }

  return (
    <section className="admin-section">
      <div className="reporte-titulo">
        <div>
          <h2>Reportes y estadísticas ✿</h2>
          <p>Resumen general de la información de Almara.</p>
        </div>
      </div>

      <div className="botones-pdf">
        {PDFS.map((pdf) => (
          <button key={pdf.tipo} type="button" className="btn" disabled={Boolean(descargando)} onClick={() => descargarPdf(pdf.tipo)}>
            {descargando === pdf.tipo ? 'Generando...' : `📄 ${pdf.texto}`}
          </button>
        ))}
      </div>
      <p className="fecha-reporte">Datos consultados: {formatearFechaHora(new Date().toISOString())}</p>

      {cargando && <Cargando texto="Cargando estadísticas..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}

      {datos && (
        <>
          <div className="admin-estadisticas">
            <div className="estadistica-card"><span>🧁</span><h3>{datos.resumen.totalProductos}</h3><p>Total de productos</p></div>
            <div className="estadistica-card"><span>✿</span><h3>{datos.resumen.productosActivos}</h3><p>Productos activos</p></div>
            <div className="estadistica-card"><span>♡</span><h3>{datos.resumen.clientesActivos}</h3><p>Clientes activos</p></div>
            <div className="estadistica-card"><span>🔑</span><h3>{datos.resumen.usuariosActivos}</h3><p>Usuarios activos</p></div>
          </div>

          <div className="graficos-grid">
            <div className="grafico-tarjeta">
              <h3>Productos activos por categoría</h3>
              <div className="grafico-caja">
                <Bar
                  data={{
                    labels: datos.porCategoria.map((fila) => fila.categoria),
                    datasets: [{ label: 'Productos', data: datos.porCategoria.map((fila) => fila.total), backgroundColor: PALETA, borderRadius: 8 }],
                  }}
                  options={OPCIONES_EJES}
                />
              </div>
            </div>

            <div className="grafico-tarjeta">
              <h3>Productos activos e inactivos</h3>
              <div className="grafico-caja">
                <Doughnut
                  data={{
                    labels: ['Activos', 'Inactivos'],
                    datasets: [{ data: [datos.estadoProductos.activos, datos.estadoProductos.inactivos], backgroundColor: [PALETA[0], PALETA[1]], borderWidth: 0 }],
                  }}
                  options={OPCIONES_TORTA}
                />
              </div>
            </div>

            <div className="grafico-tarjeta completa">
              <h3>Ingresos al sistema (últimos 7 días)</h3>
              <div className="grafico-caja">
                <Line
                  data={{
                    labels: datos.ingresosPorDia.map((fila) => etiquetaDeDia(fila.dia)),
                    datasets: [
                      {
                        label: 'Ingresos',
                        data: datos.ingresosPorDia.map((fila) => fila.total),
                        borderColor: PALETA[0],
                        backgroundColor: 'rgba(217, 142, 174, 0.2)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4,
                      },
                    ],
                  }}
                  options={OPCIONES_EJES}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
