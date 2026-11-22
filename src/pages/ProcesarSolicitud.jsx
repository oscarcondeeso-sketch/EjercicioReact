import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SolicitudForm from "../components/SolicitudForm.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import useSeleccion from "../hooks/useSeleccion.js";
import {
  buscarSolicitudesPorDni,
  crearSolicitud,
  getConvocatorias,
  getViviendasDeConvocatoria,
  modificarSolicitud,
} from "../api/api.js";

function ProcesarSolicitud() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { estado, dispatch } = useSeleccion();

  // El botón «Solicitar» de una tarjeta llega con ?convocatoria=X&vivienda=Y.
  useEffect(() => {
    const vivienda = params.get("vivienda");
    const convocatoria = params.get("convocatoria");
    if (vivienda && convocatoria) {
      dispatch({ type: "anadir", vivienda: { id: vivienda, convocatoriaId: convocatoria } });
      setParams({}, { replace: true });
    }
  }, [params, dispatch, setParams]);

  const convocatorias = useFetch((signal) => getConvocatorias(signal));
  const viviendas = useFetch(
    (signal) =>
      estado.convocatoria ? getViviendasDeConvocatoria(estado.convocatoria, signal) : Promise.resolve([]),
    [estado.convocatoria],
  );

  async function enviar() {
    const solicitud = {
      dni: estado.datos.dni.toUpperCase().trim(),
      convocatoriaId: Number(estado.convocatoria),
      viviendas: estado.viviendas,
      datos: { ...estado.datos, dni: estado.datos.dni.toUpperCase().trim() },
      fecha: new Date().toISOString(),
    };

    let guardada;
    if (estado.editandoId) {
      guardada = await modificarSolicitud(estado.editandoId, solicitud);
    } else {
      // Una sola solicitud por persona y convocatoria.
      const previas = await buscarSolicitudesPorDni(solicitud.dni);
      if (previas.some((s) => String(s.convocatoriaId) === estado.convocatoria)) {
        throw new Error("Ya tienes una solicitud en esta convocatoria. Puedes modificarla en «Mi solicitud».");
      }
      guardada = await crearSolicitud(solicitud);
    }

    dispatch({ type: "enviada", id: guardada.id });
    navigate("/mi-solicitud", { state: { recienEnviada: true } });
  }

  let contenido;
  if (convocatorias.cargando) {
    contenido = <StatusMessage tipo="cargando" />;
  } else if (convocatorias.error || viviendas.error) {
    contenido = (
      <StatusMessage
        tipo="error"
        onReintentar={() => {
          convocatorias.reintentar();
          viviendas.reintentar();
        }}
      />
    );
  } else {
    const abiertas = convocatorias.datos.filter((c) => c.estado === "abierta");
    contenido = (
      <SolicitudForm
        convocatorias={abiertas}
        viviendasLibres={(viviendas.datos ?? []).filter((v) => !v.adjudicada)}
        onEnviar={enviar}
      />
    );
  }

  return (
    <>
      <title>Solicitud · Teitos</title>
      <h2>{estado.editandoId ? "Modificar mi solicitud" : "Solicitud de vivienda"}</h2>
      {estado.editandoId && (
        <p>
          <button type="button" className="boton secundario" onClick={() => {
              dispatch({ type: "cancelarEdicion" });
              navigate("/mi-solicitud");
            }}
          >
            Cancelar la modificación
          </button>
        </p>
      )}
      {contenido}
    </>
  );
}

export default ProcesarSolicitud;
