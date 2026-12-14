// ------lista de rutas de la app: publicas, de autenticacion y del panel------
import { Route, Routes } from 'react-router-dom';
import { RutaProtegida } from './componentes/comunes/RutaProtegida.jsx';
import { Inicio } from './paginas/Inicio.jsx';
import { Login } from './paginas/Login.jsx';
import { NoEncontrada } from './paginas/NoEncontrada.jsx';
import { Recuperar } from './paginas/Recuperar.jsx';
import { Registro } from './paginas/Registro.jsx';
import { Restablecer } from './paginas/Restablecer.jsx';
import { Actividad } from './panel/Actividad.jsx';
import { Clientes } from './panel/Clientes.jsx';
import { Dashboard } from './panel/Dashboard.jsx';
import { LayoutPanel } from './panel/LayoutPanel.jsx';
import { Productos } from './panel/Productos.jsx';
import { Reportes } from './panel/Reportes.jsx';
import { Usuarios } from './panel/Usuarios.jsx';
import { ROLES } from './utils/constantes.js';

// ------componente raiz: decide que pagina se ve segun la direccion------
function App() {
  return (
    <div className="pagina">
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/restablecer" element={<Restablecer />} />

        <Route path="/panel" element={<RutaProtegida />}>
          <Route element={<LayoutPanel />}>
            <Route index element={<Dashboard />} />
            <Route path="productos" element={<Productos />} />
            <Route path="clientes" element={<Clientes />} />

            <Route element={<RutaProtegida roles={[ROLES.ADMIN]} />}>
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="reportes" element={<Reportes />} />
              <Route path="actividad" element={<Actividad />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Routes>
    </div>
  );
}

export default App;
