import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import datos from "../../db.json";

function ProcesarSolicitud() {
  const [params] = useSearchParams();

  const [convocatoria, setConvocatoria] = useState(params.get("convocatoria") ?? "");
  const [vivienda, setVivienda] = useState(params.get("vivienda") ?? "");
  const [nombre, setNombre] = useState("");
  const [dni, setDni] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [enviada, setEnviada] = useState(false);

  const viviendas = datos.viviendas.filter(
    (v) => String(v.convocatoriaId) === convocatoria && !v.adjudicada,
  );

  const viviendaElegida = datos.viviendas.find((v) => v.id === vivienda);

  function cambiarConvocatoria(valor) {
    setConvocatoria(valor);
    setVivienda("");
  }

  function enviar(e) {
    e.preventDefault();
    setEnviada(true);
  }

  if (enviada) {
    return (
      <>
        <title>Solicitud enviada · Teitos</title>
        <section className="hero">
          <h2>¡Solicitud enviada!</h2>
          <p>
            Gracias, {nombre}. Hemos recibido tu solicitud para la vivienda{" "}
            <strong>{viviendaElegida?.referencia}</strong> en {viviendaElegida?.municipio}.
          </p>
          <p>Te escribiremos a {email} con el resultado.</p>
        </section>
      </>
    );
  }

  return (
    <>
      <title>Procesar solicitud · Teitos</title>
      <h2>Procesar solicitud</h2>

      <form className="formulario" onSubmit={enviar}>
        <fieldset>
          <legend>Vivienda</legend>

          <label>
            Convocatoria
            <select
              value={convocatoria}
              onChange={(e) => cambiarConvocatoria(e.target.value)}
              required
            >
              <option value="">Elige una convocatoria</option>
              {datos.convocatorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.codigo} · {c.provincia} ({c.estado})
                </option>
              ))}
            </select>
          </label>

          <label>
            Vivienda
            <select
              value={vivienda}
              onChange={(e) => setVivienda(e.target.value)}
              disabled={convocatoria === ""}
              required
            >
              <option value="">Elige una vivienda</option>
              {viviendas.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.referencia} · {v.municipio} · {v.renta} €/mes
                </option>
              ))}
            </select>
          </label>

          {viviendaElegida && (
            <p className="resumen">
              {viviendaElegida.tipologia} · {viviendaElegida.superficie} m² · planta{" "}
              {viviendaElegida.planta} · {viviendaElegida.renta} €/mes
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend>Tus datos</legend>

          <label>
            Nombre completo
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>

          <label>
            DNI
            <input value={dni} onChange={(e) => setDni(e.target.value)} required />
          </label>

          <label>
            Correo electrónico
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Teléfono
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </label>
        </fieldset>

        <button type="submit" className="boton">Enviar solicitud</button>
      </form>
    </>
  );
}

export default ProcesarSolicitud;
