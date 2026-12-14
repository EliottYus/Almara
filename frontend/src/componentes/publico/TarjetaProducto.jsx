import { formatearPrecio, imagenDeProducto } from '../../utils/formato.js';
export function TarjetaProducto({ producto }) {
  return (
    <article className="producto-card">
      <div className="producto-imagen">
        <img src={imagenDeProducto(producto)} alt={producto.nombre} loading="lazy" />
        <span className="producto-corazon">♡</span>
      </div>

      <div className="producto-info">
        <h3>{producto.nombre}</h3>
        <p>{producto.descripcion}</p>

        <div className="producto-pie">
          <span className="precio">{formatearPrecio(producto.precio)}</span>
          <span className="etiqueta-producto">{producto.categoria}</span>
        </div>
      </div>
    </article>
  );
}
