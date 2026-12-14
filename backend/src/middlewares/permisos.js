// ------permisos por rol (se usa despues de autenticar)------
import { ROLES } from '../config/constantes.js';
import { ErrorApi } from '../utils/errores.js';

// ------deja pasar solo a los roles que le pase, a los demas les responde 403------
export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario) return next(new ErrorApi(401, 'Debes iniciar sesión'));
    if (!roles.includes(req.usuario.rol)) {
      return next(new ErrorApi(403, 'No tienes permiso para realizar esta acción'));
    }
    return next();
  };
}

// ------atajo: solo el administrador------
export const soloAdmin = permitirRoles(ROLES.ADMIN);
