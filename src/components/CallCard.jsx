import { Link } from "react-router-dom";
import SpecsCon from "./ui/SpecsCon";
import Card from "./ui/Card";

function CallCard({ convocatoria }) {
  return (
    <Card>
      <SpecsCon dwelling={convocatoria} />
      <Link to={`/convocatorias/${convocatoria.id}`}>
        Ver convocatoria<span className="oculto"> {convocatoria.codigo}</span>
      </Link>
      {convocatoria.estado === "abierta" && (
        <Link className="boton" to={`/viviendas?convocatoria=${convocatoria.id}`}>
          Ver viviendas<span className="oculto"> de {convocatoria.codigo}</span>
        </Link>
      )}
    </Card>
  );
}

export default CallCard;
