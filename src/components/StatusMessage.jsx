import styles from "./StatusMessage.module.css";

// Los tres estados de una petición: tipo = "cargando" | "error" | "vacio".
function StatusMessage({ tipo, titulo, children, onReintentar }) {
  const textos = {
    cargando: "Cargando…",
    error: "No se han podido cargar los datos",
    vacio: "No hay resultados",
  };

  return (
    <div className={`${styles.mensaje} ${styles[tipo]}`} role={tipo === "error" ? "alert" : "status"}>
      <p className={styles.titulo}>
        {tipo === "error" && <span aria-hidden="true">⚠ </span>}
        {titulo ?? textos[tipo]}
      </p>
      {children}
      {tipo === "error" && onReintentar && (
        <button type="button" className="boton secundario" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export default StatusMessage;
