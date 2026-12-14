// ------panel de productos: agregar al menu, editar, desactivar y reactivar (eliminacion logica)------
import { useState } from 'react';
import { Campo, CampoSelect } from '../componentes/comunes/Campo.jsx';
import { Cargando, ErrorCarga, Vacio } from '../componentes/comunes/Cargando.jsx';
import { ModalConfirmar } from '../componentes/comunes/ModalConfirmar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useAvisos } from '../hooks/useAvisos.js';
import { useDatos } from '../hooks/useDatos.js';
import { useRetraso } from '../hooks/useRetraso.js';
import { api } from '../servicios/api.js';
import { CATEGORIAS } from '../utils/constantes.js';
import { formatearPrecio, imagenDeProducto } from '../utils/formato.js';
import { hayErrores, limpiarTexto, validarProducto } from '../utils/validaciones.js';

const FORMULARIO_VACIO = { nombre: '', categoria: 'Pasteles', precio: '', descripcion: '', imagenUrl: '' };

// ------pagina completa de productos------
export function Productos() {
  const { esAdmin } = useAuth();
  const { avisar } = useAvisos();

  const [campos, setCampos] = useState(FORMULARIO_VACIO);
  const [editando, setEditando] = useState(null);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [estado, setEstado] = useState('activos');
  const [categoria, setCategoria] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [pendiente, setPendiente] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const busquedaRetrasada = useRetraso(busqueda);
  const { datos: productos, cargando, error, recargar } = useDatos(
    () => api.productos.gestion({ estado, categoria, q: busquedaRetrasada.trim() }),
    [estado, categoria, busquedaRetrasada],
    []
  );

  // ------guarda lo que se escribe en un campo y borra su error------
  function cambiarCampo(nombre, valor) {
    setCampos((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setErrores((anteriores) => ({ ...anteriores, [nombre]: undefined }));
  }

  // ------deja el formulario limpio y en modo "agregar"------
  function limpiarFormulario() {
    setEditando(null);
    setCampos(FORMULARIO_VACIO);
    setErrores({});
  }

  // ------agregar producto al menu (si estamos editando, guarda los cambios)------
  async function guardarProducto(evento) {
    evento.preventDefault();
    if (guardando) return;

    const nuevosErrores = validarProducto(campos);
    setErrores(nuevosErrores);
    if (hayErrores(nuevosErrores)) return;

    const cuerpo = {
      nombre: limpiarTexto(campos.nombre),
      categoria: campos.categoria,
      precio: Number(String(campos.precio).replace(',', '.')),
      descripcion: limpiarTexto(campos.descripcion),
      imagenUrl: limpiarTexto(campos.imagenUrl),
    };

    setGuardando(true);
    try {
      if (editando !== null) {
        await api.productos.editar(editando, cuerpo);
        avisar('Producto actualizado correctamente');
      } else {
        await api.productos.crear(cuerpo);
        avisar('Producto agregado al menú');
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

  // ------carga un producto en el formulario para editarlo------
  function prepararEdicion(producto) {
    setEditando(producto.id);
    setCampos({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: String(producto.precio),
      descripcion: producto.descripcion,
      imagenUrl: producto.imagenUrl || '',
    });
    setErrores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------desactiva o reactiva el producto que se confirmo en la ventana------
  async function confirmarCambio() {
    if (!pendiente) return;
    setProcesando(true);
    try {
      const respuesta = pendiente.activar
        ? await api.productos.restaurar(pendiente.producto.id)
        : await api.productos.desactivar(pendiente.producto.id);
      avisar(respuesta.mensaje);
      if (editando === pendiente.producto.id) limpiarFormulario();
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
      <h2>Administración de productos</h2>

      <form onSubmit={guardarProducto} className="admin-form ancho" noValidate>
        <h3>{editando !== null ? 'Editar producto' : 'Agregar producto al menú'}</h3>
        <div className="fila-doble">
          <Campo
            etiqueta="Nombre del producto"
            value={campos.nombre}
            onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
            error={errores.nombre}
            maxLength={80}
          />
          <CampoSelect
            etiqueta="Categoría"
            value={campos.categoria}
            onChange={(evento) => cambiarCampo('categoria', evento.target.value)}
            error={errores.categoria}
            opciones={CATEGORIAS.map((nombre) => ({ valor: nombre, texto: nombre }))}
          />
        </div>
        <div className="fila-doble">
          <Campo
            etiqueta="Precio en Bs"
            tipo="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={campos.precio}
            onChange={(evento) => cambiarCampo('precio', evento.target.value)}
            error={errores.precio}
          />
          <Campo
            etiqueta="URL de la imagen (opcional)"
            tipo="url"
            value={campos.imagenUrl}
            onChange={(evento) => cambiarCampo('imagenUrl', evento.target.value)}
            error={errores.imagenUrl}
            maxLength={300}
          />
        </div>
        <Campo
          etiqueta="Descripción"
          value={campos.descripcion}
          onChange={(evento) => cambiarCampo('descripcion', evento.target.value)}
          error={errores.descripcion}
          maxLength={200}
        />
        <div className="fila-botones">
          <button type="submit" className="btn" disabled={guardando}>
            {guardando ? 'Guardando...' : editando !== null ? 'Guardar cambios' : 'Agregar producto'}
          </button>
          {editando !== null && (
            <button type="button" className="btn gris" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      <h3>Productos registrados</h3>
      <div className="filtros">
        <Campo
          etiqueta="Buscar"
          placeholder="Nombre o descripción"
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
        <CampoSelect
          etiqueta="Categoría"
          value={categoria}
          onChange={(evento) => setCategoria(evento.target.value)}
          opciones={[{ valor: '', texto: 'Todas' }, ...CATEGORIAS.map((nombre) => ({ valor: nombre, texto: nombre }))]}
        />
      </div>

      {cargando && <Cargando texto="Cargando productos..." />}
      {error && <ErrorCarga mensaje={error} alReintentar={recargar} />}
      {!cargando && !error && productos.length === 0 && <Vacio texto="No hay productos con estos filtros." />}

      {productos.length > 0 && (
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Foto</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((producto) => (
                <tr key={producto.id} className={producto.activo ? '' : 'inactivo'}>
                  <td><img className="mini-foto" src={imagenDeProducto(producto)} alt="" loading="lazy" /></td>
                  <td>
                    <strong>{producto.nombre}</strong>
                    <br />
                    <small>{producto.descripcion}</small>
                  </td>
                  <td>{producto.categoria}</td>
                  <td>{formatearPrecio(producto.precio)}</td>
                  <td>
                    <span className={`insignia ${producto.activo ? 'ok' : 'off'}`}>
                      {producto.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="celda-acciones">
                    <button type="button" className="btn chico gris" onClick={() => prepararEdicion(producto)}>
                      Editar
                    </button>
                    {esAdmin && (
                      <button
                        type="button"
                        className={`btn chico ${producto.activo ? 'peligro' : ''}`}
                        onClick={() => setPendiente({ producto, activar: !producto.activo })}
                      >
                        {producto.activo ? 'Desactivar' : 'Reactivar'}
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
        titulo={pendiente?.activar ? 'Reactivar producto' : 'Desactivar producto'}
        texto={
          pendiente?.activar
            ? `"${pendiente?.producto.nombre}" volverá a aparecer en el menú público.`
            : `"${pendiente?.producto.nombre}" dejará de aparecer en el menú público. Se puede reactivar después.`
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
