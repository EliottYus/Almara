// ------archivo para manejar los errores de la api------

// ------error con codigo http y un mensaje que si se puede mostrar al usuario------
export class ErrorApi extends Error {
  // ------guarda el estado http, el mensaje y datos extra (por ejemplo los errores por campo)------
  constructor(estado, mensaje, extra = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.extra = extra;
  }
}

// ------envuelve una funcion async para que sus errores lleguen al manejador de errores------
export function capturarErrores(funcion) {
  return (req, res, next) => {
    Promise.resolve(funcion(req, res, next)).catch(next);
  };
}
