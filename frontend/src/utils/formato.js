// ------funciones para mostrar precios, fechas e imagenes------

// ------precio en bolivianos con 2 decimales------
export function formatearPrecio(valor) {
  return `Bs. ${Number(valor).toFixed(2)}`;
}

// ------fecha y hora en la zona horaria de bolivia------
export function formatearFechaHora(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('es-BO', { timeZone: 'America/La_Paz', dateStyle: 'short', timeStyle: 'medium' });
}

// ------si el producto no tiene foto se usa una imagen de relleno con su nombre------
export function imagenDeProducto(producto) {
  return producto.imagenUrl || `https://placehold.co/400x300?text=${encodeURIComponent(producto.nombre)}`;
}

// ------convierte segundos en m:ss (para la cuenta regresiva del bloqueo)------
export function formatearSegundos(total) {
  const minutos = Math.floor(total / 60);
  const segundos = String(total % 60).padStart(2, '0');
  return `${minutos}:${segundos}`;
}
