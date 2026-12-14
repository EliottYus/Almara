// ------datos del cliente que se guardan en el log: ip y navegador------

// ------deja la ip en un formato mas limpio (sin el ::ffff: de ipv6)------
export function limpiarIp(ip = '') {
  let limpia = String(ip).trim();
  if (limpia.startsWith('::ffff:')) limpia = limpia.slice(7);
  if (limpia === '::1') limpia = '127.0.0.1';
  return limpia.slice(0, 60);
}

// ------ip del cliente (en render hay un proxy delante, por eso existe trust proxy en app.js)------
export function obtenerIp(req) {
  return limpiarIp(req.ip || (req.socket && req.socket.remoteAddress) || '');
}

// ------saca el navegador y el sistema operativo del user agent (ejemplo: chrome 126 en windows)------
export function describirNavegador(agente = '') {
  const ua = String(agente);
  if (!ua) return 'Desconocido';

  let navegador = 'Otro navegador';
  let coincidencia;
  if ((coincidencia = ua.match(/Edg(?:e|A|iOS)?\/(\d+)/))) navegador = `Edge ${coincidencia[1]}`;
  else if ((coincidencia = ua.match(/OPR\/(\d+)/))) navegador = `Opera ${coincidencia[1]}`;
  else if ((coincidencia = ua.match(/SamsungBrowser\/(\d+)/))) navegador = `Samsung Internet ${coincidencia[1]}`;
  else if ((coincidencia = ua.match(/(?:Firefox|FxiOS)\/(\d+)/))) navegador = `Firefox ${coincidencia[1]}`;
  else if ((coincidencia = ua.match(/(?:Chrome|CriOS)\/(\d+)/))) navegador = `Chrome ${coincidencia[1]}`;
  else if ((coincidencia = ua.match(/Version\/(\d+)[^]*Safari/))) navegador = `Safari ${coincidencia[1]}`;
  else if (/curl|postman|insomnia|axios|node-fetch|undici/i.test(ua)) navegador = 'Cliente de API';

  let sistema = 'sistema desconocido';
  if (/Windows NT/.test(ua)) sistema = 'Windows';
  else if (/Android/.test(ua)) sistema = 'Android';
  else if (/iPhone|iPad|iPod/.test(ua)) sistema = 'iOS';
  else if (/Mac OS X|Macintosh/.test(ua)) sistema = 'macOS';
  else if (/CrOS/.test(ua)) sistema = 'ChromeOS';
  else if (/Linux/.test(ua)) sistema = 'Linux';

  return `${navegador} en ${sistema}`;
}

// ------junta ip, navegador legible y el user agent completo------
export function datosCliente(req) {
  const agente = String(req.headers['user-agent'] || '').slice(0, 400);
  return { ip: obtenerIp(req), navegador: describirNavegador(agente), agente };
}
