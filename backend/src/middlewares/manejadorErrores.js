// ------aqui terminan todos los errores y se convierten en una respuesta json------
import { ErrorApi } from '../utils/errores.js';

// ------si ninguna ruta coincidio responde 404------
export function rutaNoEncontrada(req, res, next) {
  next(new ErrorApi(404, `No existe la ruta ${req.method} ${req.originalUrl}`));
}

// ------respuesta final de error (los errores raros solo muestran un mensaje generico y el detalle va a la consola)------
export function manejadorErrores(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ErrorApi) {
    return res.status(error.estado).json({ ok: false, mensaje: error.message, ...error.extra });
  }
  if (error && error.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }
  if (error && error.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, mensaje: 'La petición es demasiado grande' });
  }

  console.error('[error]', req.method, req.originalUrl, error);
  return res.status(500).json({ ok: false, mensaje: 'Ocurrió un error en el servidor, intenta de nuevo' });
}
