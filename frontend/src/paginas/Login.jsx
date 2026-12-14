// ------pagina de inicio de sesion: usuario, contrasena, captcha y bloqueo por intentos------
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Campo } from '../componentes/comunes/Campo.jsx';
import { Captcha } from '../componentes/comunes/Captcha.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { formatearSegundos } from '../utils/formato.js';
import { hayErrores, limpiarTexto, validarCaptcha, validarLogin } from '../utils/validaciones.js';

// ------formulario de login (si el backend bloquea la cuenta se muestra una cuenta regresiva)------
export function Login() {
  const { usuario: usuarioActual, iniciarSesion, mensajeSesion, limpiarMensajeSesion } = useAuth();
  const navegar = useNavigate();

  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [textoCaptcha, setTextoCaptcha] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeError, setMensajeError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [bloqueadoHasta, setBloqueadoHasta] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  // ------cuenta regresiva del bloqueo, se actualiza cada segundo------
  useEffect(() => {
    if (!bloqueadoHasta) return undefined;

    // ------calcula cuantos segundos faltan y desbloquea el formulario al llegar a cero------
    const actualizar = () => {
      const restante = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
      if (restante <= 0) {
        setBloqueadoHasta(null);
        setSegundosRestantes(0);
        setMensajeError('');
      } else {
        setSegundosRestantes(restante);
      }
    };

    actualizar();
    const intervalo = setInterval(actualizar, 1000);
    return () => clearInterval(intervalo);
  }, [bloqueadoHasta]);

  // ------si ya hay sesion no tiene sentido ver el login------
  if (usuarioActual) return <Navigate to="/panel" replace />;

  // ------envia el formulario al backend------
  async function enviarFormulario(evento) {
    evento.preventDefault();
    if (bloqueadoHasta || enviando) return;

    const nuevosErrores = validarLogin({ usuario, contrasena });
    const errorCaptcha = captcha ? validarCaptcha(captcha, textoCaptcha) : null;
    if (errorCaptcha) nuevosErrores.captcha = errorCaptcha;
    setErrores(nuevosErrores);
    setMensajeError('');
    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    limpiarMensajeSesion();
    try {
      await iniciarSesion({
        usuario: limpiarTexto(usuario),
        contrasena,
        captchaId: captcha?.id,
        captchaTexto: textoCaptcha.trim(),
      });
      navegar('/panel', { replace: true });
    } catch (error) {
      if (error.estado === 423) {
        setBloqueadoHasta(Date.now() + (error.datos.segundosRestantes || 120) * 1000);
        setMensajeError('');
      } else if (error.estado === 401 && typeof error.datos.intentosRestantes === 'number') {
        const faltan = error.datos.intentosRestantes;
        setMensajeError(`${error.message}. Te ${faltan === 1 ? 'queda 1 intento' : `quedan ${faltan} intentos`}.`);
      } else {
        setMensajeError(error.message);
        setErrores(error.errores || {});
      }
      // ------despues de cada intento se borra la contrasena y se pide un captcha nuevo------
      setContrasena('');
      setTextoCaptcha('');
      setCaptcha(null);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="login-section">
      <div className="login-card">
        <h2>Bienvenido a Almara ✿</h2>
        <p>Ingresa para administrar tu pastelería</p>

        <form onSubmit={enviarFormulario} noValidate>
          {mensajeSesion && <div className="mensaje info">{mensajeSesion}</div>}

          <Campo
            etiqueta="Usuario"
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
            error={errores.usuario}
            autoComplete="username"
            maxLength={40}
          />
          <Campo
            etiqueta="Contraseña"
            tipo="password"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
            error={errores.contrasena}
            autoComplete="current-password"
            maxLength={64}
          />

          <Captcha
            captcha={captcha}
            alCargar={setCaptcha}
            texto={textoCaptcha}
            alEscribir={setTextoCaptcha}
            error={errores.captcha}
          />

          {bloqueadoHasta && (
            <div className="mensaje error">
              Acceso bloqueado por demasiados intentos fallidos. Intenta de nuevo en{' '}
              <strong>{formatearSegundos(segundosRestantes)}</strong>.
            </div>
          )}
          {mensajeError && <div className="mensaje error">{mensajeError}</div>}

          <button type="submit" className="btn" disabled={Boolean(bloqueadoHasta) || enviando}>
            {bloqueadoHasta ? 'Acceso bloqueado' : enviando ? 'Entrando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="enlaces-login">
          <Link to="/recuperar" className="volver-btn">¿Olvidaste tu contraseña?</Link>
          <Link to="/registro" className="volver-btn">Crear una cuenta de empleado</Link>
          <Link to="/" className="volver-btn">Volver a Almara</Link>
        </div>
      </div>
    </section>
  );
}
