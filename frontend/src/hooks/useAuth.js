// ------atajo para leer la sesion desde cualquier componente------
import { useContext } from 'react';
import { AuthContext } from '../contexto/AuthContext.jsx';

// ------devuelve usuario, esadmin, iniciarsesion y cerrarsesion------
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth se usa dentro de AuthProvider');
  return contexto;
}
