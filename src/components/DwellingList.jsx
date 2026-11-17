import DwellingCard from './DwellingCard';

function DwellingList({ dwellings, vista }) {
  return (
    <div className={vista === "lista" ? "dwelling-list lista" : "dwelling-list"}>
      {dwellings.map(vivienda => (
        <DwellingCard key={vivienda.id} dwelling={vivienda} />
      ))}
    </div>
  );
}
export default DwellingList;
