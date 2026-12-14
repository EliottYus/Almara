// ------panel de clientes: registrar, editar, desactivar y reactivar (eliminacion logica)------
import { useState } from 'react';
import { Campo, CampoSelect } from '../componentes/comunes/Campo.jsx';
import { Cargando, ErrorCarga, Vacio } from '../componentes/comunes/Cargando.jsx';
import { ModalConfirmar } from '../componentes/comunes/ModalConfirmar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useAvisos } from '../hooks/useAvisos.js';
import { useDatos } from '../hooks/useDatos.js';
import { useRetraso } from '../hooks/useRetraso.js';
import { api } from '../servicios/api.js';
import { hayErrores, limpiarTexto, validarCliente } from '../utils/validaciones.js';

const FORMULARIO_VACIO = { nombre: '', telefono: '', correo: '' };

// ------pagina completa de clientes------
export function Clientes() {
  const { esAdmin } = useAuth();
  const { avisar } = useAvisos();

  const [campos, setCampos] = useState(FORMULARIO_VACIO);
  const [editando, setEditando] = useState(null);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [estado, setEstado] = useState('activos');
  const [busqueda, setBusqueda] = useState('');
  const [pendiente, setPendiente] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const busquedaRetrasada = useRetraso(busqueda);
  const { datos: clientes, cargando, error, recargar } = useDatos(
    () => api.clientes.listar({ estado, q: busquedaRetrasada.trim() }),
    [estado, busquedaRetrasada],
    []
  );

  // ------guarda lo que se escribe en un campo y borra su error------
  function cambiarCampo(nombre, valor) {
    setCampos((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setErrores((anteriores) => ({ ...anteriores, [nombre]: undefined }));
  }

  // ------deja el formulario limpio y en modo "registrar"------
  function limpiarFormulario() {
    setEditando(null);
    setCampos(FORMULARIO_VACIO);
    setErrores({});
  }

  // ------registra un cliente nuevo (o guarda los cambios si se esta editando)------
  async function guardarCliente(evento) {
    evento.preventDefault();
    if (guardando) return;

    const nuevosErrores = validarCliente(campos);
    setErrores(nuevosErrores);
    if (hayErrores(nuevosErrores)) return;

    const cuerpo = {
      nombre: limpiarTexto(campos.nombre),
      telefono: limpiarTexto(campos.telefono),
      correo: limpiarTexto(campos.correo).toLowerCase(),
    };

    setGuardando(true);
    try {
      if (editando !== null) {
        await api.clientes.editar(editando, cuerpo);
        avisar('Cliente actualizado correctamente');
      } else {
        await api.clientes.crear(cuerpo);
        avisar('Cliente registrado correctamente');
      }
      limpiarFormulario();
      recargar();
    } catch (falla) {
      setErrores(falla.errores || {});
      avisar(falla.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  // ------carga un cliente en el formulario para editarlo------
  function prepararEdicion(cliente) {
    setEditando(cliente.id);
    setCampos({ nombre: cliente.nombre, telefono: cliente.telefono, correo: cliente.correo || '' });
    setErrores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------desactiva o reactiva el cliente que se confirmo en la ventana------
  async function confirmarCambio() {
    if (!pendiente) return;
    setProcesando(true);
    try {
      const respuesta = pendiente.activar
        ? await api.clientes.restaurar(pendiente.cliente.id)
        : await api.clientes.desactivar(pendiente.cliente.id);
      avisar(respuesta.mensaje);
      if (editando === pendiente.cliente.id) limpiarFormulario();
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
      <h2>Administración de clientes ♡</h2>
      <p>Registra y consulta los clientes de Almara.</p>

      <form onSubmit={guardarCliente} className="admin-form ancho" noValidate>
        <h3>{editando !== null ? 'Editar cliente' : 'Registrar nuevo cliente'}</h3>
        <Campo
          etiqueta="Nombre completo"
          value={campos.nombre}
          onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
          error={errores.nombre}
          maxLength={80}
        />
        <div className="fila-doble">
          <Campo
            etiqueta="Teléfono"
            tipo="tel"
            value={campos.telefono}
            onChange={(evento) => cambiarCampo('telefono', evento.target.value)}
            error={errores.telefono}
            maxLength={20}
          />
          <Campo
            etiqueta="Correo (opcional)"
            tipo="email"
            value={campos.correo}
            onChange={(evento) => cambiarCampo('correo', evento.target.value)}
            error={errores.correo}
            maxLength={120}
          />
        </div>
        <div className="fila-botones">
          <button type="submit" className="btn" disabled={guardando}>
            {guardando ? 'Guardando...' : editando !== null ? 'Guardar cambios' : 'Registrar cliente'}
          </button>
          {editando !== null && (
            <button type="button" className="btn gris" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      <h3>Clientes registrados</h3>
      <div className="filtros">
        <Campo
          etiqueta="Buscar"
          placeholder="Nombre, teléfono o correo"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <CampoSelect
          etiqueta="Estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value)}
          opciones={[
            { valor: 'activos', texto: 'Activos' },
            { valor: 'inactivos', texto: 'Inactivos' },
            { valor: 'todos', texto: 'Todos' },
          ]}
        />
      </div>

      {cargando && <Cargando texto="Cargando clientes..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}
      {!cargando && !error && clientes.length === 0 && <Vacio texto="No hay clientes con estos filtros." />}

      {clientes.length > 0 && (
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id} className={cliente.activo ? '' : 'inactivo'}>
                  <td><strong>{cliente.nombre}</strong></td>
                  <td>{cliente.telefono}</td>
                  <td>{cliente.correo || '-'}</td>
                  <td>
                    <span className={`insignia ${cliente.activo ? 'ok' : 'off'}`}>
                      {cliente.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="celda-acciones">
                    <button type="button" className="btn chico gris" onClick={() => prepararEdicion(cliente)}>
                      Editar
                    </button>
                    {cliente.activo && (
                      <button type="button" className="btn chico peligro" onClick={() => setPendiente({ cliente, activar: false })}>
                        Desactivar
                      </button>
                    )}
                    {!cliente.activo && esAdmin && (
                      <button type="button" className="btn chico" onClick={() => setPendiente({ cliente, activar: true })}>
                        Reactivar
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
        titulo={pendiente?.activar ? 'Reactivar cliente' : 'Desactivar cliente'}
        texto={
          pendiente?.activar
            ? `${pendiente?.cliente.nombre} volverá a la lista de clientes activos.`
            : `${pendiente?.cliente.nombre} pasará a inactivo. Sus datos no se borran y un administrador puede reactivarlo.`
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
