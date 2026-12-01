import { Link } from "react-router-dom";
import Badge from "./ui/Badge";
import Specs from "./ui/Specs";
import Rent from "./ui/Rent";
import Card from "./ui/Card";
import EnergyBadge from "./ui/EnergyBadge";

// Tarjeta de una vivienda con enlace a su ficha.
// Si no está adjudicada, muestra también el botón de solicitar.
function DwellingCard({ dwelling }) {
  return (
    <Card>
      {/* Datos de la vivienda: estado, características, renta y eficiencia. */}
      <Badge dwelling={dwelling} />
      <Specs dwelling={dwelling} />
      <Rent dwelling={dwelling} />
      <EnergyBadge dwelling={dwelling} />

      {/* Enlace a la ficha completa. */}
      <Link to={`/viviendas/${dwelling.id}`}>
        Ver ficha<span className="oculto"> de la vivienda {dwelling.referencia}</span>
      </Link>

      {/* Si está libre, lleva al formulario con la vivienda y su convocatoria en la URL. */}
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
