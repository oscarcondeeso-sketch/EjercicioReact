import { Link } from "react-router-dom";
import Badge from "./ui/Badge";
import Specs from "./ui/Specs";
import Rent from "./ui/Rent";
import Card from "./ui/Card";
import EnergyBadge from "./ui/EnergyBadge";

function DwellingCard({ dwelling, variante = "rejilla" }) {
  return (
    <Card>
      <Badge dwelling={dwelling} />
      <Specs dwelling={dwelling} />
      <Rent dwelling={dwelling} />
      <EnergyBadge dwelling={dwelling} />

      <Link to={`/viviendas/${dwelling.id}`}>
        Ver ficha<span className="oculto"> de la vivienda {dwelling.referencia}</span>
      </Link>

      {!dwelling.adjudicada && (
        <Link
          className="boton"
          to={`/solicitud?convocatoria=${dwelling.convocatoriaId}&vivienda=${dwelling.id}`}
        >
          Solicitar
        </Link>
      )}
    </Card>
  );
}

export default DwellingCard;
