export function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="cargando" role="status">
      <span className="rueda" />
      <span>{texto}</span>
    </div>
  );
}
export function Vacio({ texto }) {
  return <p className="vacio">{texto}</p>;
}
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
