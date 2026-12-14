// ------envio de correos: brevo por http (sirve en render gratis), smtp, o solo consola si no hay nada configurado------
import { config } from '../config/entorno.js';

// ------cambia los caracteres especiales para poder meter texto del usuario dentro del html------
function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ------arma el asunto y el cuerpo del correo de recuperar contrasena------
function armarCorreoRecuperacion({ nombre, enlace, minutos }) {
  const asunto = 'Recupera tu contraseña de Almara';
  const texto = `Hola ${nombre}, recibimos una solicitud para cambiar tu contraseña. Entra a este enlace (dura ${minutos} minutos): ${enlace} . Si no fuiste tú, ignora este mensaje.`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #f0d5e1;border-radius:16px">
      <h2 style="color:#bd7793">Almara ♡</h2>
      <p>Hola <strong>${escaparHtml(nombre)}</strong>,</p>
      <p>Recibimos una solicitud para cambiar tu contraseña. El enlace dura <strong>${minutos} minutos</strong>.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${escaparHtml(enlace)}" style="background:#d98ba9;color:#fff;padding:12px 22px;border-radius:24px;text-decoration:none;font-weight:bold">Cambiar mi contraseña</a>
      </p>
      <p style="color:#888;font-size:13px">Si no fuiste tú, ignora este mensaje y tu contraseña seguirá igual.</p>
    </div>`;
  return { asunto, texto, html };
}

// ------envia por la api http de brevo (no usa puertos smtp, por eso funciona en render gratis)------
async function enviarPorBrevo({ para, nombrePara, asunto, texto, html }) {
  const respuesta = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': config.correo.brevoKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: config.correo.nombre, email: config.correo.remitente },
      to: [{ email: para, name: nombrePara }],
      subject: asunto,
      htmlContent: html,
      textContent: texto,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!respuesta.ok) {
    const detalle = (await respuesta.text()).slice(0, 200);
    throw new Error(`brevo respondio ${respuesta.status}: ${detalle}`);
  }
}

// ------envia por smtp con nodemailer (solo funciona donde los puertos smtp no estan bloqueados)------
async function enviarPorSmtp({ para, asunto, texto, html }) {
  const { default: nodemailer } = await import('nodemailer');
  const transporte = nodemailer.createTransport({
    host: config.correo.smtpHost,
    port: config.correo.smtpPuerto,
    secure: config.correo.smtpPuerto === 465,
    auth: config.correo.smtpUsuario ? { user: config.correo.smtpUsuario, pass: config.correo.smtpClave } : undefined,
    connectionTimeout: 15000,
  });
  await transporte.sendMail({
    from: `"${config.correo.nombre}" <${config.correo.remitente || config.correo.smtpUsuario}>`,
    to: para,
    subject: asunto,
    text: texto,
    html,
  });
}

// ------elige como mandar el correo segun lo que haya en el .env------
export async function enviarCorreo(datos) {
  if (config.correo.brevoKey && config.correo.remitente) {
    await enviarPorBrevo(datos);
    return 'brevo';
  }
  if (config.correo.smtpHost) {
    await enviarPorSmtp(datos);
    return 'smtp';
  }
  console.log(`[correo] no hay proveedor configurado, asi se veria el mensaje para ${datos.para}:\n${datos.texto}`);
  return 'consola';
}

// ------manda el correo con el enlace para restablecer la contrasena------
export async function enviarCorreoRecuperacion({ para, nombre, enlace }) {
  const contenido = armarCorreoRecuperacion({ nombre, enlace, minutos: config.minutosTokenRecuperacion });
  return enviarCorreo({ para, nombrePara: nombre, ...contenido });
}
