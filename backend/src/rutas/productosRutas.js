// ------rutas de productos (montadas en /api/productos)------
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

// ------menu publico (sin login), solo productos activos------
router.get('/', capturarErrores(listarPublicos));

// ------lista del panel con activos e inactivos------
router.get('/gestion', autenticar, capturarErrores(listarGestion));

// ------agregar un producto al menu------
router.post('/', autenticar, capturarErrores(crearProducto));

// ------editar un producto------
router.put('/:id', autenticar, capturarErrores(editarProducto));

// ------eliminacion logica (solo administrador)------
router.delete('/:id', autenticar, soloAdmin, capturarErrores(desactivarProducto));

// ------volver a activar un producto (solo administrador)------
router.patch('/:id/restaurar', autenticar, soloAdmin, capturarErrores(restaurarProducto));

export default router;
