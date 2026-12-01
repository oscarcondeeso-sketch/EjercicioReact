import { Link } from "react-router-dom";
import SpecsCon from "./ui/SpecsCon";
import Card from "./ui/Card";

// Tarjeta de una convocatoria. Si está abierta, añade el enlace a sus viviendas.
function CallCard({ convocatoria }) {
  return (
    <Card>
      {/* Datos de la convocatoria y enlace a su ficha. El texto oculto es para lectores de pantalla. */}
      <SpecsCon dwelling={convocatoria} />
      <Link to={`/convocatorias/${convocatoria.id}`}>
        Ver convocatoria<span className="oculto"> {convocatoria.codigo}</span>
      </Link>
      {/* Solo si está abierta: enlace al buscador filtrado por esta convocatoria. */}
      {convocatoria.estado === "abierta" && (
        <Link className="boton" to={`/viviendas?convocatoria=${convocatoria.id}`}>
          Ver viviendas<span className="oculto"> de {convocatoria.codigo}</span>
        </Link>
      )}
    </Card>
  );
}

export default CallCard;
