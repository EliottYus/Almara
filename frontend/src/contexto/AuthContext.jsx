import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, borrarToken, configurarSesionExpirada, guardarToken, leerToken } from '../servicios/api.js';

export const AuthContext = createContext(null);
const MINUTOS_INACTIVIDAD = 15;
const EVENTOS_ACTIVIDAD = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(Boolean(leerToken()));
  const [mensajeSesion, setMensajeSesion] = useState('');
  const temporizador = useRef(null);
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
  useEffect(() => {
    configurarSesionExpirada((mensaje) => {
      borrarToken();
      setUsuario(null);
      setMensajeSesion(mensaje || 'Tu sesión terminó, inicia sesión otra vez');
    });
    return () => configurarSesionExpirada(null);
  }, []);
  const iniciarSesion = useCallback(async (datos) => {
    const respuesta = await api.login(datos);
    guardarToken(respuesta.token);
    setMensajeSesion('');
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }, []);
  const cerrarSesion = useCallback(async (motivo = 'manual') => {
    try {
      await api.logout(motivo);
    } catch {
    }
    borrarToken();
    setUsuario(null);
    if (motivo === 'inactividad') setMensajeSesion('Cerramos tu sesión por inactividad');
  }, []);
  useEffect(() => {
    if (!usuario) return undefined;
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
  const limpiarMensajeSesion = useCallback(() => setMensajeSesion(''), []);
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
