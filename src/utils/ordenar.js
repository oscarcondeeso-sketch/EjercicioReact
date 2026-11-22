function ordenar(lista, criterio) {
  if (criterio === "asc") return lista.sort((a, b) => (a.renta ?? a.rentaDesde ?? 0) - (b.renta ?? b.rentaDesde ?? 0));
  if (criterio === "desc") return lista.sort((a, b) => (b.renta ?? b.rentaDesde ?? 0) - (a.renta ?? a.rentaDesde ?? 0));
  return lista;
}
export default ordenar;