import Hero from "../components/Hero.jsx";
import ConvocatoriaList from "../components/ConvocatoriaList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { contarViviendasLibres, getConvocatorias } from "../api/api.js";

// Portada: estadísticas, pasos a seguir y convocatorias abiertas.
function Home() {
  // Pide por separado las convocatorias y el número de viviendas libres.
  const convocatorias = useFetch(getConvocatorias);
  const libres = useFetch(contarViviendasLibres);

  // De todas las convocatorias se queda con las abiertas.
  const lista = convocatorias.datos;
  const abiertas = lista?.filter((c) => c.estado === "abierta") ?? [];

  return (
    <>
      <title>Teitos · Portada</title>
      {/* Presentación con las estadísticas. El Set cuenta las provincias sin repetir. */}
      <Hero
        disponibles={libres.datos}
        abiertas={lista && abiertas.length}
        provincias={lista && new Set(lista.map((c) => c.provincia)).size}
      />

      {/* Explicación de los tres pasos para conseguir vivienda. */}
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

      {/* Convocatorias abiertas, o el mensaje de carga, error o vacío que toque. */}
      <section className="seccion">
        <h2>Convocatorias abiertas</h2>
        {convocatorias.cargando && <StatusMessage tipo="cargando" titulo="Cargando convocatorias…" />}
        {convocatorias.error && <StatusMessage tipo="error" onReintentar={convocatorias.reintentar} />}
        {lista && abiertas.length === 0 && (
          <StatusMessage tipo="vacio" titulo="Ahora mismo no hay convocatorias abiertas" />
        )}
        {abiertas.length > 0 && <ConvocatoriaList convocatorias={abiertas} />}
      </section>
    </>
  );
}

export default Home;
