import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
export function irASeccion(evento, id) {
  evento.preventDefault();
  const seccion = document.getElementById(id);
  if (seccion) seccion.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
export function Navbar() {
  const { usuario } = useAuth();

  return (
    <header className="navbar">
      <a href="#inicio" className="logo" onClick={(evento) => irASeccion(evento, 'inicio')}>
        Almara<span>♡</span>
      </a>

      <nav className="nav-links">
        <a href="#inicio" onClick={(evento) => irASeccion(evento, 'inicio')}>Inicio</a>
        <a href="#menu" onClick={(evento) => irASeccion(evento, 'menu')}>Nuestro menú</a>
        <a href="#promociones" onClick={(evento) => irASeccion(evento, 'promociones')}>Promociones</a>
        <a href="#nosotros" onClick={(evento) => irASeccion(evento, 'nosotros')}>Nosotros</a>
      </nav>

      <div className="nav-botones">
        <Link to={usuario ? '/panel' : '/login'} className="login-nav">
          {usuario ? 'Ir al panel' : 'Iniciar sesión'}
        </Link>

        <a href="#menu" className="boton-nav" onClick={(evento) => irASeccion(evento, 'menu')}>
          Ver menú ✿
        </a>
      </div>
    </header>
  );
}
