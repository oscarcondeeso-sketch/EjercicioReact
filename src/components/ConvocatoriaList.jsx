import CallCard from './CallCard.jsx';

function ConvocatoriaList({ dwellings, vista }) {
  return (
    <div className={vista === "lista" ? "ConvocatoriaList lista" : "ConvocatoriaList"}>
      {dwellings.map(convocatoria => (
        <CallCard key={convocatoria.id} convocatoria={convocatoria} />
      ))}
    </div>
  );
}
export default ConvocatoriaList;
