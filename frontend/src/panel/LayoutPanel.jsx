import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { NOMBRE_ROL } from '../utils/constantes.js';
function claseMenu({ isActive }) {
  return isActive ? 'menu-admin activo' : 'menu-admin';
}
export function LayoutPanel() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [saliendo, setSaliendo] = useState(false);
  async function salir() {
    setSaliendo(true);
    await cerrarSesion('manual');
    navegar('/', { replace: true });
  }

  return (
    <div className="admin-panel">
      <div className="admin-header admin-ancho">
        <div>
          <h1>Panel de Almara ✿</h1>
          <p>
            Hola, {usuario.nombre} · {NOMBRE_ROL[usuario.rol] || usuario.rol}
          </p>
        </div>
        <div className="admin-header-acciones">
          <Link to="/" className="btn gris">Ver página</Link>
          <button type="button" className="btn" onClick={salir} disabled={saliendo}>
            {saliendo ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </div>

      <div className="admin-layout admin-ancho">
        <aside className="admin-sidebar">
          <h2>Almara ♡</h2>
          <p>{NOMBRE_ROL[usuario.rol]}</p>
          <NavLink to="/panel" end className={claseMenu}>🏠 Inicio</NavLink>
          <NavLink to="/panel/productos" className={claseMenu}>🧁 Productos</NavLink>
          <NavLink to="/panel/clientes" className={claseMenu}>👥 Clientes</NavLink>
          {esAdmin && <NavLink to="/panel/usuarios" className={claseMenu}>🔑 Usuarios</NavLink>}
          {esAdmin && <NavLink to="/panel/reportes" className={claseMenu}>📊 Reportes</NavLink>}
          {esAdmin && <NavLink to="/panel/actividad" className={claseMenu}>🕒 Actividad</NavLink>}
        </aside>

        <main className="admin-contenido">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
