// Etiqueta que indica si la vivienda está disponible o adjudicada.
function Badge({ dwelling }) {
  return (
    <div className={`badge ${dwelling.adjudicada ? 'adjudicada' : 'disponible'}`}>
      {dwelling.adjudicada ? 'Adjudicada' : 'Disponible'}
    </div>
  );
}
export default Badge;
