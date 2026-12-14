import express from 'express';
import { capturarErrores } from '../utils/errores.js';
import { autenticar } from '../middlewares/autenticar.js';
import {
  cerrarSesion,
  iniciarSesion,
  obtenerCaptcha,
  olvideContrasena,
  registrarUsuario,
  restablecerContrasena,
  verPerfil,
} from '../controladores/authControlador.js';

const router = express.Router();
router.get('/captcha', capturarErrores(obtenerCaptcha));
router.post('/registro', capturarErrores(registrarUsuario));
router.post('/login', capturarErrores(iniciarSesion));
router.post('/logout', autenticar, capturarErrores(cerrarSesion));
router.get('/perfil', autenticar, capturarErrores(verPerfil));
router.post('/olvide-contrasena', capturarErrores(olvideContrasena));
router.post('/restablecer', capturarErrores(restablecerContrasena));

export default router;
