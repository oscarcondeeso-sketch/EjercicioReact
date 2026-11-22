// Devuelve una copia ordenada (sort sobre el original lo modificaría).
// criterio: "asc" / "desc" por renta, "sup-asc" / "sup-desc" por superficie.
function ordenar(lista, criterio) {
  const renta = (x) => x.renta ?? x.rentaDesde ?? 0;
  const superficie = (x) => x.superficie ?? 0;
  const copia = [...lista];
  if (criterio === "asc") return copia.sort((a, b) => renta(a) - renta(b));
  if (criterio === "desc") return copia.sort((a, b) => renta(b) - renta(a));
  if (criterio === "sup-asc") return copia.sort((a, b) => superficie(a) - superficie(b));
  if (criterio === "sup-desc") return copia.sort((a, b) => superficie(b) - superficie(a));
  return lista;
}

export default ordenar;
