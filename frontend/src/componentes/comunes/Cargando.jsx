// ------indicador de carga y mensaje de lista vacia------

// ------rueda con texto mientras se espera al servidor------
export function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="cargando" role="status">
      <span className="rueda" />
      <span>{texto}</span>
    </div>
  );
}

// ------mensaje cuando no hay nada que mostrar------
export function Vacio({ texto }) {
  return <p className="vacio">{texto}</p>;
}

// ------mensaje de error con boton para reintentar------
export function ErrorCarga({ mensaje, alReintentar }) {
  return (
    <div className="mensaje error">
      {mensaje}{' '}
      {alReintentar && (
        <button type="button" className="btn chico gris" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
