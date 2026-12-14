import { consultar } from '../config/baseDatos.js';
import { ErrorApi, capturarErrores } from '../utils/errores.js';
import { verificarJwt } from '../utils/tokens.js';
export const autenticar = capturarErrores(async (req, res, next) => {
  const [tipo, token] = String(req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    throw new ErrorApi(401, 'Debes iniciar sesión', { codigo: 'SIN_TOKEN' });
  }

  let datos;
  try {
    datos = verificarJwt(token);
  } catch {
    throw new ErrorApi(401, 'Tu sesión expiró, ingresa de nuevo', { codigo: 'TOKEN_INVALIDO' });
  }
  const { rows } = await consultar(
    `select u.id, u.nombre, u.usuario, u.correo, u.rol, u.activo
       from sesiones s
       join usuarios u on u.id = s.usuario_id
      where s.id = $1 and s.usuario_id = $2 and s.cerrada_en is null and s.expira_en > $3`,
    [datos.sid, datos.uid, new Date()],
  );
  const usuario = rows[0];
  if (!usuario || !usuario.activo) {
    throw new ErrorApi(401, 'Tu sesión ya no está activa, ingresa de nuevo', { codigo: 'SESION_CERRADA' });
  }

  req.usuario = usuario;
  req.sesionId = datos.sid;
  next();
});
