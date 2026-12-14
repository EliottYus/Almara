// ------captcha de imagen: pide la imagen al backend y deja escribir el texto------
import { useCallback, useEffect } from 'react';
import { api } from '../../servicios/api.js';
import { Campo } from './Campo.jsx';

// ------el formulario guarda el captcha, si lo pone en null se pide uno nuevo------
export function Captcha({ captcha, alCargar, texto, alEscribir, error }) {
  // ------pide un captcha nuevo y lo entrega al formulario------
  const cargar = useCallback(async () => {
    try {
      const respuesta = await api.captcha();
      alCargar(respuesta);
    } catch {
      alCargar({ activo: true, id: '', svg: '', fallo: true });
    }
  }, [alCargar]);

  // ------la primera vez se carga solo------
  useEffect(() => {
    if (captcha === null) cargar();
  }, [captcha, cargar]);

  if (captcha === null) return <div className="cargando"><span className="rueda" /> Cargando verificación...</div>;
  if (!captcha.activo) return null;

  return (
    <div className="captcha-caja">
      <div className="captcha-imagen">
        {captcha.svg ? (
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(captcha.svg)}`} alt="Texto de verificación" />
        ) : (
          <span className="campo-ayuda">No se pudo cargar la imagen</span>
        )}
        <button type="button" className="captcha-recargar" onClick={cargar}>
          ↻ Otra imagen
        </button>
      </div>
      <Campo
        etiqueta="Escribe el texto de la imagen"
        value={texto}
        onChange={(evento) => alEscribir(evento.target.value)}
        error={error}
        autoComplete="off"
        autoCapitalize="off"
        maxLength={10}
      />
    </div>
  );
}
