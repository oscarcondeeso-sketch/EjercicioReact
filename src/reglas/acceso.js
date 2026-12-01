// IPREM anual en euros y su multiplicador según las personas del hogar (6 o más: 1,75).
const IPREM = 8400;
const PONDERACION = { 1: 1, 2: 1.15, 3: 1.3, 4: 1.45, 5: 1.6 };

// Ingresos mínimos y máximos permitidos: entre 2 y 7,5 veces el IPREM ponderado.
export function limitesIngresos(personas) {
  const iprem = IPREM * (PONDERACION[personas] ?? 1.75);
  return { minimo: Math.round(iprem * 2), maximo: Math.round(iprem * 7.5) };
}

// Comprueba si los ingresos están dentro de los límites.
export function ingresosValidos(ingresos, personas) {
  const { minimo, maximo } = limitesIngresos(personas);
  return ingresos >= minimo && ingresos <= maximo;
}

// Renta mensual máxima: el 30 % de los ingresos mensuales.
export const rentaMaxima = (ingresos) => Math.floor((ingresos / 12) * 0.3);

// Comprueba si el hogar puede optar a una vivienda. Sin ingresos indicados, no filtra.
export function cumpleRegla(vivienda, personas, ingresos) {
  return !ingresos || (ingresosValidos(ingresos, personas) && vivienda.renta <= rentaMaxima(ingresos));
}
