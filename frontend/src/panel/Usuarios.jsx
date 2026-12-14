// ------panel de usuarios (solo administrador): cambiar rol, desactivar, reactivar y desbloquear------
import { useState } from 'react';
import { Campo, CampoSelect } from '../componentes/comunes/Campo.jsx';
import { Cargando, ErrorCarga, Vacio } from '../componentes/comunes/Cargando.jsx';
import { ModalConfirmar } from '../componentes/comunes/ModalConfirmar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useAvisos } from '../hooks/useAvisos.js';
import { useDatos } from '../hooks/useDatos.js';
import { useRetraso } from '../hooks/useRetraso.js';
import { api } from '../servicios/api.js';
import { NOMBRE_ROL, ROLES } from '../utils/constantes.js';
import { formatearSegundos } from '../utils/formato.js';
import { hayErrores, limpiarTexto, validarUsuario } from '../utils/validaciones.js';

// ------pagina completa de usuarios------
export function Usuarios() {
  const { usuario: yo } = useAuth();
  const { avisar } = useAvisos();

  const [editando, setEditando] = useState(null);
  const [campos, setCampos] = useState({ nombre: '', correo: '', rol: ROLES.EMPLEADO });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [estado, setEstado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [pendiente, setPendiente] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const busquedaRetrasada = useRetraso(busqueda);
  const { datos: usuarios, cargando, error, recargar } = useDatos(
    () => api.usuarios.listar({ estado, q: busquedaRetrasada.trim() }),
    [estado, busquedaRetrasada],
    []
  );

  // ------guarda lo que se escribe en un campo y borra su error------
  function cambiarCampo(nombre, valor) {
    setCampos((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setErrores((anteriores) => ({ ...anteriores, [nombre]: undefined }));
  }

  // ------cierra el formulario de edicion------
  function cancelarEdicion() {
    setEditando(null);
    setErrores({});
  }

  // ------abre el formulario con los datos del usuario------
  function prepararEdicion(usuario) {
    setEditando(usuario.id);
    setCampos({ nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol });
    setErrores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------guarda los cambios de nombre, correo o rol------
  async function guardarUsuario(evento) {
    evento.preventDefault();
    if (guardando) return;

    const nuevosErrores = validarUsuario(campos);
    setErrores(nuevosErrores);
    if (hayErrores(nuevosErrores)) return;

    setGuardando(true);
    try {
      await api.usuarios.editar(editando, {
        nombre: limpiarTexto(campos.nombre),
        correo: limpiarTexto(campos.correo).toLowerCase(),
        rol: campos.rol,
      });
      avisar('Usuario actualizado correctamente');
      cancelarEdicion();
      recargar();
    } catch (falla) {
      setErrores(falla.errores || {});
      avisar(falla.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  // ------quita el bloqueo por intentos fallidos de un usuario------
  async function desbloquear(usuario) {
    try {
      const respuesta = await api.usuarios.desbloquear(usuario.id);
      avisar(respuesta.mensaje);
      recargar();
    } catch (falla) {
      avisar(falla.message, 'error');
    }
  }

  // ------desactiva o reactiva el usuario que se confirmo en la ventana------
  async function confirmarCambio() {
    if (!pendiente) return;
    setProcesando(true);
    try {
      const respuesta = pendiente.activar
        ? await api.usuarios.restaurar(pendiente.usuario.id)
        : await api.usuarios.desactivar(pendiente.usuario.id);
      avisar(respuesta.mensaje);
      setPendiente(null);
      recargar();
    } catch (falla) {
      avisar(falla.message, 'error');
      setPendiente(null);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <section className="admin-section">
      <h2>Administración de usuarios 🔑</h2>
      <p>Los empleados se registran solos desde la pantalla de registro. Aquí puedes cambiar su rol, activarlos o desactivarlos.</p>

      {editando !== null && (
        <form onSubmit={guardarUsuario} className="admin-form ancho" noValidate>
          <h3>Editar usuario</h3>
          <Campo
            etiqueta="Nombre completo"
            value={campos.nombre}
            onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
            error={errores.nombre}
            maxLength={80}
          />
          <div className="fila-doble">
            <Campo
              etiqueta="Correo"
              tipo="email"
              value={campos.correo}
              onChange={(evento) => cambiarCampo('correo', evento.target.value)}
              error={errores.correo}
              maxLength={120}
            />
            <CampoSelect
              etiqueta="Rol"
              value={campos.rol}
              onChange={(evento) => cambiarCampo('rol', evento.target.value)}
              error={errores.rol}
              opciones={Object.values(ROLES).map((rol) => ({ valor: rol, texto: NOMBRE_ROL[rol] }))}
            />
          </div>
          <div className="fila-botones">
            <button type="submit" className="btn" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" className="btn gris" onClick={cancelarEdicion}>
              Cancelar edición
            </button>
          </div>
        </form>
      )}

      <div className="filtros">
        <Campo
          etiqueta="Buscar"
          placeholder="Nombre, usuario o correo"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <CampoSelect
          etiqueta="Estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value)}
          opciones={[
            { valor: 'todos', texto: 'Todos' },
            { valor: 'activos', texto: 'Activos' },
            { valor: 'inactivos', texto: 'Inactivos' },
          ]}
        />
      </div>

      {cargando && <Cargando texto="Cargando usuarios..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}
      {!cargando && !error && usuarios.length === 0 && <Vacio texto="No hay usuarios con estos filtros." />}

      {usuarios.length > 0 && (
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id} className={usuario.activo ? '' : 'inactivo'}>
                  <td><strong>{usuario.nombre}</strong></td>
                  <td>{usuario.usuario}</td>
                  <td>{usuario.correo}</td>
                  <td><span className="insignia rol">{NOMBRE_ROL[usuario.rol] || usuario.rol}</span></td>
                  <td>
                    <span className={`insignia ${usuario.activo ? 'ok' : 'off'}`}>
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </span>{' '}
                    {usuario.bloqueado && (
                      <span className="insignia aviso">Bloqueado {formatearSegundos(usuario.segundosBloqueo)}</span>
                    )}
                  </td>
                  <td className="celda-acciones">
                    <button type="button" className="btn chico gris" onClick={() => prepararEdicion(usuario)}>
                      Editar
                    </button>
                    {usuario.bloqueado && (
                      <button type="button" className="btn chico" onClick={() => desbloquear(usuario)}>
                        Desbloquear
                      </button>
                    )}
                    {usuario.id !== yo.id && (
                      <button
                        type="button"
                        className={`btn chico ${usuario.activo ? 'peligro' : ''}`}
                        onClick={() => setPendiente({ usuario, activar: !usuario.activo })}
                      >
                        {usuario.activo ? 'Desactivar' : 'Reactivar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalConfirmar
        abierto={Boolean(pendiente)}
        titulo={pendiente?.activar ? 'Reactivar usuario' : 'Desactivar usuario'}
        texto={
          pendiente?.activar
            ? `${pendiente?.usuario.nombre} podrá iniciar sesión otra vez.`
            : `${pendiente?.usuario.nombre} ya no podrá iniciar sesión y se cerrarán sus sesiones abiertas.`
        }
        textoBoton={pendiente?.activar ? 'Reactivar' : 'Desactivar'}
        peligro={!pendiente?.activar}
        ocupado={procesando}
        alConfirmar={confirmarCambio}
        alCancelar={() => setPendiente(null)}
      />
    </section>
  );
}
