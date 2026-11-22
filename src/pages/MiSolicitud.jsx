import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Modal from "../components/Modal.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import useSeleccion from "../hooks/useSeleccion.js";
import { dniValido } from "../utils/validar.js";
import {
  borrarSolicitud,
  buscarSolicitudesPorDni,
  getConvocatoria,
  getSolicitud,
  getViviendasDeConvocatoria,
} from "../api/api.js";

function MiSolicitud() {
  const { estado, dispatch } = useSeleccion();
  const navigate = useNavigate();
  const location = useLocation();
  const [dni, setDni] = useState("");
  const [errorDni, setErrorDni] = useState(null);
  const [confirmarRetirar, setConfirmarRetirar] = useState(false);
  const [errorRetirar, setErrorRetirar] = useState(null);

  // Se pide la solicitud y se une a mano con su convocatoria y sus viviendas.
  const { datos, cargando, error, reintentar } = useFetch(
    async (signal) => {
      if (!estado.solicitudId) return null;
      const solicitud = await getSolicitud(estado.solicitudId, signal);
      const [convocatoria, viviendas] = await Promise.all([
        getConvocatoria(String(solicitud.convocatoriaId), signal),
        getViviendasDeConvocatoria(solicitud.convocatoriaId, signal),
      ]);
      const elegidas = solicitud.viviendas.map((id) => viviendas.find((v) => String(v.id) === String(id))).filter(Boolean);
      return { solicitud, convocatoria, elegidas };
    },
    [estado.solicitudId],
  );

  async function buscar(e) {
    e.preventDefault();
    if (!dniValido(dni)) {
      setErrorDni("El DNI o NIE no es válido.");
      return;
    }
    try {
      const encontradas = await buscarSolicitudesPorDni(dni.toUpperCase().trim());
      if (encontradas.length === 0) setErrorDni("No hay ninguna solicitud con ese DNI.");
      else {
        setErrorDni(null);
        dispatch({ type: "registrada", id: encontradas[0].id });
      }
    } catch (err) {
      setErrorDni(err.message);
    }
  }

  async function retirar() {
    try {
      await borrarSolicitud(estado.solicitudId);
      setConfirmarRetirar(false);
      dispatch({ type: "olvidar" });
    } catch (err) {
      setErrorRetirar(err.message);
      setConfirmarRetirar(false);
    }
  }

  let contenido;
  if (!estado.solicitudId) {
    contenido = (
      <form className="formulario" onSubmit={buscar} noValidate>
        <fieldset>
          <legend>Consulta tu solicitud</legend>
          <p>No tienes ninguna solicitud guardada en este navegador. Búscala con tu DNI o NIE.</p>
          <label>
            DNI o NIE
            <input
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              aria-invalid={errorDni ? true : undefined}
              aria-describedby={errorDni ? "dni-error" : undefined}
            />
            {errorDni && (
              <span id="dni-error" className="error-texto">
                ⚠ {errorDni}
              </span>
            )}
          </label>
          <button type="submit" className="boton">Buscar</button>
        </fieldset>
        <p>
          ¿Aún no la has hecho? <Link to="/solicitud">Empezar una solicitud</Link>
        </p>
      </form>
    );
  } else if (cargando) {
    contenido = <StatusMessage tipo="cargando" titulo="Cargando tu solicitud…" />;
  } else if (error?.message.startsWith("Error 404")) {
    contenido = (
      <StatusMessage tipo="vacio" titulo="No se encuentra tu solicitud">
        <p>Puede que se haya retirado o que se hayan reiniciado los datos.</p>
        <button type="button" className="boton secundario" onClick={() => dispatch({ type: "olvidar" })}>
          Buscar otra
        </button>
      </StatusMessage>
    );
  } else if (error) {
    contenido = <StatusMessage tipo="error" onReintentar={reintentar} />;
  } else {
    const { solicitud, convocatoria, elegidas } = datos;
    const abierta = convocatoria.estado === "abierta";
    contenido = (
      <>
        {location.state?.recienEnviada && (
          <p className="hero" role="status">
            ✔ <strong>¡Solicitud registrada!</strong> Te escribiremos a {solicitud.datos.email} con el resultado.
          </p>
        )}
        <article className="tarjeta ficha">
          <h3>
            Convocatoria {convocatoria.codigo} · {convocatoria.provincia} ({convocatoria.estado})
          </h3>
          <p>Fecha del sorteo: {convocatoria.sorteo}</p>
          <p><strong>Viviendas por orden de preferencia:</strong></p>
          <ol>
            {elegidas.map((v) => (
              <li key={v.id}>
                <Link to={`/viviendas/${v.id}`}>{v.referencia}</Link> · {v.municipio} · {v.renta} €/mes
              </li>
            ))}
          </ol>
          <p><strong>Nombre:</strong> {solicitud.datos.nombre}</p>
          <p><strong>DNI/NIE:</strong> {solicitud.dni}</p>
          <p><strong>Correo:</strong> {solicitud.datos.email}</p>
          <p>
            <strong>Personas:</strong> {solicitud.datos.personas} · <strong>Ingresos:</strong>{" "}
            {Number(solicitud.datos.ingresos).toLocaleString("es-ES")} €/año
          </p>

          {abierta ? (
            <div className="hero-botones">
              <button
                type="button"
                className="boton"
                onClick={() => {
                  dispatch({ type: "editar", solicitud });
                  navigate("/solicitud");
                }}
              >
                Modificar
              </button>
              <button type="button" className="boton secundario" onClick={() => setConfirmarRetirar(true)}>
                Retirar solicitud
              </button>
            </div>
          ) : (
            <p>El plazo de la convocatoria está cerrado: ya no se puede modificar ni retirar.</p>
          )}
          {errorRetirar && <p role="alert" className="error-texto">⚠ {errorRetirar}</p>}
        </article>

        <Modal abierto={confirmarRetirar} titulo="¿Retirar la solicitud?" onCerrar={() => setConfirmarRetirar(false)}>
          <p>Si la retiras, dejarás de participar en el sorteo de {convocatoria.codigo}. No se puede deshacer.</p>
          <div className="hero-botones">
            <button type="button" className="boton secundario" onClick={() => setConfirmarRetirar(false)} autoFocus>
              Cancelar
            </button>
            <button type="button" className="boton" onClick={retirar}>
              Sí, retirar
            </button>
          </div>
        </Modal>
      </>
    );
  }

  return (
    <>
      <title>Mi solicitud · Teitos</title>
      <h2>Mi solicitud</h2>
      {contenido}
    </>
  );
}

export default MiSolicitud;
