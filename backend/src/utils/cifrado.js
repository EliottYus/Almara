// ------aqui se encriptan las contrasenas con bcrypt (nunca se guardan en texto plano)------
import bcrypt from 'bcryptjs';

// ------mientras mas rondas mas lento de adivinar, 10 es un buen punto medio------
const RONDAS = 10;

// ------convierte la contrasena en un hash de bcrypt para guardarlo en la base------
export async function cifrarContrasena(contrasenaPlana) {
  return bcrypt.hash(contrasenaPlana, RONDAS);
}

// ------compara lo que escribio el usuario con el hash guardado------
export async function compararContrasena(contrasenaPlana, hash) {
  return bcrypt.compare(contrasenaPlana, hash);
}

// ------hash de mentira para gastar el mismo tiempo cuando el usuario no existe------
let hashFalso = null;

// ------entrega el hash de mentira (lo crea la primera vez y lo reutiliza)------
export async function obtenerHashFalso() {
  if (!hashFalso) hashFalso = await bcrypt.hash('almara-hash-de-relleno', RONDAS);
  return hashFalso;
}
