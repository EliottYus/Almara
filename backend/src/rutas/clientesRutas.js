import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import {
  crearCliente,
  desactivarCliente,
  editarCliente,
  listarClientes,
  restaurarCliente,
} from '../controladores/clientesControlador.js';

const router = express.Router();

router.use(autenticar);
router.get('/', capturarErrores(listarClientes));
router.post('/', capturarErrores(crearCliente));
router.put('/:id', capturarErrores(editarCliente));
router.delete('/:id', capturarErrores(desactivarCliente));
router.patch('/:id/restaurar', soloAdmin, capturarErrores(restaurarCliente));

export default router;
