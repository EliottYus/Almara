// ------hook que espera un momento antes de actualizar un valor (para buscadores)------
import { useEffect, useState } from 'react';

// ------devuelve el valor con retraso, asi no se pide al servidor en cada tecla------
export function useRetraso(valor, milisegundos = 350) {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const espera = setTimeout(() => setRetrasado(valor), milisegundos);
    return () => clearTimeout(espera);
  }, [valor, milisegundos]);

  return retrasado;
}
