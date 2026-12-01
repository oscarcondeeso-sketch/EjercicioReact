import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SolicitudForm from "../components/SolicitudForm.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { useSeleccion } from "../context/SeleccionContext.jsx";
import {
  buscarSolicitudesPorDni,
  crearSolicitud,
  getConvocatorias,
  getViviendasDeConvocatoria,
  modificarSolicitud,
} from "../api/api.js";

// Página del formulario. Si la URL trae una vivienda, la añade a la solicitud;
// también carga las convocatorias y las viviendas que necesita el formulario.
function ProcesarSolicitud() {
  // Parámetros de la URL, función para cambiar de página y solicitud actual.
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { estado, dispatch } = useSeleccion();

  // Si se llega desde «Solicitar», añade esa vivienda y limpia la URL para no repetirlo.
  useEffect(() => {
    const vivienda = params.get("vivienda");
    const convocatoria = params.get("convocatoria");
    if (vivienda && convocatoria) {
      dispatch({ type: "anadir", vivienda: { id: vivienda, convocatoriaId: convocatoria } });
      setParams({}, { replace: true });
    }
  }, [params, dispatch, setParams]);

  // Pide las convocatorias y las viviendas de la elegida (ninguna si aún no hay convocatoria).
  const convocatorias = useFetch(getConvocatorias);
  const viviendas = useFetch(
    (signal) =>
      estado.convocatoria ? getViviendasDeConvocatoria(estado.convocatoria, signal) : Promise.resolve([]),
    [estado.convocatoria],
  );

  // Guarda la solicitud: la modifica si se estaba editando o la crea si es nueva,
  // sin permitir dos del mismo DNI en la misma convocatoria. Al acabar va a «Mi solicitud».
  async function enviar() {
    // Prepara la solicitud que se va a guardar, con el DNI en mayúsculas.
    const dni = estado.datos.dni.toUpperCase().trim();
    const solicitud = {
      dni,
      convocatoriaId: Number(estado.convocatoria),
      viviendas: estado.viviendas,
      datos: { ...estado.datos, dni },
      fecha: new Date().toISOString(),
    };

    // Si se está editando la modifica. Si es nueva, comprueba antes que ese DNI
    // no tenga ya otra en la misma convocatoria.
    let guardada;
    if (estado.editandoId) {
      guardada = await modificarSolicitud(estado.editandoId, solicitud);
    } else {
      const previas = await buscarSolicitudesPorDni(solicitud.dni);
      if (previas.some((s) => String(s.convocatoriaId) === estado.convocatoria)) {
        throw new Error("Ya tienes una solicitud en esta convocatoria. Puedes modificarla en «Mi solicitud».");
      }
      guardada = await crearSolicitud(solicitud);
    }

    // Vacía el formulario, recuerda la solicitud y va a «Mi solicitud» con el aviso de enviada.
    dispatch({ type: "enviada", id: guardada.id });
    navigate("/mi-solicitud", { state: { recienEnviada: true } });
  }

  // Decide qué mostrar: carga, error (reintenta las dos peticiones) o el formulario,
  // que solo recibe convocatorias abiertas y viviendas libres.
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
      {/* Título, distinto si se está modificando. */}
      <title>Solicitud · Teitos</title>
      <h2>{estado.editandoId ? "Modificar mi solicitud" : "Solicitud de vivienda"}</h2>
      {/* Botón para salir de la modificación sin guardar. */}
      {estado.editandoId && (
        <p>
          <button
            type="button"
            className="boton secundario"
            onClick={() => {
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
