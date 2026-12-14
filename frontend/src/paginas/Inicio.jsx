// ------pagina publica: portada, menu, promociones y nosotros------
import { Footer } from '../componentes/publico/Footer.jsx';
import { Hero } from '../componentes/publico/Hero.jsx';
import { Menu } from '../componentes/publico/Menu.jsx';
import { Navbar } from '../componentes/publico/Navbar.jsx';
import { Nosotros } from '../componentes/publico/Nosotros.jsx';
import { Promociones } from '../componentes/publico/Promociones.jsx';

// ------junta todas las secciones publicas en orden------
export function Inicio() {
  return (
    <>
      <Navbar />
      <Hero />
      <div className="separador"><span>✿</span> Un mundo de pequeños antojos <span>✿</span></div>
      <Menu />
      <Promociones />
      <Nosotros />
      <Footer />
    </>
  );
}
