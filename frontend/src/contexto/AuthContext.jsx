// ------contexto de sesion: quien esta conectado, login, logout y cierre por inactividad------
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, borrarToken, configurarSesionExpirada, guardarToken, leerToken } from '../servicios/api.js';

export const AuthContext = createContext(null);

// ------minutos sin tocar la pantalla antes de cerrar la sesion------
const MINUTOS_INACTIVIDAD = 15;

// ------eventos que cuentan como "el usuario sigue aqui"------
const EVENTOS_ACTIVIDAD = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];

// ------envuelve la app y reparte el usuario actual a todos los componentes------
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(Boolean(leerToken()));
  const [mensajeSesion, setMensajeSesion] = useState('');
  const temporizador = useRef(null);

  // ------al abrir la pagina, si habia un token guardado se pregunta al servidor quien es------
  useEffect(() => {
    if (!leerToken()) return undefined;
    let vigente = true;
    api
      .perfil()
      .then((perfil) => {
        if (vigente) setUsuario(perfil);
      })
      .catch(() => {
        borrarToken();
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  // ------si el servidor responde 401 la sesion se limpia y se avisa en el login------
  useEffect(() => {
    configurarSesionExpirada((mensaje) => {
      borrarToken();
      setUsuario(null);
      setMensajeSesion(mensaje || 'Tu sesión terminó, inicia sesión otra vez');
    });
    return () => configurarSesionExpirada(null);
  }, []);

  // ------inicia sesion con el backend y guarda el token------
  const iniciarSesion = useCallback(async (datos) => {
    const respuesta = await api.login(datos);
    guardarToken(respuesta.token);
    setMensajeSesion('');
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }, []);

  // ------cierra la sesion (el backend anota la salida en el log)------
  const cerrarSesion = useCallback(async (motivo = 'manual') => {
    try {
      await api.logout(motivo);
    } catch {
      // ------si el servidor no responde igual se limpia la sesion local------
    }
    borrarToken();
    setUsuario(null);
    if (motivo === 'inactividad') setMensajeSesion('Cerramos tu sesión por inactividad');
  }, []);

  // ------cierra la sesion si pasan 15 minutos sin actividad------
  useEffect(() => {
    if (!usuario) return undefined;

    // ------reinicia la cuenta regresiva------
    const reiniciar = () => {
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => cerrarSesion('inactividad'), MINUTOS_INACTIVIDAD * 60 * 1000);
    };

    reiniciar();
    EVENTOS_ACTIVIDAD.forEach((evento) => window.addEventListener(evento, reiniciar, { passive: true }));
    return () => {
      clearTimeout(temporizador.current);
      EVENTOS_ACTIVIDAD.forEach((evento) => window.removeEventListener(evento, reiniciar));
    };
  }, [usuario, cerrarSesion]);

  // ------limpia el aviso de sesion cuando ya se mostro------
  const limpiarMensajeSesion = useCallback(() => setMensajeSesion(''), []);

  // ------todo lo que reciben los componentes que usan useauth------
  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      mensajeSesion,
      esAdmin: usuario?.rol === 'administrador',
      iniciarSesion,
      cerrarSesion,
      limpiarMensajeSesion,
    }),
    [usuario, cargando, mensajeSesion, iniciarSesion, cerrarSesion, limpiarMensajeSesion]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
