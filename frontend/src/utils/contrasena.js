// ------nivel de la contrasena: debil, intermedia o fuerte------
// ------es una copia de backend/src/utils/seguridadcontrasena.js, si cambias una cambia la otra------

// ------contrasenas muy comunes que siempre cuentan como debiles------
const COMUNES = new Set([
  '12345678', '123456789', '1234567890', '11111111', '00000000', '12341234',
  'password', 'password1', 'contrasena', 'contrasena1', 'qwerty123', 'qwertyui',
  'abc12345', 'iloveyou', 'admin123', 'almara123', 'letmein1', 'bienvenido',
]);

// ------revisa los 5 criterios y devuelve el nivel (debil, intermedia o fuerte)------
export function evaluarContrasena(valor = '') {
  const texto = typeof valor === 'string' ? valor : '';
  const criterios = {
    largo: texto.length >= 8,
    minuscula: /[a-z]/.test(texto),
    mayuscula: /[A-Z]/.test(texto),
    numero: /[0-9]/.test(texto),
    simbolo: /[^A-Za-z0-9]/.test(texto),
  };
  const puntos = Object.values(criterios).filter(Boolean).length;
  const repetida = texto.length > 0 && /^(.)\1+$/.test(texto);
  const comun = COMUNES.has(texto.toLowerCase());

  // ------menos de 3 criterios o muy comun = debil, 3 o 4 = intermedia, los 5 = fuerte------
  let nivel = 'debil';
  if (criterios.largo && !repetida && !comun) {
    if (puntos === 5) nivel = 'fuerte';
    else if (puntos >= 3) nivel = 'intermedia';
  }

  const faltantes = [];
  if (!criterios.largo) faltantes.push('usa al menos 8 caracteres');
  if (!criterios.minuscula) faltantes.push('agrega una minúscula');
  if (!criterios.mayuscula) faltantes.push('agrega una mayúscula');
  if (!criterios.numero) faltantes.push('agrega un número');
  if (!criterios.simbolo) faltantes.push('agrega un símbolo (por ejemplo # o !)');
  if (comun) faltantes.unshift('evita contraseñas muy comunes');
  if (repetida) faltantes.unshift('no repitas siempre el mismo caracter');
  if (nivel === 'debil' && faltantes.length === 0) faltantes.push('combina mayúsculas, minúsculas, números y símbolos');

  return { nivel, puntos, criterios, faltantes };
}

// ------mensaje de error para una contrasena nueva (null si esta bien)------
export function errorDeContrasena(contrasena) {
  if (!contrasena) return 'Escribe una contraseña';
  if (contrasena.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (contrasena.length > 64) return 'La contraseña no puede pasar de 64 caracteres';
  const resultado = evaluarContrasena(contrasena);
  if (resultado.nivel === 'debil') return `Tu contraseña es débil: ${resultado.faltantes.join(', ')}`;
  return null;
}
