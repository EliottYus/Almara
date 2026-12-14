// ------aqui se arma la aplicacion express: seguridad, cors, rutas, swagger y manejo de errores------
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/entorno.js';
import { especificacion } from './docs/swagger.js';
import authRutas from './rutas/authRutas.js';
import productosRutas from './rutas/productosRutas.js';
import clientesRutas from './rutas/clientesRutas.js';
import usuariosRutas from './rutas/usuariosRutas.js';
import logsRutas from './rutas/logsRutas.js';
import reportesRutas from './rutas/reportesRutas.js';
import { manejadorErrores, rutaNoEncontrada } from './middlewares/manejadorErrores.js';

// ------cors: solo deja pasar al frontend que esta en cors_origenes (y a herramientas sin origen como curl o swagger)------
function revisarOrigen(origen, devolver) {
  if (!origen || config.corsOrigenes.includes(origen)) return devolver(null, true);
  return devolver(null, false);
}

// ------crea la app (esta separada de server.js para poder probarla sin abrir el puerto)------
export function crearApp() {
  const app = express();

  // ------en render hay un proxy delante, con trust proxy express lee la ip real del visitante------
  app.set('trust proxy', config.trustProxy);

  // ------el csp de helmet rompe la pagina de swagger, como esto solo responde json lo apago------
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: revisarOrigen }));
  app.use(express.json({ limit: '50kb' }));

  // ------ruta para saber si la api esta viva (tambien sirve para despertarla en render)------
  app.get('/api/salud', (req, res) => {
    res.json({ ok: true, servicio: 'almara-api', hora: new Date().toISOString() });
  });

  // ------la raiz manda a la documentacion------
  app.get('/', (req, res) => {
    res.redirect('/api/docs');
  });

  // ------documentacion swagger (pagina y json)------
  app.get('/api/docs.json', (req, res) => {
    res.json(especificacion);
  });
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(especificacion, {
      customSiteTitle: 'API de Almara',
      swaggerOptions: { persistAuthorization: true },
    }),
  );

  app.use('/api/auth', authRutas);
  app.use('/api/productos', productosRutas);
  app.use('/api/clientes', clientesRutas);
  app.use('/api/usuarios', usuariosRutas);
  app.use('/api/logs', logsRutas);
  app.use('/api/reportes', reportesRutas);

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);
  return app;
}
