import styles from "../pages/Acceso.module.css";

function CampoAcceso({ etiqueta, nombre, error, ...props }) {
  return (
    <label className={styles.campo}>
      {etiqueta}
      <input
        id={nombre}
        name={nombre}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${nombre}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${nombre}-error`} className={styles.errorCampo}>
          ⚠ {error}
        </span>
      )}
    </label>
  );
}

export default CampoAcceso;
