import { ingresosValidos, limitesIngresos, rentaMaxima } from "../reglas/acceso.js";
import styles from "./FilterPanel.module.css";

// Los filtros del portal: personas, ingresos y accesibilidad
// (la provincia está en la SearchBar). Personas e ingresos aplican la regla de acceso.
function FilterPanel({ personas, ingresos, accesibilidad, onCambiar }) {
  const ingresosNum = Number(ingresos);
  const { minimo, maximo } = limitesIngresos(Number(personas));

  let aviso = null;
  if (ingresosNum && !ingresosValidos(ingresosNum, Number(personas))) {
    aviso = `Con ${personas} ${personas === "1" ? "persona" : "personas"} los ingresos tienen que estar entre ${minimo.toLocaleString("es-ES")} € y ${maximo.toLocaleString("es-ES")} € al año.`;
  } else if (ingresosNum) {
    aviso = `Puedes pagar hasta ${rentaMaxima(ingresosNum)} €/mes (30 % de tus ingresos).`;
  }

  return (
    <fieldset className={styles.panel}>
      <legend>Requisitos de tu hogar</legend>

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

      {aviso && <p className={styles.aviso} aria-live="polite">{aviso}</p>}
    </fieldset>
  );
}

export default FilterPanel;
