import { useEffect, useState } from 'react';
export function useRetraso(valor, milisegundos = 350) {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const espera = setTimeout(() => setRetrasado(valor), milisegundos);
    return () => clearTimeout(espera);
  }, [valor, milisegundos]);

  return retrasado;
}
