import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/permisos.js';
import {
  desactivarUsuario,
  desbloquearUsuario,
  editarUsuario,
  listarUsuarios,
  restaurarUsuario,
} from '../controladores/usuariosControlador.js';

const router = express.Router();

router.use(autenticar, soloAdmin);
router.get('/', capturarErrores(listarUsuarios));
router.put('/:id', capturarErrores(editarUsuario));
router.delete('/:id', capturarErrores(desactivarUsuario));
router.patch('/:id/restaurar', capturarErrores(restaurarUsuario));
router.post('/:id/desbloquear', capturarErrores(desbloquearUsuario));

export default router;
