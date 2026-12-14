// ------protege las rutas del panel: sin sesion va al login, sin permiso va al inicio del panel------
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { Cargando } from './Cargando.jsx';

// ------roles: lista de roles que pueden entrar (vacia = cualquier usuario con sesion)------
export function RutaProtegida({ roles = [] }) {
  const { usuario, cargando } = useAuth();

  if (cargando) return <Cargando texto="Verificando tu sesión..." />;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles.length > 0 && !roles.includes(usuario.rol)) return <Navigate to="/panel" replace />;
  return <Outlet />;
}
