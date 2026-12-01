import { Link, useParams } from "react-router-dom";
import SpecsCon from "../components/ui/SpecsCon";
import DwellingList from "../components/DwellingList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { getConvocatoria, getViviendasDeConvocatoria } from "../api/api.js";

// Ficha de una convocatoria con sus viviendas libres.
function ConvocatoriaPage() {
  // Lee el id de la URL y pide a la vez la convocatoria y sus viviendas.
  const { id } = useParams();
  const { datos, cargando, error, reintentar } = useFetch(
    async (signal) => {
      const [convocatoria, viviendas] = await Promise.all([
        getConvocatoria(id, signal),
        getViviendasDeConvocatoria(id, signal),
      ]);
      return { convocatoria, viviendas };
    },
    [id],
  );

  // Mientras carga o si falla, muestra solo el mensaje.
  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando la convocatoria…" />;
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  // Separa las viviendas que siguen libres.
  const { convocatoria, viviendas } = datos;
  const libres = viviendas.filter((v) => !v.adjudicada);

  return (
    <>
      {/* Título de la pestaña y enlace para volver. */}
      <title>{`Convocatoria ${convocatoria.codigo} · Teitos`}</title>
      <p>
        <Link to="/convocatorias">‹ Volver a las convocatorias</Link>
      </p>
      {/* Datos de la convocatoria: características, fechas y cuántas viviendas quedan. */}
      <h2>Convocatoria {convocatoria.codigo}</h2>
      <article className="tarjeta">
        <SpecsCon dwelling={convocatoria} />
        <p>Apertura: {convocatoria.fechaApertura} · Cierre: {convocatoria.fechaCierre} · Sorteo: {convocatoria.sorteo}</p>
        <p>
          {libres.length} viviendas libres y {viviendas.length - libres.length} adjudicadas.
        </p>
      </article>

      {/* Viviendas libres, o un mensaje si están todas adjudicadas. */}
      <section className="seccion">
        <h2>Viviendas libres</h2>
        {libres.length === 0 ? (
          <StatusMessage tipo="vacio" titulo="Todas las viviendas de esta convocatoria están adjudicadas" />
        ) : (
          <DwellingList dwellings={libres} />
        )}
      </section>
    </>
  );
}

export default ConvocatoriaPage;
