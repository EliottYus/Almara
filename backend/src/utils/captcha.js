// ------captcha de imagen: el texto se guarda en el servidor y el navegador solo recibe la imagen------
import svgCaptcha from 'svg-captcha';
import crypto from 'node:crypto';

const VIDA_MS = 5 * 60 * 1000;
const MAXIMO_GUARDADOS = 5000;
const guardados = new Map();

// ------borra los captchas que ya vencieron------
function limpiarVencidos() {
  const ahora = Date.now();
  for (const [id, dato] of guardados) {
    if (dato.expira <= ahora) guardados.delete(id);
  }
}

setInterval(limpiarVencidos, 60 * 1000).unref();

// ------crea un captcha nuevo y devuelve su id y la imagen svg------
export function crearCaptcha() {
  if (guardados.size >= MAXIMO_GUARDADOS) limpiarVencidos();
  if (guardados.size >= MAXIMO_GUARDADOS) guardados.delete(guardados.keys().next().value);

  const captcha = svgCaptcha.create({
    size: 5,
    noise: 3,
    color: true,
    ignoreChars: '0oO1ilI',
    background: '#fff5f8',
    width: 150,
    height: 50,
    fontSize: 52,
  });
  const id = crypto.randomUUID();
  guardados.set(id, { texto: captcha.text.toLowerCase(), expira: Date.now() + VIDA_MS });
  return { id, svg: captcha.data };
}

// ------revisa el texto escrito, cada captcha se puede usar una sola vez------
export function verificarCaptcha(id, texto) {
  const clave = String(id || '');
  const dato = guardados.get(clave);
  guardados.delete(clave);
  if (!dato || dato.expira <= Date.now()) return false;
  return typeof texto === 'string' && texto.trim().toLowerCase() === dato.texto;
}
