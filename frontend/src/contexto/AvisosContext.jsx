import { createContext, useCallback, useMemo, useRef, useState } from 'react';

export const AvisosContext = createContext(null);
const SEGUNDOS_AVISO = 5;
export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const contador = useRef(0);
  const cerrarAviso = useCallback((id) => {
    setAvisos((lista) => lista.filter((aviso) => aviso.id !== id));
  }, []);
  const avisar = useCallback(
    (texto, tipo = 'ok') => {
      contador.current += 1;
      const id = contador.current;
      setAvisos((lista) => [...lista.slice(-3), { id, texto, tipo }]);
      setTimeout(() => cerrarAviso(id), SEGUNDOS_AVISO * 1000);
    },
    [cerrarAviso]
  );
  const valor = useMemo(() => ({ avisar }), [avisar]);

  return (
    <AvisosContext.Provider value={valor}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`aviso ${aviso.tipo}`}>
            <span>{aviso.texto}</span>
            <button type="button" aria-label="Cerrar aviso" onClick={() => cerrarAviso(aviso.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </AvisosContext.Provider>
  );
}
