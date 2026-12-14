import { useCallback, useEffect, useRef, useState } from 'react';
export function useDatos(cargador, dependencias = [], valorInicial = null) {
  const [datos, setDatos] = useState(valorInicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const cargadorActual = useRef(cargador);
  cargadorActual.current = cargador;

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError('');
    cargadorActual
      .current()
      .then((resultado) => {
        if (vigente) setDatos(resultado);
      })
      .catch((falla) => {
        if (vigente) setError(falla.message || 'No se pudo cargar la información');
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [...dependencias, version]);
  const recargar = useCallback(() => setVersion((numero) => numero + 1), []);

  return { datos, cargando, error, recargar, setDatos };
}
