import Hero from "../components/Hero.jsx";
import CallCard from "../components/CallCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { contarViviendasLibres, getConvocatorias } from "../api/api.js";

function Home() {
  const convocatorias = useFetch((signal) => getConvocatorias(signal));
  const libres = useFetch((signal) => contarViviendasLibres(signal));

  const lista = convocatorias.datos ?? [];
  const abiertas = lista.filter((c) => c.estado === "abierta");

  return (
    <>
      <title>Teitos · Portada</title>
      <Hero
        disponibles={libres.datos ?? undefined}
        abiertas={convocatorias.datos ? abiertas.length : undefined}
        provincias={convocatorias.datos ? new Set(lista.map((c) => c.provincia)).size : undefined}
      />

      <section className="seccion">
        <h2>¿Cómo funciona?</h2>
        <ol className="pasos">
          <li>
            <span className="numero">1</span>
            <h3>Busca</h3>
            <p>Filtra las viviendas por provincia, ingresos, personas o accesibilidad.</p>
          </li>
          <li>
            <span className="numero">2</span>
            <h3>Elige</h3>
            <p>Añade hasta 5 viviendas a tu solicitud y ordénalas por preferencia.</p>
          </li>
          <li>
            <span className="numero">3</span>
            <h3>Solicita</h3>
            <p>Rellena tus datos y envía la solicitud. Puedes consultarla en «Mi solicitud».</p>
          </li>
        </ol>
      </section>

      <section className="seccion">
        <h2>Convocatorias abiertas</h2>
        {convocatorias.cargando && <StatusMessage tipo="cargando" titulo="Cargando convocatorias…" />}
        {convocatorias.error && <StatusMessage tipo="error" onReintentar={convocatorias.reintentar} />}
        {convocatorias.datos && abiertas.length === 0 && (
          <StatusMessage tipo="vacio" titulo="Ahora mismo no hay convocatorias abiertas" />
        )}
        {abiertas.length > 0 && (
          <div className="dwelling-list">
            {abiertas.map((c) => (
              <CallCard key={c.id} convocatoria={c} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default Home;
