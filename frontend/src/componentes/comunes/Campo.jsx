// ------campos de formulario con etiqueta, ayuda y mensaje de error------
import { useId, useState } from 'react';

// ------input normal (si es de contrasena trae el boton para ver u ocultar)------
export function Campo({ etiqueta, error, ayuda, tipo = 'text', className = '', ...resto }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const esClave = tipo === 'password';

  return (
    <div className={`campo ${error ? 'con-error' : ''} ${className}`}>
      {etiqueta && <label htmlFor={id}>{etiqueta}</label>}
      <div className={esClave ? 'campo-clave' : undefined}>
        <input
          id={id}
          type={esClave && visible ? 'text' : tipo}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...resto}
        />
        {esClave && (
          <button type="button" className="ver-clave" onClick={() => setVisible((valor) => !valor)}>
            {visible ? 'Ocultar' : 'Ver'}
          </button>
        )}
      </div>
      {ayuda && !error && <span className="campo-ayuda">{ayuda}</span>}
      {error && (
        <span id={`${id}-error`} className="campo-error">
          {error}
        </span>
      )}
    </div>
  );
}

// ------lista desplegable con la misma apariencia------
export function CampoSelect({ etiqueta, error, opciones, className = '', ...resto }) {
  const id = useId();

  return (
    <div className={`campo ${error ? 'con-error' : ''} ${className}`}>
      {etiqueta && <label htmlFor={id}>{etiqueta}</label>}
      <select id={id} aria-invalid={Boolean(error)} {...resto}>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.texto}
          </option>
        ))}
      </select>
      {error && <span className="campo-error">{error}</span>}
    </div>
  );
}
