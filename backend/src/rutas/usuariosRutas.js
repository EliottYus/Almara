// ------rutas de usuarios (montadas en /api/usuarios, solo administrador)------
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

// ------listar usuarios------
router.get('/', capturarErrores(listarUsuarios));

// ------editar nombre, correo o rol------
router.put('/:id', capturarErrores(editarUsuario));

// ------eliminacion logica de un usuario------
router.delete('/:id', capturarErrores(desactivarUsuario));

// ------reactivar un usuario------
router.patch('/:id/restaurar', capturarErrores(restaurarUsuario));

// ------quitar el bloqueo por intentos fallidos------
router.post('/:id/desbloquear', capturarErrores(desbloquearUsuario));

export default router;
