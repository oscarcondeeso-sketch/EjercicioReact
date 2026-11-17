import { Link } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import datos from "../../db.json";

function Home() {
  const abiertas = datos.convocatorias.filter((c) => c.estado === "abierta");

  return (
    <>
      <title>Teitos · Portada</title>
      <Hero />

      <section className="seccion">
        <h2>¿Cómo funciona?</h2>
        <ol className="pasos">
          <li>
            <span className="numero">1</span>
            <h3>Busca</h3>
            <p>Filtra las viviendas por provincia, convocatoria o municipio.</p>
          </li>
          <li>
            <span className="numero">2</span>
            <h3>Elige</h3>
            <p>Pulsa en «Solicitar» en la vivienda que más te guste.</p>
          </li>
          <li>
            <span className="numero">3</span>
            <h3>Solicita</h3>
            <p>Rellena tus datos y envía la solicitud. ¡Así de fácil!</p>
          </li>
        </ol>
      </section>

      <section className="seccion">
        <h2>Convocatorias abiertas</h2>
        <div className="dwelling-list">
          {abiertas.map((c) => (
            <article key={c.id} className="tarjeta">
              <div className="badge disponible">Abierta</div>
              <h3>{c.codigo}</h3>
              <p>{c.provincia}</p>
              <p>{c.unidades} viviendas · cierra el {c.fechaCierre}</p>
              <Link to={`/viviendas?convocatoria=${c.id}`}>Ver viviendas</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default Home;
