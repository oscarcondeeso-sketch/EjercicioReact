// Regla de acceso del caso (simplificación de la real)
// IPREM anual 2026 ........ 8.400 €
// Ingresos del hogar ...... entre 2 y 7,5 veces el IPREM ponderado
// Ponderación por personas  1 → 1,00  2 → 1,15  3 → 1,30
//                           4 → 1,45  5 → 1,60  6+ → 1,75
// Esfuerzo máximo ......... la renta no pasa del 30 % del ingreso mensual

export const IPREM = 8400;

export function ponderacion(personas) {
  const tabla = { 1: 1, 2: 1.15, 3: 1.3, 4: 1.45, 5: 1.6 };
  return tabla[personas] ?? 1.75;
}

export function limitesIngresos(personas) {
  const iprem = IPREM * ponderacion(personas);
  return { minimo: Math.round(iprem * 2), maximo: Math.round(iprem * 7.5) };
}

export function ingresosValidos(ingresos, personas) {
  const { minimo, maximo } = limitesIngresos(personas);
  return ingresos >= minimo && ingresos <= maximo;
}

export function rentaMaxima(ingresos) {
  return Math.floor((ingresos / 12) * 0.3);
}

// ¿Puede este hogar optar a esta vivienda? Sin ingresos no se filtra.
export function cumpleRegla(vivienda, personas, ingresos) {
  if (!ingresos) return true;
  return ingresosValidos(ingresos, personas) && vivienda.renta <= rentaMaxima(ingresos);
}
