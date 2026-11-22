import { Link } from "react-router-dom";

// Los datos llegan de la página (Home), que los pide a la API.
function Hero({ disponibles = "–", abiertas = "–", provincias = "–" }) {
  return (
    <section className="hero">
      <h2>Tu casa, a un precio justo</h2>
      <p>
        Encuentra tu vivienda en nuestro portal de alquiler público asequible.
        Explora las viviendas, consulta las convocatorias y presenta tu solicitud.
      </p>

      <div className="hero-botones">
        <Link to="/viviendas" className="boton">Buscar vivienda</Link>
        <Link to="/convocatorias" className="boton secundario">Ver convocatorias</Link>
      </div>

      <ul className="estadisticas">
        <li>
          <strong>{disponibles}</strong>
          <span>viviendas disponibles</span>
        </li>
        <li>
          <strong>{abiertas}</strong>
          <span>convocatorias abiertas</span>
        </li>
        <li>
          <strong>{provincias}</strong>
          <span>provincias</span>
        </li>
      </ul>
    </section>
  );
}

export default Hero;
