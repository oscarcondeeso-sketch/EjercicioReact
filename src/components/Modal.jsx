import { useEffect, useRef } from "react";
import styles from "./Modal.module.css";

// Modal accesible con <dialog>: showModal() atrapa el foco,
// deja inerte el resto de la página y se cierra con Escape.
function Modal({ abierto, titulo, onCerrar, children }) {
  const dialogo = useRef(null);

  useEffect(() => {
    if (abierto && !dialogo.current.open) dialogo.current.showModal();
    if (!abierto && dialogo.current.open) dialogo.current.close();
  }, [abierto]);

  return (
    <dialog
      ref={dialogo}
      className={styles.modal}
      aria-labelledby="modal-titulo"
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
    >
      <h2 id="modal-titulo">{titulo}</h2>
      {children}
    </dialog>
  );
}

export default Modal;
