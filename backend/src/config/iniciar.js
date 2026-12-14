// ------al arrancar la api: crea las tablas, el administrador inicial y unos productos de ejemplo------
import fs from 'node:fs/promises';
import { consultar } from './baseDatos.js';
import { config } from './entorno.js';
import { ROLES } from './constantes.js';
import { cifrarContrasena } from '../utils/cifrado.js';
import { evaluarContrasena } from '../utils/seguridadContrasena.js';

// ------productos de ejemplo (orden: nombre, categoria, precio, descripcion, imagen)------
const PRODUCTOS_EJEMPLO = [
  ['Galletositos', 'Postres', 20, 'Postre con forma de osito cubierto de chocolate y decorado con chocolate blanco.', 'https://i.ibb.co/BHWJPW1G/galletositos-FINAL.png'],
  ['Chocolate Caliente', 'Bebidas', 18, 'Bebida caliente de chocolate con una capa cremosa y trozos de chocolate.', 'https://i.ibb.co/WWY8wx6m/chocolate-Caliente-FINAL.png'],
  ['Latte de gengibre', 'Bebidas', 22, 'Bebida de café con leche espumosa, servida en una taza de presentación especial.', 'https://i.ibb.co/2Y6qV44x/Latte-Genbigre-FINAL.png'],
  ['Michi Alfajor', 'Postres', 25, 'Alfajor de chocolate con forma de gatito, relleno y decorado con detalles de chocolate.', 'https://i.ibb.co/4wYyGtx1/Michi-Alfajor-FINAL.png'],
  ['Panetón Brownie', 'Postres', 15, 'Postre de chocolate con una capa de crema, cobertura de chocolate y trozos de brownie y almendras.', 'https://i.ibb.co/chTgSB0k/Paneton-Tiramizu-FINAL.png'],
  ['Panetón Tiramisú', 'Postres', 15, 'Panetón inspirado en el tiramisú, con crema suave de café, cacao y una combinación de sabores dulces.', 'https://i.ibb.co/chTgSB0k/Paneton-Tiramizu-FINAL.png'],
  ['Panetón Pie de Limón', 'Postres', 15, 'Panetón inspirado en el pie de limón, con crema de limón, relleno suave y un toque dulce y cítrico.', 'https://i.ibb.co/XrKJbfQ9/Paneton-Limon-FINAL.png'],
  ['Alpajor', 'Postres', 18, 'Alfajor artesanal relleno de dulce de leche, cubierto con chocolate y decorado con detalles dulces.', 'https://i.ibb.co/jZ46sYNT/Alpajor-FINAL.png'],
];

// ------lee schema.sql y crea las tablas que falten------
async function crearTablas() {
  const sql = await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await consultar(sql);
}

// ------si no hay ningun administrador crea el que viene en el .env------
async function crearAdministradorInicial() {
  const { rows } = await consultar('select id from usuarios where rol = $1 limit 1', [ROLES.ADMIN]);
  if (rows.length > 0) return;

  if (evaluarContrasena(config.admin.contrasena).nivel === 'debil') {
    throw new Error('ADMIN_CONTRASENA del .env es débil, usa mayúsculas, minúsculas, números y símbolos');
  }
  const hash = await cifrarContrasena(config.admin.contrasena);
  await consultar(
    `insert into usuarios (nombre, usuario, correo, contrasena_hash, rol)
     values ($1, $2, $3, $4, $5)
     on conflict do nothing`,
    [config.admin.nombre, config.admin.usuario, config.admin.correo.toLowerCase(), hash, ROLES.ADMIN],
  );
  console.log(`[inicio] administrador creado: usuario "${config.admin.usuario}"`);
}

// ------si la tabla de productos esta vacia mete los productos de ejemplo------
async function crearProductosDeEjemplo() {
  const { rows } = await consultar('select count(*)::int as total from productos');
  if (rows[0].total > 0) return;
  for (const [nombre, categoria, precio, descripcion, imagen] of PRODUCTOS_EJEMPLO) {
    await consultar(
      'insert into productos (nombre, categoria, precio, descripcion, imagen_url) values ($1, $2, $3, $4, $5)',
      [nombre, categoria, precio, descripcion, imagen],
    );
  }
  console.log('[inicio] productos de ejemplo creados');
}

// ------funcion principal que llama server.js antes de abrir el puerto------
export async function iniciarBaseDeDatos() {
  await crearTablas();
  await crearAdministradorInicial();
  if (config.sembrarProductos) await crearProductosDeEjemplo();
}