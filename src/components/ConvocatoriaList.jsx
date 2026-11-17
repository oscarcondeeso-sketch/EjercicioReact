import ConvocatoriaCard from './ConvocatoriaCard.jsx';

function ConvocatoriaList({ dwellings, vista }) {
  return (
    <div className={vista === "lista" ? "ConvocatoriaList lista" : "ConvocatoriaList"}>
      {dwellings.map(convocatorias => (
        <ConvocatoriaCard key={convocatorias.id} dwelling={convocatorias} />
      ))}
    </div>
  );
}
export default ConvocatoriaList;
