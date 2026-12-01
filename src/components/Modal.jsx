import { useEffect, useRef } from "react";
import styles from "./Modal.module.css";

// Ventana emergente sobre <dialog>. La prop «abierto» decide si se muestra;
// al pulsar Escape llama a onCerrar para que el padre la cierre.
function Modal({ abierto, titulo, onCerrar, children }) {
  // Referencia a la etiqueta <dialog> real, para poder abrirla y cerrarla.
  const dialogo = useRef(null);

  // Abre o cierra el <dialog> cuando cambia «abierto», comprobando antes cómo está.
  useEffect(() => {
    if (abierto && !dialogo.current.open) dialogo.current.showModal();
    if (!abierto && dialogo.current.open) dialogo.current.close();
  }, [abierto]);

  return (
    <dialog
      ref={dialogo}
      className={styles.modal}
      aria-labelledby="modal-titulo"
      // Escape: evita que se cierre solo y avisa al padre.
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
    >
      {/* Título y contenido que le pasa el padre. */}
      <h2 id="modal-titulo">{titulo}</h2>
      {children}
    </dialog>
  );
}

export default Modal;
