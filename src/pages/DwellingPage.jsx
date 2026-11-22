import { Link, useNavigate, useParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Specs from "../components/ui/Specs";
import Rent from "../components/ui/Rent";
import EnergyBadge from "../components/ui/EnergyBadge";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import useSeleccion from "../hooks/useSeleccion.js";
import { MAX_VIVIENDAS } from "../context/SeleccionContext.jsx";
import { getConvocatoria, getVivienda } from "../api/api.js";

function DwellingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { estado, dispatch } = useSeleccion();

  // _embed no funciona con estos datos: se pide la vivienda y luego su convocatoria.
  const { datos, cargando, error, reintentar } = useFetch(
    async (signal) => {
      const vivienda = await getVivienda(id, signal);
      const convocatoria = await getConvocatoria(String(vivienda.convocatoriaId), signal);
      return { vivienda, convocatoria };
    },
    [id],
  );

  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando la vivienda…" />;
  if (error?.message.startsWith("Error 404")) {
    return (
      <StatusMessage tipo="vacio" titulo={`No existe la vivienda ${id}`}>
        <Link to="/viviendas">Volver al buscador</Link>
      </StatusMessage>
    );
  }
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  const { vivienda, convocatoria } = datos;
  const abierta = convocatoria.estado === "abierta";
  const yaElegida = estado.viviendas.includes(String(vivienda.id));
  const otraConvocatoria = estado.viviendas.length > 0 && estado.convocatoria !== String(vivienda.convocatoriaId);
  const llena = !otraConvocatoria && estado.viviendas.length >= MAX_VIVIENDAS;

  return (
    <>
      <title>{`Vivienda ${vivienda.referencia} · Teitos`}</title>
      <p>
        <Link to="/viviendas">‹ Volver al buscador</Link>
      </p>
      <h2>
        Vivienda {vivienda.referencia} en {vivienda.municipio}
      </h2>

      <article className="tarjeta ficha">
        <Badge dwelling={vivienda} />
        <Specs dwelling={vivienda} />
        <p>Dormitorios: {vivienda.dormitorios}</p>
        <p>Código postal: {vivienda.codigoPostal}</p>
        <Rent dwelling={vivienda} />
        <EnergyBadge dwelling={vivienda} />

        {vivienda.ascensor === false && vivienda.planta >= 1 && (
          <p className="aviso">
            <strong>⚠ Atención:</strong> está en una {vivienda.planta}ª planta sin ascensor.
          </p>
        )}
        {vivienda.accesibilidad == null && (
          <p className="aviso">
            No hay datos de accesibilidad de esta vivienda (no quiere decir que esté sin adaptar).
          </p>
        )}

        <p>{vivienda.descripcion}</p>
        <p>
          Convocatoria: <Link to={`/convocatorias/${convocatoria.id}`}>{convocatoria.codigo}</Link> ({convocatoria.estado})
        </p>

        {!vivienda.adjudicada && abierta && (
          <div className="hero-botones">
            {yaElegida ? (
              <button type="button" className="boton secundario" onClick={() => dispatch({ type: "quitar", id: vivienda.id })}>
                Quitar de mi solicitud
              </button>
            ) : (
              <button
                type="button"
                className="boton"
                disabled={llena}
                onClick={() => {
                  dispatch({ type: "anadir", vivienda });
                  navigate("/solicitud");
                }}
              >
                Añadir a mi solicitud
              </button>
            )}
            {llena && <p>Ya tienes {MAX_VIVIENDAS} viviendas en tu solicitud, que es el máximo.</p>}
            {otraConvocatoria && !yaElegida && (
              <p>Tu solicitud actual es de otra convocatoria: si añades esta, se empezará una nueva.</p>
            )}
          </div>
        )}
        {!abierta && !vivienda.adjudicada && <p>El plazo de esta convocatoria no está abierto.</p>}
      </article>
    </>
  );
}

export default DwellingPage;
