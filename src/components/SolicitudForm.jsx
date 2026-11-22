import { useState } from "react";
import Modal from "./Modal.jsx";
import useSeleccion from "../hooks/useSeleccion.js";
import { MAX_VIVIENDAS } from "../context/SeleccionContext.jsx";
import { validarPaso } from "../utils/validar.js";
import styles from "./SolicitudForm.module.css";

const PASOS = ["Viviendas", "Tus datos", "Tu hogar", "Revisar y enviar"];

// Formulario por pasos. El borrador vive en el contexto (y en localStorage).
function SolicitudForm({ convocatorias, viviendasLibres, onEnviar }) {
  const { estado, dispatch } = useSeleccion();
  const { datos, paso } = estado;
  const [tocados, setTocados] = useState({});
  const [intentado, setIntentado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);

  const elegidas = estado.viviendas
    .map((id) => viviendasLibres.find((v) => String(v.id) === id))
    .filter(Boolean);
  const disponibles = viviendasLibres.filter((v) => !estado.viviendas.includes(String(v.id)));
  const errores = validarPaso(paso, estado, elegidas);

  // Validación al vuelo: el error sale al salir del campo o al intentar avanzar.
  const errorDe = (campo) => (tocados[campo] || intentado ? errores[campo] : undefined);

  function cambiar(campo, valor) {
    dispatch({ type: "dato", campo, valor });
  }

  function irAPaso(nuevo) {
    setIntentado(false);
    setTocados({});
    dispatch({ type: "paso", paso: nuevo });
  }

  function siguiente(e) {
    e.preventDefault();
    if (Object.keys(errores).length > 0) {
      setIntentado(true);
      // Lleva el foco al primer campo con error.
      setTimeout(() => document.querySelector("[aria-invalid='true']")?.focus(), 0);
      return;
    }
    if (paso < PASOS.length - 1) irAPaso(paso + 1);
    else setConfirmar(true);
  }

  async function enviar() {
    setEnviando(true);
    setErrorEnvio(null);
    try {
      await onEnviar();
    } catch (e) {
      setErrorEnvio(e.message);
      setConfirmar(false);
    } finally {
      setEnviando(false);
    }
  }

  // Props comunes de un campo: valor, cambio, validación y accesibilidad.
  const campo = (nombre) => ({
    id: nombre,
    value: datos[nombre],
    onChange: (e) => cambiar(nombre, e.target.value),
    onBlur: () => setTocados((t) => ({ ...t, [nombre]: true })),
    "aria-invalid": errorDe(nombre) ? true : undefined,
    "aria-describedby": errorDe(nombre) ? `${nombre}-error` : undefined,
  });

  const mensajeError = (nombre) =>
    errorDe(nombre) && (
      <span id={`${nombre}-error`} className={styles.error}>
        ⚠ {errorDe(nombre)}
      </span>
    );

  const convocatoriaElegida = convocatorias.find((c) => String(c.id) === estado.convocatoria);

  return (
    <>
      <ol className={styles.pasos}>
        {PASOS.map((nombre, i) => (
          <li key={nombre} aria-current={i === paso ? "step" : undefined} className={i < paso ? styles.hecho : ""}>
            <span>{i + 1}</span> {nombre}
            {i < paso && <span className="oculto"> (completado)</span>}
          </li>
        ))}
      </ol>

      <form className="formulario" onSubmit={siguiente} noValidate>
        {paso === 0 && (
          <fieldset>
            <legend>1. Elige las viviendas por orden de preferencia</legend>
            <label>
              Convocatoria
              <select
                id="convocatoria"
                value={estado.convocatoria}
                onChange={(e) => dispatch({ type: "convocatoria", id: e.target.value })}
                aria-invalid={errorDe("convocatoria") ? true : undefined}
                aria-describedby={errorDe("convocatoria") ? "convocatoria-error" : undefined}
              >
                <option value="">Elige una convocatoria abierta</option>
                {convocatorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.codigo} · {c.provincia}
                  </option>
                ))}
              </select>
              {mensajeError("convocatoria")}
            </label>

            {elegidas.length > 0 && (
              <ol className={styles.preferencias}>
                {elegidas.map((v, i) => (
                  <li key={v.id}>
                    <span>
                      <strong>{i + 1}.</strong> {v.referencia} · {v.municipio} · {v.renta} €/mes
                    </span>
                    <span className={styles.botones}>
                      <button type="button" disabled={i === 0} onClick={() => dispatch({ type: "mover", id: v.id, salto: -1 })} aria-label={`Subir ${v.referencia}`}>↑</button>
                      <button type="button" disabled={i === elegidas.length - 1} onClick={() => dispatch({ type: "mover", id: v.id, salto: 1 })} aria-label={`Bajar ${v.referencia}`}>↓</button>
                      <button type="button" onClick={() => dispatch({ type: "quitar", id: v.id })} aria-label={`Quitar ${v.referencia}`}>Quitar</button>
                    </span>
                  </li>
                ))}
              </ol>
            )}

            {estado.convocatoria && elegidas.length < MAX_VIVIENDAS && (
              <label>
                Añadir vivienda (máximo {MAX_VIVIENDAS})
                <select
                  id="viviendas"
                  value=""
                  onChange={(e) => {
                    const v = viviendasLibres.find((x) => String(x.id) === e.target.value);
                    if (v) dispatch({ type: "anadir", vivienda: v });
                  }}
                  aria-invalid={errorDe("viviendas") ? true : undefined}
                  aria-describedby={errorDe("viviendas") ? "viviendas-error" : undefined}
                >
                  <option value="">Elige una vivienda</option>
                  {disponibles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.referencia} · {v.municipio} · {v.tipologia} · {v.renta} €/mes
                    </option>
                  ))}
                </select>
              </label>
            )}
            {mensajeError("viviendas")}
          </fieldset>
        )}

        {paso === 1 && (
          <fieldset>
            <legend>2. Tus datos</legend>
            <label>
              Nombre y apellidos
              <input {...campo("nombre")} autoComplete="name" />
              {mensajeError("nombre")}
            </label>
            <label>
              DNI o NIE
              <input {...campo("dni")} autoComplete="off" />
              {mensajeError("dni")}
            </label>
            <label>
              Correo electrónico
              <input {...campo("email")} type="email" autoComplete="email" />
              {mensajeError("email")}
            </label>
            <label>
              Teléfono (opcional)
              <input {...campo("telefono")} type="tel" autoComplete="tel" />
              {mensajeError("telefono")}
            </label>
          </fieldset>
        )}

        {paso === 2 && (
          <fieldset>
            <legend>3. Tu hogar</legend>
            <label>
              Personas que vivirán en la vivienda
              <select {...campo("personas")}>
                {["1", "2", "3", "4", "5", "6"].map((n) => (
                  <option key={n} value={n}>
                    {n === "6" ? "6 o más" : n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ingresos netos anuales del hogar (€)
              <input {...campo("ingresos")} type="number" min="0" inputMode="numeric" />
              {mensajeError("ingresos")}
            </label>
          </fieldset>
        )}

        {paso === 3 && (
          <fieldset>
            <legend>4. Revisa tu solicitud</legend>
            <p>
              <strong>Convocatoria:</strong> {convocatoriaElegida?.codigo} · {convocatoriaElegida?.provincia}
            </p>
            <p><strong>Viviendas por orden de preferencia:</strong></p>
            <ol>
              {elegidas.map((v) => (
                <li key={v.id}>
                  {v.referencia} · {v.municipio} · {v.renta} €/mes
                </li>
              ))}
            </ol>
            <p><strong>Nombre:</strong> {datos.nombre}</p>
            <p><strong>DNI/NIE:</strong> {datos.dni.toUpperCase()}</p>
            <p><strong>Correo:</strong> {datos.email}</p>
            {datos.telefono && <p><strong>Teléfono:</strong> {datos.telefono}</p>}
            <p><strong>Personas:</strong> {datos.personas} · <strong>Ingresos:</strong> {Number(datos.ingresos).toLocaleString("es-ES")} €/año</p>
          </fieldset>
        )}

        {errorEnvio && (
          <p role="alert" className={styles.error}>
            ⚠ {errorEnvio}
          </p>
        )}

        <div className={styles.navegacion}>
          {paso > 0 && (
            <button type="button" className="boton secundario" onClick={() => irAPaso(paso - 1)}>
              Anterior
            </button>
          )}
          <button type="submit" className="boton">
            {paso < PASOS.length - 1 ? "Siguiente" : estado.editandoId ? "Guardar cambios" : "Enviar solicitud"}
          </button>
        </div>
      </form>

      <Modal abierto={confirmar} titulo="¿Confirmas la solicitud?" onCerrar={() => setConfirmar(false)}>
        <p>
          Vas a {estado.editandoId ? "modificar tu solicitud" : "enviar tu solicitud"} para {elegidas.length}{" "}
          {elegidas.length === 1 ? "vivienda" : "viviendas"} de la convocatoria {convocatoriaElegida?.codigo}.
        </p>
        <div className="hero-botones">
          <button type="button" className="boton secundario" onClick={() => setConfirmar(false)} autoFocus>
            Cancelar
          </button>
          <button type="button" className="boton" onClick={enviar} disabled={enviando}>
            {enviando ? "Enviando…" : "Confirmar"}
          </button>
        </div>
      </Modal>
    </>
  );
}

export default SolicitudForm;
