import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import {
  crearProducto,
  desactivarProducto,
  editarProducto,
  listarGestion,
  listarPublicos,
  restaurarProducto,
} from '../controladores/productosControlador.js';

const router = express.Router();
router.get('/', capturarErrores(listarPublicos));
router.get('/gestion', autenticar, capturarErrores(listarGestion));
router.post('/', autenticar, capturarErrores(crearProducto));
router.put('/:id', autenticar, capturarErrores(editarProducto));
router.delete('/:id', autenticar, soloAdmin, capturarErrores(desactivarProducto));
router.patch('/:id/restaurar', autenticar, soloAdmin, capturarErrores(restaurarProducto));

export default router;
