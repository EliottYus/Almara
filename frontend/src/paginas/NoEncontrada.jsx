// ------pagina que sale cuando la direccion no existe------
import { Link } from 'react-router-dom';

// ------mensaje simple con enlace para volver------
export function NoEncontrada() {
  return (
    <section className="pagina-simple">
      <h1>404 ♡</h1>
      <p>No encontramos esta página.</p>
      <Link to="/" className="btn">Volver a Almara</Link>
    </section>
  );
}
