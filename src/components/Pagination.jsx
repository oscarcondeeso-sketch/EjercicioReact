import styles from "./Pagination.module.css";

function Pagination({ pagina, totalPaginas, onPagina }) {
  if (totalPaginas <= 1) return null;

  // Primera, última y las dos de alrededor de la actual.
  const numeros = [];
  for (let n = 1; n <= totalPaginas; n++) {
    if (n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 2) numeros.push(n);
    else if (numeros.at(-1) !== "…") numeros.push("…");
  }

  return (
    <nav aria-label="Paginación" className={styles.paginacion}>
      <button type="button" disabled={pagina === 1} onClick={() => onPagina(pagina - 1)}>
        ‹ Anterior
      </button>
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
      <button type="button" disabled={pagina === totalPaginas} onClick={() => onPagina(pagina + 1)}>
        Siguiente ›
      </button>
    </nav>
  );
}

export default Pagination;
