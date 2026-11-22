import { Link, useParams } from "react-router-dom";
import SpecsCon from "../components/ui/SpecsCon";
import DwellingList from "../components/DwellingList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { getConvocatoria, getViviendasDeConvocatoria } from "../api/api.js";

function ConvocatoriaPage() {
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

  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando la convocatoria…" />;
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  const { convocatoria, viviendas } = datos;
  const libres = viviendas.filter((v) => !v.adjudicada);

  return (
    <>
      <title>{`Convocatoria ${convocatoria.codigo} · Teitos`}</title>
      <p>
        <Link to="/convocatorias">‹ Volver a las convocatorias</Link>
      </p>
      <h2>Convocatoria {convocatoria.codigo}</h2>
      <article className="tarjeta">
        <SpecsCon dwelling={convocatoria} />
        <p>Apertura: {convocatoria.fechaApertura} · Cierre: {convocatoria.fechaCierre} · Sorteo: {convocatoria.sorteo}</p>
        <p>
          {libres.length} viviendas libres y {viviendas.length - libres.length} adjudicadas.
        </p>
      </article>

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
