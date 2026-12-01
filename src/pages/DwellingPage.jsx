import { Link, useNavigate, useParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Specs from "../components/ui/Specs";
import Rent from "../components/ui/Rent";
import EnergyBadge from "../components/ui/EnergyBadge";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { MAX_VIVIENDAS, useSeleccion } from "../context/SeleccionContext.jsx";
import { getConvocatoria, getVivienda } from "../api/api.js";

// Ficha de una vivienda. Permite añadirla a la solicitud o quitarla si está libre
// y su convocatoria está abierta.
function DwellingPage() {
  // Id de la URL, función para cambiar de página y solicitud actual.
  const { id } = useParams();
  const navigate = useNavigate();
  const { estado, dispatch } = useSeleccion();

  // Pide la vivienda y después su convocatoria, porque el id de esta viene en la vivienda.
  const { datos, cargando, error, reintentar } = useFetch(
    async (signal) => {
      const vivienda = await getVivienda(id, signal);
      const convocatoria = await getConvocatoria(String(vivienda.convocatoriaId), signal);
      return { vivienda, convocatoria };
    },
    [id],
  );

  // Mensajes de carga, de vivienda inexistente (404) y de cualquier otro error.
  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando la vivienda…" />;
  if (error?.message.startsWith("Error 404")) {
    return (
      <StatusMessage tipo="vacio" titulo={`No existe la vivienda ${id}`}>
        <Link to="/viviendas">Volver al buscador</Link>
      </StatusMessage>
    );
  }
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  // Calcula qué se puede hacer: si el plazo está abierto, si la vivienda ya está elegida,
  // si la solicitud actual es de otra convocatoria y si ya está llena.
  const { vivienda, convocatoria } = datos;
  const abierta = convocatoria.estado === "abierta";
  const yaElegida = estado.viviendas.includes(String(vivienda.id));
  const otraConvocatoria = estado.viviendas.length > 0 && estado.convocatoria !== String(vivienda.convocatoriaId);
  const llena = !otraConvocatoria && estado.viviendas.length >= MAX_VIVIENDAS;

  return (
    <>
      {/* Título de la pestaña, enlace para volver y encabezado. */}
      <title>{`Vivienda ${vivienda.referencia} · Teitos`}</title>
      <p>
        <Link to="/viviendas">‹ Volver al buscador</Link>
      </p>
      <h2>
        Vivienda {vivienda.referencia} en {vivienda.municipio}
      </h2>

      <article className="tarjeta ficha">
        {/* Datos de la vivienda. */}
        <Badge dwelling={vivienda} />
        <Specs dwelling={vivienda} />
        <p>Dormitorios: {vivienda.dormitorios}</p>
        <p>Código postal: {vivienda.codigoPostal}</p>
        <Rent dwelling={vivienda} />
        <EnergyBadge dwelling={vivienda} />

        {/* Avisos: planta alta sin ascensor y falta de datos de accesibilidad. */}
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

        {/* Descripción y enlace a su convocatoria. */}
        <p>{vivienda.descripcion}</p>
        <p>
          Convocatoria: <Link to={`/convocatorias/${convocatoria.id}`}>{convocatoria.codigo}</Link> ({convocatoria.estado})
        </p>

        {/* Si se puede solicitar: botón para quitarla o añadirla (y pasar al formulario),
            más los avisos de solicitud llena o de otra convocatoria. */}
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
        {/* Si la vivienda está libre pero el plazo no está abierto, lo indica. */}
        {!abierta && !vivienda.adjudicada && <p>El plazo de esta convocatoria no está abierto.</p>}
      </article>
    </>
  );
}

export default DwellingPage;
