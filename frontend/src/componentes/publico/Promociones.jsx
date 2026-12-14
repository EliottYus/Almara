// ------seccion de promociones (es contenido fijo, no sale de la base de datos)------

// ------lista de promociones que se muestran------
const PROMOCIONES = [
  {
    imagen: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600',
    alt: 'Pastel de chocolate',
    etiqueta: '¡Oferta especial!',
    titulo: 'Dulce momento ♡',
    texto: 'Una deliciosa sorpresa para compartir.',
    antes: 38,
    ahora: 30,
  },
  {
    imagen: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600',
    alt: 'Café y postre',
    etiqueta: 'Combo especial',
    titulo: 'Momento de café ✿',
    texto: 'Una bebida y algo dulce para acompañar.',
    antes: 32,
    ahora: 25,
  },
];

// ------dibuja las tarjetas de promocion------
export function Promociones() {
  return (
    <section className="promociones-section" id="promociones">
      <div className="titulo-section">
        <span className="subtitulo">OFERTAS CON MUCHO CARIÑO</span>

        <h2>
          Nuestras <span>promociones</span>
        </h2>

        <p>Pequeños antojos, precios especiales y mucha dulzura.</p>
      </div>

      <div className="promociones-grid">
        {PROMOCIONES.map((promo) => (
          <article className="promo-card" key={promo.titulo}>
            <div className="promo-imagen">
              <img src={promo.imagen} alt={promo.alt} loading="lazy" />
              <span className="promo-etiqueta">{promo.etiqueta}</span>
            </div>

            <div className="promo-info">
              <h3>{promo.titulo}</h3>
              <p>{promo.texto}</p>

              <div className="promo-precios">
                <span className="precio-anterior">Bs. {promo.antes}</span>
                <span className="precio-actual">Bs. {promo.ahora}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
