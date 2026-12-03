import { useEffect, useRef, useState } from "react";
import Modal from "./Modal.jsx";
import { MAX_VIVIENDAS, useSeleccion } from "../context/SeleccionContext.jsx";
import { useSesion } from "../context/SesionContext.jsx";
import { nombreDeUsuario } from "../utils/sesion.js";
import { validarPaso } from "../utils/validar.js";
import styles from "./SolicitudForm.module.css";

// Nombres de los pasos del formulario.
const PASOS = ["Viviendas", "Tus datos", "Tu hogar", "Revisar y enviar"];

// Formulario de solicitud en 4 pasos. Los datos viven en el contexto;
// aquí solo se guarda lo visual: campos tocados, confirmación y estado del envío.
function SolicitudForm({ convocatorias, viviendasLibres, onEnviar }) {
  // Datos de la solicitud y paso actual, que vienen del contexto.
  const { estado, dispatch } = useSeleccion();
  const { datos, paso } = estado;
  // Estado propio del formulario: campos tocados, si se ha intentado avanzar,
  // si se ve la confirmación, si se está enviando y el error del envío.
  const [tocados, setTocados] = useState({});
  const [intentado, setIntentado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const { usuario } = useSesion();
  const precargadoPara = useRef(null);

  useEffect(() => {
    if (!usuario || precargadoPara.current === usuario.id) return;
    precargadoPara.current = usuario.id;
    const nombre = nombreDeUsuario(usuario);
    if (!datos.nombre && nombre) dispatch({ type: "dato", campo: "nombre", valor: nombre });
    if (!datos.email && usuario.email) dispatch({ type: "dato", campo: "email", valor: usuario.email });
  }, [usuario, datos.nombre, datos.email, dispatch]);

  // Convierte los ids elegidos en viviendas completas (manteniendo el orden de preferencia),
  // calcula las que quedan por elegir y valida el paso actual.
  const elegidas = estado.viviendas
    .map((id) => viviendasLibres.find((v) => String(v.id) === id))
    .filter(Boolean);
  const disponibles = viviendasLibres.filter((v) => !estado.viviendas.includes(String(v.id)));
  const errores = validarPaso(paso, estado, elegidas);

  // Error de un campo, solo si ya se ha tocado o se ha intentado avanzar.
  const errorDe = (campo) => (tocados[campo] || intentado ? errores[campo] : undefined);
  // Atributos de accesibilidad que marcan un campo con error.
  const aria = (nombre) =>
    errorDe(nombre) ? { "aria-invalid": true, "aria-describedby": `${nombre}-error` } : {};

  // Cambia de paso y limpia los errores mostrados.
  function irAPaso(nuevo) {
    setIntentado(false);
    setTocados({});
    dispatch({ type: "paso", paso: nuevo });
  }

  // Valida el paso actual: si hay errores lleva el foco al primero; si no, avanza
  // o, en el último paso, pide confirmación.
  function siguiente(e) {
    e.preventDefault();
    // Con errores no avanza. El setTimeout espera a que se pinten para poder enfocar el primero.
    if (Object.keys(errores).length > 0) {
      setIntentado(true);
      setTimeout(() => document.querySelector("[aria-invalid='true']")?.focus(), 0);
      return;
    }
    // Sin errores pasa al siguiente paso o, si es el último, abre la confirmación.
    if (paso < PASOS.length - 1) irAPaso(paso + 1);
    else setConfirmar(true);
  }

  // Envía la solicitud y, si falla, muestra el error y cierra la confirmación.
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

  // Devuelve las props que comparten los campos: id, valor, eventos y accesibilidad.
  const campo = (nombre) => ({
    id: nombre,
    value: datos[nombre],
    onChange: (e) => dispatch({ type: "dato", campo: nombre, valor: e.target.value }),
    onBlur: () => setTocados((t) => ({ ...t, [nombre]: true })),
    ...aria(nombre),
  });

  // Pinta el mensaje de error de un campo, si lo tiene.
  const mensajeError = (nombre) =>
    errorDe(nombre) && (
      <span id={`${nombre}-error`} className={styles.error}>
        ⚠ {errorDe(nombre)}
      </span>
    );

  // Convocatoria seleccionada, para mostrar sus datos en el resumen.
  const convocatoriaElegida = convocatorias.find((c) => String(c.id) === estado.convocatoria);

  return (
    <>
      {/* Barra de progreso: marca el paso actual y los completados. */}
      <ol className={styles.pasos}>
        {PASOS.map((nombre, i) => (
          <li key={nombre} aria-current={i === paso ? "step" : undefined} className={i < paso ? styles.hecho : ""}>
            <span>{i + 1}</span> {nombre}
            {i < paso && <span className="oculto"> (completado)</span>}
          </li>
        ))}
      </ol>

      {/* noValidate desactiva los avisos del navegador: se usan los propios. */}
      <form className="formulario" onSubmit={siguiente} noValidate>
        {/* Paso 1: convocatoria y viviendas. */}
        {paso === 0 && (
          <fieldset>
            <legend>1. Elige las viviendas por orden de preferencia</legend>
            {/* Selector de convocatoria. Al cambiarla se vacían las viviendas elegidas. */}
            <label>
              Convocatoria
              <select
                id="convocatoria"
                value={estado.convocatoria}
                onChange={(e) => dispatch({ type: "convocatoria", id: e.target.value })}
                {...aria("convocatoria")}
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

            {/* Viviendas elegidas, con botones para subirlas, bajarlas o quitarlas. */}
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

            {/* Desplegable para añadir otra vivienda; desaparece al llegar al máximo. */}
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
                  {...aria("viviendas")}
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

        {/* Paso 2: datos personales. campo() da a cada input su valor y sus eventos. */}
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

        {/* Paso 3: personas e ingresos del hogar. */}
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

        {/* Paso 4: resumen de todo lo rellenado antes de enviar. */}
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

        {/* Error al enviar, si lo hay. */}
        {errorEnvio && (
          <p role="alert" className={styles.error}>
            ⚠ {errorEnvio}
          </p>
        )}

        {/* Botones para volver y avanzar. El texto cambia en el último paso y al editar. */}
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

      {/* Ventana de confirmación antes de enviar. */}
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
