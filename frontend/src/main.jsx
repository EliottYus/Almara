// ------punto de entrada del frontend: monta react y los contextos------
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './contexto/AuthContext.jsx';
import { AvisosProvider } from './contexto/AvisosContext.jsx';
import './estilos/index.css';
import './estilos/publico.css';
import './estilos/panel.css';
import './estilos/nuevo.css';

// ------se usa hashrouter porque github pages no sabe volver a index.html en rutas como /panel------
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AvisosProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </AvisosProvider>
    </HashRouter>
  </StrictMode>
);
