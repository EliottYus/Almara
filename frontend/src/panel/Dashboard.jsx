// ------inicio del panel: tarjetas con los numeros principales------
import { Cargando, ErrorCarga } from '../componentes/comunes/Cargando.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useDatos } from '../hooks/useDatos.js';
import { api } from '../servicios/api.js';

// ------una tarjeta con icono, numero y texto------
function Tarjeta({ icono, numero, texto }) {
  return (
    <div className="estadistica-card">
      <span>{icono}</span>
      <h3>{numero}</h3>
      <p>{texto}</p>
    </div>
  );
}

// ------pide el resumen al backend y lo dibuja------
export function Dashboard() {
  const { usuario, esAdmin } = useAuth();
  const { datos: resumen, cargando, error, recargar } = useDatos(() => api.reportes.resumen(), []);

  return (
    <>
      <h2>Panel de control ✿</h2>
      <p className="admin-descripcion">Bienvenido/a, {usuario.nombre}.</p>

      {cargando && <Cargando texto="Cargando el resumen..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}

      {resumen && (
        <div className="admin-estadisticas">
          <Tarjeta icono="✿" numero={resumen.totalProductos} texto="Total de productos" />
          <Tarjeta icono="♡" numero={resumen.productosActivos} texto="Productos activos" />
          <Tarjeta icono="☁" numero={resumen.productosInactivos} texto="Productos inactivos" />
          <Tarjeta icono="👥" numero={resumen.clientesActivos} texto="Clientes activos" />
        </div>
      )}

      <h3>Tu espacio de trabajo</h3>
      <p>Usa el menú para administrar los productos y clientes de Almara.</p>
      {!esAdmin && (
        <p className="aviso-permisos">
          Tu cuenta de empleado puede ver, agregar y editar productos y clientes, y desactivar clientes. No puede desactivar productos ni ver reportes, usuarios o la actividad del sistema.
        </p>
      )}
    </>
  );
}
