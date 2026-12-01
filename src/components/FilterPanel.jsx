import { ingresosValidos, limitesIngresos, rentaMaxima } from "../reglas/acceso.js";
import styles from "./FilterPanel.module.css";

// Filtros del hogar: personas, ingresos y accesibilidad.
// Avisa si los ingresos no están permitidos o, si lo están, de la renta máxima que se puede pagar.
function FilterPanel({ personas, ingresos, accesibilidad, onCambiar }) {
  // Pasa los ingresos a número y calcula los límites para ese número de personas.
  const ingresosNum = Number(ingresos);
  const { minimo, maximo } = limitesIngresos(Number(personas));

  // Prepara el aviso: ingresos fuera de los límites o renta máxima que se puede pagar.
  // Si no hay ingresos escritos, no hay aviso.
  let aviso = null;
  if (ingresosNum && !ingresosValidos(ingresosNum, Number(personas))) {
    aviso = `Con ${personas} ${personas === "1" ? "persona" : "personas"} los ingresos tienen que estar entre ${minimo.toLocaleString("es-ES")} € y ${maximo.toLocaleString("es-ES")} € al año.`;
  } else if (ingresosNum) {
    aviso = `Puedes pagar hasta ${rentaMaxima(ingresosNum)} €/mes (30 % de tus ingresos).`;
  }

  return (
    <fieldset className={styles.panel}>
      <legend>Requisitos de tu hogar</legend>

      {/* Personas del hogar. */}
      <label>
        Personas en la vivienda
        <select value={personas} onChange={(e) => onCambiar("personas", e.target.value)}>
          {["1", "2", "3", "4", "5", "6"].map((n) => (
            <option key={n} value={n}>
              {n === "6" ? "6 o más" : n}
            </option>
          ))}
        </select>
      </label>

      {/* Ingresos anuales. */}
      <label>
        Ingresos netos anuales del hogar (€)
        <input
          type="number"
          min="0"
          step="100"
          inputMode="numeric"
          value={ingresos}
          onChange={(e) => onCambiar("ingresos", e.target.value)}
        />
      </label>

      {/* Accesibilidad de la vivienda. */}
      <label>
        Medidas de accesibilidad
        <select value={accesibilidad} onChange={(e) => onCambiar("accesibilidad", e.target.value)}>
          <option value="">Todas</option>
          <option value="adaptada">Adaptada</option>
          <option value="practicable">Practicable</option>
          <option value="sin_adaptar">Sin adaptar</option>
          <option value="sin_datos">Sin datos</option>
        </select>
      </label>

      {/* aria-live hace que el lector de pantalla lea el aviso cuando cambia. */}
      {aviso && <p className={styles.aviso} aria-live="polite">{aviso}</p>}
    </fieldset>
  );
}

export default FilterPanel;
