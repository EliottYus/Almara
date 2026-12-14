export function formatearPrecio(valor) {
  return `Bs. ${Number(valor).toFixed(2)}`;
}
export function formatearFechaHora(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('es-BO', { timeZone: 'America/La_Paz', dateStyle: 'short', timeStyle: 'medium' });
}
export function imagenDeProducto(producto) {
  return producto.imagenUrl || `https://placehold.co/400x300?text=${encodeURIComponent(producto.nombre)}`;
}
export function formatearSegundos(total) {
  const minutos = Math.floor(total / 60);
  const segundos = String(total % 60).padStart(2, '0');
  return `${minutos}:${segundos}`;
}
