// ------rutas de reportes (montadas en /api/reportes)------
import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import { estadisticas, generarPdf, resumenPanel } from '../controladores/reportesControlador.js';

const router = express.Router();

// ------numeros de las tarjetas del panel (cualquier usuario con sesion)------
router.get('/resumen', autenticar, capturarErrores(resumenPanel));

// ------datos para los graficos estadisticos (solo administrador)------
router.get('/estadisticas', autenticar, soloAdmin, capturarErrores(estadisticas));

// ------reporte en pdf (solo administrador)------
router.get('/pdf', autenticar, soloAdmin, capturarErrores(generarPdf));

export default router;
