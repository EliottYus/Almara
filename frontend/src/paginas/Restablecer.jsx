// ------pagina donde se escribe la contrasena nueva (llega con ?token= desde el correo)------
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Campo } from '../componentes/comunes/Campo.jsx';
import { MedidorContrasena } from '../componentes/comunes/MedidorContrasena.jsx';
import { api } from '../servicios/api.js';
import { hayErrores, validarNuevaClave } from '../utils/validaciones.js';

// ------cambia la contrasena usando el token del enlace------
export function Restablecer() {
  const [parametros] = useSearchParams();
  const token = parametros.get('token') || '';

  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeError, setMensajeError] = useState('');
  const [listo, setListo] = useState('');
  const [enviando, setEnviando] = useState(false);

  // ------envia la contrasena nueva al backend------
  async function enviarFormulario(evento) {
    evento.preventDefault();
    if (enviando) return;

    const nuevosErrores = validarNuevaClave({ contrasena, confirmar });
    setErrores(nuevosErrores);
    setMensajeError('');
    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    try {
      const respuesta = await api.restablecer({ token, contrasena, confirmar });
      setListo(respuesta.mensaje);
    } catch (error) {
      setMensajeError(error.message);
      setErrores(error.errores || {});
    } finally {
      setEnviando(false);
    }
  }

  if (!token) {
    return (
      <section className="login-section">
        <div className="login-card">
          <h2>Enlace incompleto</h2>
          <div className="mensaje error">Este enlace no trae el código necesario. Pide uno nuevo.</div>
          <div className="enlaces-login">
            <Link to="/recuperar" className="volver-btn">Pedir un enlace nuevo</Link>
          </div>
        </div>
      </section>
    );
  }

  if (listo) {
    return (
      <section className="login-section">
        <div className="login-card">
          <h2>¡Listo! ♡</h2>
          <div className="mensaje ok">{listo}</div>
          <div className="enlaces-login">
            <Link to="/login" className="btn ancho">Ir a iniciar sesión</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="login-section">
      <div className="login-card ancha">
        <h2>Nueva contraseña ✿</h2>
        <p>Elige una contraseña intermedia o fuerte.</p>

        <form onSubmit={enviarFormulario} noValidate>
          <Campo
            etiqueta="Contraseña nueva"
            tipo="password"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
            error={errores.contrasena}
            autoComplete="new-password"
            maxLength={64}
          />
          <MedidorContrasena contrasena={contrasena} />
          <Campo
            etiqueta="Repite la contraseña"
            tipo="password"
            value={confirmar}
            onChange={(evento) => setConfirmar(evento.target.value)}
            error={errores.confirmar}
            autoComplete="new-password"
            maxLength={64}
          />

          {mensajeError && <div className="mensaje error">{mensajeError}</div>}

          <button type="submit" className="btn" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Cambiar contraseña'}
          </button>
        </form>

        <div className="enlaces-login">
          <Link to="/login" className="volver-btn">Volver al inicio de sesión</Link>
        </div>
      </div>
    </section>
  );
}
