import { useEffect } from 'react';
export function ModalConfirmar({ abierto, titulo, texto, textoBoton = 'Confirmar', peligro = false, ocupado = false, alConfirmar, alCancelar }) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (evento) => {
      if (evento.key === 'Escape' && !ocupado) alCancelar();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto, ocupado, alCancelar]);

  if (!abierto) return null;

  return (
    <div className="modal-fondo" onClick={ocupado ? undefined : alCancelar}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={(evento) => evento.stopPropagation()}>
        <h3>{titulo}</h3>
        <p>{texto}</p>
        <div className="modal-botones">
          <button type="button" className="btn gris" disabled={ocupado} onClick={alCancelar}>
            Cancelar
          </button>
          <button type="button" className={`btn ${peligro ? 'peligro' : ''}`} disabled={ocupado} onClick={alConfirmar}>
            {ocupado ? 'Procesando...' : textoBoton}
          </button>
        </div>
      </div>
    </div>
  );
}
