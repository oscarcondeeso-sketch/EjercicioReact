import { Link } from "react-router-dom";

// Presentación de la portada: texto, botones y estadísticas.
// Mientras no llega un dato muestra un guion.
function Hero({ disponibles, abiertas, provincias }) {
  return (
    <section className="hero">
      {/* Título y texto de presentación. */}
      <h2>Tu casa, a un precio justo</h2>
      <p>
        Encuentra tu vivienda en nuestro portal de alquiler público asequible.
        Explora las viviendas, consulta las convocatorias y presenta tu solicitud.
      </p>

      {/* Accesos directos a viviendas y convocatorias. */}
      <div className="hero-botones">
        <Link to="/viviendas" className="boton">Buscar vivienda</Link>
        <Link to="/convocatorias" className="boton secundario">Ver convocatorias</Link>
      </div>

      {/* Recorre los tres pares [valor, texto] y pinta cada estadística. */}
      <ul className="estadisticas">
        {[
          [disponibles, "viviendas disponibles"],
          [abiertas, "convocatorias abiertas"],
          [provincias, "provincias"],
        ].map(([valor, texto]) => (
          <li key={texto}>
            <strong>{valor ?? "–"}</strong>
            <span>{texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Hero;
