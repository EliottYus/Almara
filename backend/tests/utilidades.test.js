// ------pruebas de las funciones que no necesitan base de datos (se corren con: npm test)------
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluarContrasena } from '../src/utils/seguridadContrasena.js';
import {
  errorDeContrasena,
  leerBusqueda,
  leerFecha,
  leerId,
  leerPaginacion,
  telefonoValido,
  validarCliente,
  validarProducto,
  validarRegistro,
} from '../src/utils/validaciones.js';
import { describirNavegador, limpiarIp } from '../src/utils/navegador.js';
import { calcularFallo, segundosDeBloqueo } from '../src/utils/calculoBloqueo.js';

// ------nivel de la contrasena: debil, intermedia o fuerte------
test('la contrasena se clasifica en debil, intermedia o fuerte', () => {
  assert.equal(evaluarContrasena('abc').nivel, 'debil');
  assert.equal(evaluarContrasena('abcdefgh').nivel, 'debil');
  assert.equal(evaluarContrasena('aaaaaaaa').nivel, 'debil');
  assert.equal(evaluarContrasena('Password1').nivel, 'debil');
  assert.equal(evaluarContrasena('Almara2026').nivel, 'intermedia');
  assert.equal(evaluarContrasena('Almara#2026').nivel, 'fuerte');
  assert.ok(evaluarContrasena('abc').faltantes.length > 0);
});

// ------la regla de contrasena del registro rechaza las debiles------
test('errorDeContrasena rechaza debiles y largas', () => {
  assert.ok(errorDeContrasena('abc'));
  assert.ok(errorDeContrasena('abcdefgh'));
  assert.equal(errorDeContrasena('Almara2026'), null);
  assert.ok(errorDeContrasena('A#1a'.repeat(20)));
});

// ------registro completo------
test('validarRegistro acepta datos buenos y marca los malos', () => {
  const bueno = validarRegistro({ nombre: '  María  Fernández ', usuario: 'mfernandez', correo: 'MARIA@correo.com', contrasena: 'Almara#2026', confirmar: 'Almara#2026' });
  assert.deepEqual(bueno.errores, {});
  assert.equal(bueno.valores.nombre, 'María Fernández');
  assert.equal(bueno.valores.correo, 'maria@correo.com');

  const malo = validarRegistro({ nombre: '1', usuario: 'a b', correo: 'x', contrasena: '123', confirmar: '1234' });
  assert.deepEqual(Object.keys(malo.errores).sort(), ['confirmar', 'contrasena', 'correo', 'nombre', 'usuario']);
});

// ------producto------
test('validarProducto revisa precio, categoria y url', () => {
  const bueno = validarProducto({ nombre: 'Pastel', categoria: 'Pasteles', precio: '35,50', descripcion: 'Muy rico y suave', imagenUrl: '' });
  assert.deepEqual(bueno.errores, {});
  assert.equal(bueno.valores.precio, 35.5);
  assert.equal(bueno.valores.imagenUrl, null);

  const malo = validarProducto({ nombre: 'P', categoria: 'Otra', precio: -1, descripcion: 'x', imagenUrl: 'javascript:alert(1)' });
  assert.deepEqual(Object.keys(malo.errores).sort(), ['categoria', 'descripcion', 'imagenUrl', 'nombre', 'precio']);
  assert.ok(validarProducto({ nombre: 'Pastel', categoria: 'Pasteles', precio: 1.234, descripcion: 'Muy rico' }).errores.precio);
});

// ------cliente y telefono------
test('validarCliente y telefonoValido', () => {
  assert.equal(telefonoValido('71234567'), true);
  assert.equal(telefonoValido('+591 71234567'), true);
  assert.equal(telefonoValido('abc'), false);
  assert.equal(telefonoValido('123'), false);
  assert.deepEqual(validarCliente({ nombre: 'Juan Pérez', telefono: '71234567', correo: '' }).errores, {});
  assert.ok(validarCliente({ nombre: 'Juan Pérez', telefono: '71234567', correo: 'mal' }).errores.correo);
});

// ------lectura de parametros de la url------
test('leerId, leerFecha, leerPaginacion y leerBusqueda', () => {
  assert.equal(leerId('12'), 12);
  assert.equal(leerId('0'), null);
  assert.equal(leerId('12abc'), null);
  assert.equal(leerId(undefined), null);
  assert.ok(leerFecha('2026-12-01', false) instanceof Date);
  assert.equal(leerFecha('01/12/2026'), null);
  assert.deepEqual(leerPaginacion({ pagina: '3', limite: '10' }), { pagina: 3, limite: 10, desplazamiento: 20 });
  assert.deepEqual(leerPaginacion({ limite: '99999' }), { pagina: 1, limite: 100, desplazamiento: 0 });
  assert.equal(leerBusqueda('  '), null);
  assert.equal(leerBusqueda('50%_'), '%50\\%\\_%');
});

// ------navegador legible------
test('describirNavegador entiende los navegadores comunes', () => {
  assert.equal(describirNavegador('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'), 'Chrome 126 en Windows');
  assert.equal(describirNavegador('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.2592.87'), 'Edge 126 en Windows');
  assert.equal(describirNavegador('Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0'), 'Firefox 127 en Linux');
  assert.equal(describirNavegador('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'), 'Safari 17 en iOS');
  assert.equal(describirNavegador('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'), 'Chrome 126 en Android');
  assert.equal(describirNavegador(''), 'Desconocido');
  assert.equal(limpiarIp('::ffff:10.0.0.5'), '10.0.0.5');
  assert.equal(limpiarIp('::1'), '127.0.0.1');
});

// ------bloqueo a los 3 intentos y desbloqueo por tiempo------
test('calcularFallo bloquea al tercer intento y se reinicia cuando pasa el tiempo', () => {
  const t0 = new Date('2026-12-12T10:00:00Z');
  let estado = calcularFallo(null, t0, 3, 2);
  assert.equal(estado.intentos, 1);
  assert.equal(estado.bloqueadoHasta, null);

  estado = calcularFallo({ intentos: estado.intentos, bloqueado_hasta: estado.bloqueadoHasta }, t0, 3, 2);
  assert.equal(estado.intentos, 2);
  assert.equal(estado.bloqueadoHasta, null);

  estado = calcularFallo({ intentos: estado.intentos, bloqueado_hasta: estado.bloqueadoHasta }, t0, 3, 2);
  assert.equal(estado.intentos, 3);
  assert.equal(estado.bloqueadoHasta.toISOString(), '2026-12-12T10:02:00.000Z');
  assert.equal(segundosDeBloqueo(estado.bloqueadoHasta, t0), 120);
  assert.equal(segundosDeBloqueo(estado.bloqueadoHasta, new Date('2026-12-12T10:01:30Z')), 30);
  assert.equal(segundosDeBloqueo(estado.bloqueadoHasta, new Date('2026-12-12T10:02:01Z')), 0);

  const despues = calcularFallo({ intentos: 3, bloqueado_hasta: estado.bloqueadoHasta }, new Date('2026-12-12T10:05:00Z'), 3, 2);
  assert.equal(despues.intentos, 1);
  assert.equal(despues.bloqueadoHasta, null);
});
