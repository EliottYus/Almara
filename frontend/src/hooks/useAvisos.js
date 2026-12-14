// ------atajo para mostrar avisos desde cualquier componente------
import { useContext } from 'react';
import { AvisosContext } from '../contexto/AvisosContext.jsx';

// ------devuelve la funcion avisar(texto, tipo)------
export function useAvisos() {
  const contexto = useContext(AvisosContext);
  if (!contexto) throw new Error('useAvisos se usa dentro de AvisosProvider');
  return contexto;
}
