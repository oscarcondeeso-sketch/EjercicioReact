// Renta mensual de la vivienda, o «Sin datos» si no se conoce.
function Rent({ dwelling }) {
  return (
    <div className="rent">
      <p>{dwelling.renta ? `${dwelling.renta.toLocaleString('es-ES')} €/mes` : 'Sin datos'}</p>
    </div>
  );
}
export default Rent;
