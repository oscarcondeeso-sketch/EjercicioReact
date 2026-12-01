import styles from "./Pagination.module.css";

// Botones de paginación. Muestra la primera página, la última y las cercanas a la actual,
// con «…» en los huecos. Si solo hay una página no se pinta.
function Pagination({ pagina, totalPaginas, onPagina }) {
  // Con una sola página no hace falta paginar.
  if (totalPaginas <= 1) return null;

  // Crea la lista de números a mostrar. Los que quedan lejos se sustituyen por un único «…».
  const numeros = [];
  for (let n = 1; n <= totalPaginas; n++) {
    if (n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 2) numeros.push(n);
    else if (numeros.at(-1) !== "…") numeros.push("…");
  }

  return (
    <nav aria-label="Paginación" className={styles.paginacion}>
      {/* Botón de página anterior, desactivado en la primera. */}
      <button type="button" disabled={pagina === 1} onClick={() => onPagina(pagina - 1)}>
        ‹ Anterior
      </button>
      {/* Un botón por número (el actual va marcado) y un texto para los huecos. */}
      {numeros.map((n, i) =>
        n === "…" ? (
          <span key={`hueco-${i}`} aria-hidden="true">…</span>
        ) : (
          <button
            key={n}
            type="button"
            aria-current={n === pagina ? "page" : undefined}
            aria-label={`Página ${n}`}
            onClick={() => onPagina(n)}
          >
            {n}
          </button>
        ),
      )}
      {/* Botón de página siguiente, desactivado en la última. */}
      <button type="button" disabled={pagina === totalPaginas} onClick={() => onPagina(pagina + 1)}>
        Siguiente ›
      </button>
    </nav>
  );
}

export default Pagination;
