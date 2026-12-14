import { Link } from 'react-router-dom';
export function NoEncontrada() {
  return (
    <section className="pagina-simple">
      <h1>404 ♡</h1>
      <p>No encontramos esta página.</p>
      <Link to="/" className="btn">Volver a Almara</Link>
    </section>
  );
}
