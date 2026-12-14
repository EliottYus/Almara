// ------pagina para pedir el enlace de recuperacion de contrasena------
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Campo } from '../componentes/comunes/Campo.jsx';
import { Captcha } from '../componentes/comunes/Captcha.jsx';
import { api } from '../servicios/api.js';
import { hayErrores, limpiarTexto, validarCaptcha, validarRecuperacion } from '../utils/validaciones.js';

// ------el usuario escribe su correo y el backend le manda un enlace de un solo uso------
export function Recuperar() {
  const [correo, setCorreo] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [textoCaptcha, setTextoCaptcha] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeError, setMensajeError] = useState('');
  const [respuesta, setRespuesta] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // ------pide el enlace al backend------
  async function enviarFormulario(evento) {
    evento.preventDefault();
    if (enviando) return;

    const nuevosErrores = validarRecuperacion({ correo });
    const errorCaptcha = captcha ? validarCaptcha(captcha, textoCaptcha) : null;
    if (errorCaptcha) nuevosErrores.captcha = errorCaptcha;
    setErrores(nuevosErrores);
    setMensajeError('');
    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    try {
      const resultado = await api.olvideContrasena({
        correo: limpiarTexto(correo).toLowerCase(),
        captchaId: captcha?.id,
        captchaTexto: textoCaptcha.trim(),
      });
      setRespuesta(resultado);
    } catch (error) {
      setMensajeError(error.message);
      setErrores(error.errores || {});
      setCaptcha(null);
      setTextoCaptcha('');
    } finally {
      setEnviando(false);
    }
  }

  if (respuesta) {
    return (
      <section className="login-section">
        <div className="login-card">
          <h2>Revisa tu correo ♡</h2>
          <div className="mensaje ok">{respuesta.mensaje}</div>
          {respuesta.enlaceDemo && (
            <div className="mensaje info" style={{ marginTop: 12 }}>
              Modo demostración: <a href={respuesta.enlaceDemo}>abrir el enlace de recuperación</a>
            </div>
          )}
          <div className="enlaces-login">
            <Link to="/login" className="volver-btn">Volver al inicio de sesión</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="login-section">
      <div className="login-card">
        <h2>Recuperar contraseña ♡</h2>
        <p>Ingresa tu correo electrónico para continuar.</p>

        <form onSubmit={enviarFormulario} noValidate>
          <Campo
            etiqueta="Correo electrónico"
            tipo="email"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            error={errores.correo}
            autoComplete="email"
            maxLength={120}
          />

          <Captcha
            captcha={captcha}
            alCargar={setCaptcha}
            texto={textoCaptcha}
            alEscribir={setTextoCaptcha}
            error={errores.captcha}
          />

          {mensajeError && <div className="mensaje error">{mensajeError}</div>}

          <button type="submit" className="btn" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>

        <div className="enlaces-login">
          <Link to="/login" className="volver-btn">Volver al inicio de sesión</Link>
        </div>
      </div>
    </section>
  );
}
