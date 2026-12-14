export function calcularFallo(fila, ahora, maximo, minutos) {
  let intentos = fila && fila.intentos ? Number(fila.intentos) : 0;
  let bloqueadoHasta = fila && fila.bloqueado_hasta ? new Date(fila.bloqueado_hasta) : null;
  if (bloqueadoHasta && bloqueadoHasta.getTime() <= ahora.getTime()) {
    intentos = 0;
    bloqueadoHasta = null;
  }

  intentos += 1;
  if (intentos >= maximo) {
    bloqueadoHasta = new Date(ahora.getTime() + minutos * 60 * 1000);
  }
  return { intentos, bloqueadoHasta };
}
export function segundosDeBloqueo(bloqueadoHasta, ahora = new Date()) {
  if (!bloqueadoHasta) return 0;
  const diferencia = Math.ceil((new Date(bloqueadoHasta).getTime() - ahora.getTime()) / 1000);
  return diferencia > 0 ? diferencia : 0;
}
