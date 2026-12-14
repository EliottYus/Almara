export class ErrorApi extends Error {
  constructor(estado, mensaje, extra = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.extra = extra;
  }
}
export function capturarErrores(funcion) {
  return (req, res, next) => {
    Promise.resolve(funcion(req, res, next)).catch(next);
  };
}
