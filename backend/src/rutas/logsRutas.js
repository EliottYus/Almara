import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import { listarLogs } from '../controladores/logsControlador.js';

const router = express.Router();
router.get('/', autenticar, soloAdmin, capturarErrores(listarLogs));

export default router;
