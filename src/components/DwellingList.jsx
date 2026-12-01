import DwellingCard from "./DwellingCard.jsx";

// Pinta una tarjeta por vivienda, en rejilla o en lista.
function DwellingList({ dwellings, vista }) {
  return (
    <div className={vista === "lista" ? "dwelling-list lista" : "dwelling-list"}>
      {dwellings.map((v) => (
        <DwellingCard key={v.id} dwelling={v} />
      ))}
    </div>
  );
}

export default DwellingList;
