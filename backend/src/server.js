import { config, validarConfiguracion } from './config/entorno.js';
import { iniciarBaseDeDatos } from './config/iniciar.js';
import { cerrarPool } from './config/baseDatos.js';
import { crearApp } from './app.js';
import { cerrarSesionesVencidas } from './utils/sesiones.js';
async function barrerSesionesVencidas() {
  try {
    const cantidad = await cerrarSesionesVencidas();
    if (cantidad > 0) console.log(`[sesiones] ${cantidad} sesion(es) vencida(s) cerrada(s)`);
  } catch (error) {
    console.error('[sesiones] no se pudo revisar las sesiones vencidas:', error.message);
  }
}
async function arrancar() {
  validarConfiguracion();
  if (!config.captchaActivo) console.warn('[aviso] CAPTCHA_ACTIVO=false: el captcha esta apagado, usalo solo para pruebas');

  await iniciarBaseDeDatos();
  const servidor = crearApp().listen(config.puerto, () => {
    console.log(`[listo] api de almara en el puerto ${config.puerto} (documentacion en /api/docs)`);
  });
  barrerSesionesVencidas();
  const temporizador = setInterval(barrerSesionesVencidas, 5 * 60 * 1000);
  temporizador.unref();
  async function apagar() {
    clearInterval(temporizador);
    servidor.close(async () => {
      await cerrarPool();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  }
  process.on('SIGTERM', apagar);
  process.on('SIGINT', apagar);
}

process.on('unhandledRejection', (motivo) => {
  console.error('[error] promesa sin manejar:', motivo);
});

arrancar().catch((error) => {
  console.error('[error al arrancar]', error.message);
  process.exit(1);
});
