import styles from "./StatusMessage.module.css";

// Texto por defecto de cada tipo, por si no se indica un título.
const TEXTOS = {
  cargando: "Cargando…",
  error: "No se han podido cargar los datos",
  vacio: "No hay resultados",
};

// Mensaje de estado (cargando, error o vacío). En los errores puede mostrar «Reintentar».
function StatusMessage({ tipo, titulo, children, onReintentar }) {
  return (
    <div className={`${styles.mensaje} ${styles[tipo]}`} role={tipo === "error" ? "alert" : "status"}>
      {/* Título, con un icono si es un error, y contenido extra si lo hay. */}
      <p className={styles.titulo}>
        {tipo === "error" && <span aria-hidden="true">⚠ </span>}
        {titulo ?? TEXTOS[tipo]}
      </p>
      {children}
      {/* Botón de reintentar: solo en errores y si se pasa la función. */}
      {tipo === "error" && onReintentar && (
        <button type="button" className="boton secundario" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export default StatusMessage;
