// ------pagina para crear una cuenta de empleado (con medidor de contrasena y captcha)------
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Campo } from '../componentes/comunes/Campo.jsx';
import { Captcha } from '../componentes/comunes/Captcha.jsx';
import { MedidorContrasena } from '../componentes/comunes/MedidorContrasena.jsx';
import { api } from '../servicios/api.js';
import { hayErrores, limpiarTexto, validarCaptcha, validarRegistro } from '../utils/validaciones.js';

const FORMULARIO_VACIO = { nombre: '', usuario: '', correo: '', contrasena: '', confirmar: '' };

// ------formulario de registro: la contrasena debil no se acepta------
export function Registro() {
  const [campos, setCampos] = useState(FORMULARIO_VACIO);
  const [captcha, setCaptcha] = useState(null);
  const [textoCaptcha, setTextoCaptcha] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeError, setMensajeError] = useState('');
  const [resultado, setResultado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // ------guarda lo que se escribe en un campo y borra su error------
  function cambiarCampo(nombre, valor) {
    setCampos((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setErrores((anteriores) => ({ ...anteriores, [nombre]: undefined }));
  }

  // ------envia el registro al backend------
  async function enviarFormulario(evento) {
    evento.preventDefault();
    if (enviando) return;

    const nuevosErrores = validarRegistro(campos);
    const errorCaptcha = captcha ? validarCaptcha(captcha, textoCaptcha) : null;
    if (errorCaptcha) nuevosErrores.captcha = errorCaptcha;
    setErrores(nuevosErrores);
    setMensajeError('');
    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    try {
      const respuesta = await api.registro({
        nombre: limpiarTexto(campos.nombre),
        usuario: limpiarTexto(campos.usuario),
        correo: limpiarTexto(campos.correo).toLowerCase(),
        contrasena: campos.contrasena,
        confirmar: campos.confirmar,
        captchaId: captcha?.id,
        captchaTexto: textoCaptcha.trim(),
      });
      setResultado(respuesta);
    } catch (error) {
      setMensajeError(error.message);
      setErrores(error.errores || {});
      setCaptcha(null);
      setTextoCaptcha('');
    } finally {
      setEnviando(false);
    }
  }

  if (resultado) {
    return (
      <section className="login-section">
        <div className="login-card">
          <h2>¡Cuenta creada! ♡</h2>
          <p>{resultado.mensaje}</p>
          <Link to="/login" className="btn ancho">Ir a iniciar sesión</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="login-section">
      <div className="login-card ancha">
        <h2>Crear cuenta de empleado ✿</h2>
        <p>Completa tus datos para pedir acceso al panel</p>

        <form onSubmit={enviarFormulario} noValidate>
          <Campo
            etiqueta="Nombre completo"
            value={campos.nombre}
            onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
            error={errores.nombre}
            autoComplete="name"
            maxLength={80}
          />
          <Campo
            etiqueta="Usuario"
            value={campos.usuario}
            onChange={(evento) => cambiarCampo('usuario', evento.target.value)}
            error={errores.usuario}
            ayuda="De 4 a 20 caracteres: letras, números, punto o guion bajo"
            autoComplete="username"
            maxLength={20}
          />
          <Campo
            etiqueta="Correo electrónico"
            tipo="email"
            value={campos.correo}
            onChange={(evento) => cambiarCampo('correo', evento.target.value)}
            error={errores.correo}
            autoComplete="email"
            maxLength={120}
          />
          <Campo
            etiqueta="Contraseña"
            tipo="password"
            value={campos.contrasena}
            onChange={(evento) => cambiarCampo('contrasena', evento.target.value)}
            error={errores.contrasena}
            autoComplete="new-password"
            maxLength={64}
          />
          <MedidorContrasena contrasena={campos.contrasena} />
          <Campo
            etiqueta="Repite la contraseña"
            tipo="password"
            value={campos.confirmar}
            onChange={(evento) => cambiarCampo('confirmar', evento.target.value)}
            error={errores.confirmar}
            autoComplete="new-password"
            maxLength={64}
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
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <div className="enlaces-login">
          <Link to="/login" className="volver-btn">Ya tengo cuenta, iniciar sesión</Link>
          <Link to="/" className="volver-btn">Volver a Almara</Link>
        </div>
      </div>
    </section>
  );
}
