import CallCard from "./CallCard.jsx";

// Pinta una tarjeta por convocatoria, en rejilla o en lista.
function ConvocatoriaList({ convocatorias, vista }) {
  return (
    <div className={vista === "lista" ? "dwelling-list lista" : "dwelling-list"}>
      {convocatorias.map((c) => (
        <CallCard key={c.id} convocatoria={c} />
      ))}
    </div>
  );
}

export default ConvocatoriaList;
