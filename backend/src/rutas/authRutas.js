// ------rutas de autenticacion (montadas en /api/auth)------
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

// ------pedir un captcha nuevo------
router.get('/captcha', capturarErrores(obtenerCaptcha));

// ------registrar un usuario nuevo (revisa contrasena y captcha)------
router.post('/registro', capturarErrores(registrarUsuario));

// ------iniciar sesion (captcha, bloqueo a los 3 intentos y log de ingreso)------
router.post('/login', capturarErrores(iniciarSesion));

// ------cerrar sesion (guarda el log de salida)------
router.post('/logout', autenticar, capturarErrores(cerrarSesion));

// ------ver quien soy segun el token------
router.get('/perfil', autenticar, capturarErrores(verPerfil));

// ------pedir el enlace para recuperar la contrasena------
router.post('/olvide-contrasena', capturarErrores(olvideContrasena));

// ------cambiar la contrasena con el token que llego al correo------
router.post('/restablecer', capturarErrores(restablecerContrasena));

export default router;
