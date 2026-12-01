// Características de una convocatoria.
function SpecsCon({ dwelling }) {
  return (
    <div className="specs-con">
      {/* Código y provincia. */}
      <p>{dwelling.codigo}</p>
      <p>{dwelling.provincia}</p>
      {/* Estado, número de viviendas y renta mínima. */}
      <p>Estado: {dwelling.estado}</p>
      <p>Unidades: {dwelling.unidades} </p>
      <p>Renta desde: {dwelling.rentaDesde} €</p>
    </div>
  );
}
export default SpecsCon;
