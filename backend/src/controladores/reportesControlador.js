// ------reportes: numeros del panel, datos para los graficos y reportes en pdf (pdfkit)------
import PDFDocument from 'pdfkit';
import { consultar } from '../config/baseDatos.js';
import { CATEGORIAS, EVENTOS, ZONA_HORARIA } from '../config/constantes.js';

const MARGEN = 40;
const COLORES = {
  rosa: '#d98ba9',
  rosaOscuro: '#bd7793',
  titulo: '#8f5b78',
  texto: '#4a3641',
  suave: '#8b7380',
  claro: '#fdf2f6',
  fondoBarra: '#f8e8ef',
};

// ------------------------------------------------------------------------------------------
// ------parte 1: consultas a la base------
// ------------------------------------------------------------------------------------------

// ------cuenta productos, clientes y usuarios (activos y total)------
async function obtenerResumen() {
  const { rows } = await consultar(`select
    (select count(*)::int from productos) as "totalProductos",
    (select count(*)::int from productos where activo = true) as "productosActivos",
    (select count(*)::int from clientes) as "totalClientes",
    (select count(*)::int from clientes where activo = true) as "clientesActivos",
    (select count(*)::int from usuarios) as "totalUsuarios",
    (select count(*)::int from usuarios where activo = true) as "usuariosActivos"`);
  const r = rows[0];
  return {
    ...r,
    productosInactivos: r.totalProductos - r.productosActivos,
    clientesInactivos: r.totalClientes - r.clientesActivos,
  };
}

// ------lista de los ultimos n dias como texto yyyy-mm-dd en hora de bolivia------
function ultimosDias(cantidad) {
  const dias = [];
  for (let i = cantidad - 1; i >= 0; i -= 1) {
    const fecha = new Date(Date.now() - i * 24 * 3600 * 1000);
    dias.push(fecha.toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA }));
  }
  return dias;
}

// ------junta todo lo que necesitan los graficos y el pdf general------
async function obtenerEstadisticas() {
  const resumen = await obtenerResumen();

  const categorias = await consultar(
    'select categoria, count(*)::int as total from productos where activo = true group by categoria',
  );
  const totalesPorCategoria = new Map(categorias.rows.map((fila) => [fila.categoria, fila.total]));
  const porCategoria = CATEGORIAS.map((categoria) => ({ categoria, total: totalesPorCategoria.get(categoria) || 0 }));

  const ingresos = await consultar(
    `select to_char(fecha_hora at time zone $3, 'YYYY-MM-DD') as dia, count(*)::int as total
       from logs_acceso
      where evento = $1 and fecha_hora >= $2
      group by 1`,
    [EVENTOS.INGRESO, new Date(Date.now() - 8 * 24 * 3600 * 1000), ZONA_HORARIA],
  );
  const totalesPorDia = new Map(ingresos.rows.map((fila) => [fila.dia, fila.total]));
  const ingresosPorDia = ultimosDias(7).map((dia) => ({ dia, total: totalesPorDia.get(dia) || 0 }));

  return {
    resumen,
    porCategoria,
    estadoProductos: { activos: resumen.productosActivos, inactivos: resumen.productosInactivos },
    ingresosPorDia,
  };
}

// ------get /reportes/resumen: numeros de las tarjetas del panel (cualquier usuario con sesion)------
export async function resumenPanel(req, res) {
  res.json(await obtenerResumen());
}

// ------get /reportes/estadisticas: datos de los graficos (solo administrador)------
export async function estadisticas(req, res) {
  res.json(await obtenerEstadisticas());
}

// ------------------------------------------------------------------------------------------
// ------parte 2: funciones para dibujar el pdf------
// ------------------------------------------------------------------------------------------

// ------el pdf usa fuente estandar, por eso cambio los caracteres raros (emojis) por ?------
function limpiarParaPdf(valor) {
  return String(valor ?? '').replace(/[^\x20-\x7E\xA0-\xFF]/g, '?');
}

// ------fecha y hora con formato de bolivia------
function formatearFechaHora(fecha) {
  return new Date(fecha).toLocaleString('es-BO', { timeZone: ZONA_HORARIA });
}

// ------corta el texto con ... si no entra en el ancho de la celda------
function ajustarTexto(doc, texto, ancho) {
  let resultado = limpiarParaPdf(texto);
  if (doc.widthOfString(resultado) <= ancho) return resultado;
  while (resultado.length > 1 && doc.widthOfString(`${resultado}...`) > ancho) {
    resultado = resultado.slice(0, -1);
  }
  return `${resultado}...`;
}

// ------si no queda espacio en la hoja pasa a una pagina nueva------
function asegurarEspacio(doc, alto) {
  if (doc.y + alto > doc.page.height - doc.page.margins.bottom) {
    doc.addPage();
    doc.x = MARGEN;
    doc.y = MARGEN;
    return true;
  }
  return false;
}

// ------franja rosa de arriba con el nombre del negocio, el titulo y la fecha------
function dibujarEncabezado(doc, titulo) {
  doc.rect(0, 0, doc.page.width, 78).fill(COLORES.rosa);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(22).text('Almara', MARGEN, 20, { lineBreak: false });
  doc.font('Helvetica').fontSize(12).text(limpiarParaPdf(titulo), MARGEN, 50, { lineBreak: false });
  doc.fontSize(9).text(`Generado: ${formatearFechaHora(new Date())}`, MARGEN, 30, {
    width: doc.page.width - MARGEN * 2,
    align: 'right',
    lineBreak: false,
  });
  doc.fillColor(COLORES.texto);
  doc.x = MARGEN;
  doc.y = 100;
}

// ------titulo de una seccion dentro del pdf------
function dibujarSubtitulo(doc, texto) {
  asegurarEspacio(doc, 60);
  const y = doc.y;
  doc.fillColor(COLORES.titulo).font('Helvetica-Bold').fontSize(13).text(limpiarParaPdf(texto), MARGEN, y, { lineBreak: false });
  doc.x = MARGEN;
  doc.y = y + 24;
}

// ------cajitas con un numero grande y su titulo------
function dibujarTarjetas(doc, tarjetas) {
  const separacion = 10;
  const alto = 58;
  const ancho = (doc.page.width - MARGEN * 2 - separacion * (tarjetas.length - 1)) / tarjetas.length;
  const y = doc.y;
  tarjetas.forEach((tarjeta, i) => {
    const x = MARGEN + i * (ancho + separacion);
    doc.roundedRect(x, y, ancho, alto, 8).fill(COLORES.claro);
    doc.fillColor(COLORES.rosaOscuro).font('Helvetica-Bold').fontSize(20).text(String(tarjeta.valor), x, y + 10, { width: ancho, align: 'center', lineBreak: false });
    doc.fillColor(COLORES.suave).font('Helvetica').fontSize(8).text(limpiarParaPdf(tarjeta.titulo), x, y + 38, { width: ancho, align: 'center', lineBreak: false });
  });
  doc.x = MARGEN;
  doc.y = y + alto + 20;
}

// ------grafico de barras horizontales hecho con rectangulos------
function dibujarBarras(doc, datos) {
  const maximo = Math.max(1, ...datos.map((dato) => dato.total));
  const xBarra = MARGEN + 110;
  const anchoMaximo = doc.page.width - MARGEN * 2 - 110 - 40;
  datos.forEach((dato) => {
    asegurarEspacio(doc, 26);
    const y = doc.y;
    doc.fillColor(COLORES.texto).font('Helvetica').fontSize(10).text(limpiarParaPdf(dato.etiqueta), MARGEN, y + 2, { width: 105, lineBreak: false });
    doc.roundedRect(xBarra, y, anchoMaximo, 14, 7).fill(COLORES.fondoBarra);
    if (dato.total > 0) {
      doc.roundedRect(xBarra, y, Math.max(14, (anchoMaximo * dato.total) / maximo), 14, 7).fill(COLORES.rosa);
    }
    doc.fillColor(COLORES.texto).text(String(dato.total), xBarra + anchoMaximo + 8, y + 2, { width: 30, lineBreak: false });
    doc.x = MARGEN;
    doc.y = y + 24;
  });
  doc.y += 8;
}

// ------tabla con encabezado que se repite en cada pagina------
function dibujarTabla(doc, columnas, filas) {
  const altoFila = 22;
  const anchoTotal = columnas.reduce((suma, columna) => suma + columna.ancho, 0);
  let y = doc.y;

  // ------dibuja la fila de titulos------
  function dibujarCabecera() {
    doc.rect(MARGEN, y, anchoTotal, altoFila).fill(COLORES.rosa);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
    let x = MARGEN;
    columnas.forEach((columna) => {
      doc.text(columna.titulo, x + 6, y + 7, { width: columna.ancho - 12, align: columna.alinear || 'left', lineBreak: false });
      x += columna.ancho;
    });
    y += altoFila;
  }

  dibujarCabecera();
  if (filas.length === 0) {
    doc.fillColor(COLORES.suave).font('Helvetica').fontSize(10).text('No hay registros para mostrar', MARGEN + 6, y + 8, { lineBreak: false });
    y += altoFila;
  }

  filas.forEach((fila, indice) => {
    if (y + altoFila > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
      y = MARGEN;
      dibujarCabecera();
    }
    if (indice % 2 === 0) doc.rect(MARGEN, y, anchoTotal, altoFila).fill(COLORES.claro);
    doc.fillColor(COLORES.texto).font('Helvetica').fontSize(9);
    let x = MARGEN;
    columnas.forEach((columna, posicion) => {
      const texto = ajustarTexto(doc, fila[posicion], columna.ancho - 12);
      doc.text(texto, x + 6, y + 7, { width: columna.ancho - 12, align: columna.alinear || 'left', lineBreak: false });
      x += columna.ancho;
    });
    y += altoFila;
  });

  doc.x = MARGEN;
  doc.y = y + 12;
}

// ------pone "pagina x de y" abajo de cada hoja (necesita bufferpages: true)------
function agregarNumerosDePagina(doc) {
  const rango = doc.bufferedPageRange();
  for (let i = rango.start; i < rango.start + rango.count; i += 1) {
    doc.switchToPage(i);
    const margenAbajo = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.fillColor(COLORES.suave).font('Helvetica').fontSize(8).text(
      `Almara - Página ${i + 1} de ${rango.count}`,
      0,
      doc.page.height - 28,
      { width: doc.page.width, align: 'center', lineBreak: false },
    );
    doc.page.margins.bottom = margenAbajo;
  }
}

// ------------------------------------------------------------------------------------------
// ------parte 3: los 3 reportes en pdf------
// ------------------------------------------------------------------------------------------

// ------reporte general: tarjetas, barras por categoria e ingresos de los ultimos 7 dias------
async function armarReporteGeneral(doc) {
  const datos = await obtenerEstadisticas();
  const r = datos.resumen;
  dibujarEncabezado(doc, 'Reporte general del negocio');

  dibujarTarjetas(doc, [
    { valor: r.productosActivos, titulo: 'Productos activos' },
    { valor: r.productosInactivos, titulo: 'Productos inactivos' },
    { valor: r.clientesActivos, titulo: 'Clientes activos' },
    { valor: r.usuariosActivos, titulo: 'Usuarios activos' },
  ]);

  dibujarSubtitulo(doc, 'Productos activos por categoría');
  dibujarBarras(doc, datos.porCategoria.map((fila) => ({ etiqueta: fila.categoria, total: fila.total })));

  dibujarSubtitulo(doc, 'Ingresos al sistema en los últimos 7 días');
  dibujarBarras(doc, datos.ingresosPorDia.map((fila) => ({ etiqueta: fila.dia, total: fila.total })));
}

// ------reporte de productos: tabla con todos (activos e inactivos)------
async function armarReporteProductos(doc) {
  const { rows } = await consultar(
    'select nombre, categoria, precio, activo, actualizado_en from productos order by activo desc, categoria, nombre',
  );
  dibujarEncabezado(doc, 'Reporte de productos del menú');
  dibujarSubtitulo(doc, `Total de productos: ${rows.length}`);
  dibujarTabla(
    doc,
    [
      { titulo: 'Producto', ancho: 175 },
      { titulo: 'Categoría', ancho: 85 },
      { titulo: 'Precio', ancho: 70, alinear: 'right' },
      { titulo: 'Estado', ancho: 65 },
      { titulo: 'Última actualización', ancho: 120 },
    ],
    rows.map((p) => [p.nombre, p.categoria, `Bs. ${Number(p.precio).toFixed(2)}`, p.activo ? 'Activo' : 'Inactivo', formatearFechaHora(p.actualizado_en)]),
  );
}

// ------reporte de clientes: tabla con todos (activos e inactivos)------
async function armarReporteClientes(doc) {
  const { rows } = await consultar(
    'select nombre, telefono, correo, activo from clientes order by activo desc, nombre',
  );
  dibujarEncabezado(doc, 'Reporte de clientes');
  dibujarSubtitulo(doc, `Total de clientes: ${rows.length}`);
  dibujarTabla(
    doc,
    [
      { titulo: 'Nombre', ancho: 180 },
      { titulo: 'Teléfono', ancho: 105 },
      { titulo: 'Correo', ancho: 160 },
      { titulo: 'Estado', ancho: 70 },
    ],
    rows.map((c) => [c.nombre, c.telefono, c.correo || '-', c.activo ? 'Activo' : 'Inactivo']),
  );
}

const ARMADORES = {
  general: armarReporteGeneral,
  productos: armarReporteProductos,
  clientes: armarReporteClientes,
};

// ------get /reportes/pdf?tipo=general|productos|clientes: arma el pdf y lo manda como descarga------
export async function generarPdf(req, res) {
  const tipo = Object.hasOwn(ARMADORES, req.query.tipo) ? req.query.tipo : 'general';
  const doc = new PDFDocument({ size: 'A4', margin: MARGEN, bufferPages: true, info: { Title: `Reporte ${tipo} - Almara`, Author: 'Almara' } });

  // ------primero se dibuja todo y recien despues se conecta a la respuesta, asi si falla algo todavia se puede mandar un error json------
  await ARMADORES[tipo](doc);
  agregarNumerosDePagina(doc);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-${tipo}-almara.pdf"`);
  doc.pipe(res);
  doc.end();
}
