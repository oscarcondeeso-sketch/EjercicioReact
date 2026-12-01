// Valores por los que se ordena, o 0 si faltan. Las convocatorias usan rentaDesde.
const renta = (x) => x.renta ?? x.rentaDesde ?? 0;
const superficie = (x) => x.superficie ?? 0;

// Cada criterio y cómo compara: renta o superficie, de menor a mayor o al revés.
const CRITERIOS = {
  asc: (a, b) => renta(a) - renta(b),
  desc: (a, b) => renta(b) - renta(a),
  "sup-asc": (a, b) => superficie(a) - superficie(b),
  "sup-desc": (a, b) => superficie(b) - superficie(a),
};

// Devuelve una copia ordenada de la lista, o la misma lista si no hay criterio.
function ordenar(lista, criterio) {
  return CRITERIOS[criterio] ? [...lista].sort(CRITERIOS[criterio]) : lista;
}

export default ordenar;
