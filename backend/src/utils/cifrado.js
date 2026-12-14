// ------aqui se encriptan las contrasenas con bcrypt (nunca se guardan en texto plano)------
import bcrypt from 'bcryptjs';
const RONDAS = 10;

// ------convierte la contrasena en un hash de bcrypt para guardarlo en la base------
export async function cifrarContrasena(contrasenaPlana) {
  return bcrypt.hash(contrasenaPlana, RONDAS);
}
export async function compararContrasena(contrasenaPlana, hash) {
  return bcrypt.compare(contrasenaPlana, hash);
}
let hashFalso = null;
export async function obtenerHashFalso() {
  if (!hashFalso) hashFalso = await bcrypt.hash('almara-hash-de-relleno', RONDAS);
  return hashFalso;
}
