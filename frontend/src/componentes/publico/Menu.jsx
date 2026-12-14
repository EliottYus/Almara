// ------seccion del menu: trae los productos activos del backend y los filtra por categoria------
import { useEffect, useState } from 'react';
import { api } from '../../servicios/api.js';
import { useDatos } from '../../hooks/useDatos.js';
import { CATEGORIAS } from '../../utils/constantes.js';
import { TarjetaProducto } from './TarjetaProducto.jsx';

// ------segundos de espera antes de avisar que el servidor gratis esta despertando------
const SEGUNDOS_AVISO_LENTO = 4;

// ------menu publico (solo se ven los productos activos, el backend ya los filtra)------
export function Menu() {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [tardando, setTardando] = useState(false);
  const { datos: productos, cargando, error, recargar } = useDatos(() => api.productos.menu(), [], []);

  // ------si tarda mucho se muestra un mensaje explicando el arranque del servidor------
  useEffect(() => {
    if (!cargando) return undefined;
    const espera = setTimeout(() => setTardando(true), SEGUNDOS_AVISO_LENTO * 1000);
    return () => {
      clearTimeout(espera);
      setTardando(false);
    };
  }, [cargando]);

  const categorias = ['Todos', ...CATEGORIAS];
  const productosFiltrados = productos.filter(
    (producto) => categoriaSeleccionada === 'Todos' || producto.categoria === categoriaSeleccionada
  );

  return (
    <section className="menu-section" id="menu">
      <h2>Nuestro menú</h2>

      <div className="categorias">
        {categorias.map((categoria) => (
          <button
            key={categoria}
            type="button"
            className={categoriaSeleccionada === categoria ? 'categoria-btn activa' : 'categoria-btn'}
            onClick={() => setCategoriaSeleccionada(categoria)}
          >
            {categoria}
          </button>
        ))}
      </div>

      {cargando && (
        <div className="menu-estado">
          <div className="cargando"><span className="rueda" /> Cargando el menú...</div>
          {tardando && <p>El servidor gratuito está despertando, puede tardar hasta un minuto la primera vez ♡</p>}
        </div>
      )}

      {error && (
        <div className="menu-estado">
          <p>{error}</p>
          <button type="button" className="btn chico" onClick={recargar}>Reintentar</button>
        </div>
      )}

      {!cargando && !error && productosFiltrados.length === 0 && (
        <p className="menu-estado">Todavía no hay productos en esta categoría.</p>
      )}

      <div className="productos-grid">
        {productosFiltrados.map((producto) => (
          <TarjetaProducto key={producto.id} producto={producto} />
        ))}
      </div>
    </section>
  );
}
