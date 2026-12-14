import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import { estadisticas, generarPdf, resumenPanel } from '../controladores/reportesControlador.js';

const router = express.Router();
router.get('/resumen', autenticar, capturarErrores(resumenPanel));
router.get('/estadisticas', autenticar, soloAdmin, capturarErrores(estadisticas));
router.get('/pdf', autenticar, soloAdmin, capturarErrores(generarPdf));

export default router;
