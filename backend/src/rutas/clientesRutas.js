// ------rutas de clientes (montadas en /api/clientes, todas piden sesion)------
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

// ------listar clientes------
router.get('/', capturarErrores(listarClientes));

// ------registrar un cliente------
router.post('/', capturarErrores(crearCliente));

// ------editar un cliente------
router.put('/:id', capturarErrores(editarCliente));

// ------eliminacion logica (empleado o administrador)------
router.delete('/:id', capturarErrores(desactivarCliente));

// ------reactivar un cliente (solo administrador)------
router.patch('/:id/restaurar', soloAdmin, capturarErrores(restaurarCliente));

export default router;
