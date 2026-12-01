import { ingresosValidos, limitesIngresos, rentaMaxima } from "../reglas/acceso.js";

// Letras del DNI en el orden oficial: la posición es el resto de dividir el número entre 23.
const LETRAS = "TRWAGMYFPDXBNJZSQVHLCKE";

// Comprueba el formato y la letra de un DNI o NIE.
export function dniValido(dni) {
  // Comprueba que sea un número (o X, Y, Z en el NIE), siete cifras y una letra.
  const valor = dni.toUpperCase().trim();
  if (!/^[XYZ0-9]\d{7}[A-Z]$/.test(valor)) return false;
  // Cambia la letra inicial del NIE por su cifra y compara la letra final con la que toca.
  const numero = Number(valor.slice(0, 8).replace("X", "0").replace("Y", "1").replace("Z", "2"));
  return LETRAS[numero % 23] === valor[8];
}

// Valida un paso del formulario y devuelve los errores por campo (vacío si todo está bien).
export function validarPaso(paso, estado, viviendasElegidas) {
  const { datos } = estado;
  const errores = {};

  // Paso 1: tiene que haber convocatoria y al menos una vivienda.
  if (paso === 0) {
    if (!estado.convocatoria) errores.convocatoria = "Elige una convocatoria abierta.";
    if (estado.viviendas.length === 0) errores.viviendas = "Añade al menos una vivienda.";
  }

  // Paso 2: nombre, DNI, correo y teléfono (este, solo si se ha escrito).
  if (paso === 1) {
    if (datos.nombre.trim().length < 3) errores.nombre = "Escribe tu nombre y apellidos.";
    if (!dniValido(datos.dni)) errores.dni = "El DNI o NIE no es válido (8 números y la letra correcta).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) errores.email = "Escribe un correo válido, como nombre@correo.es.";
    if (datos.telefono && !/^[6789]\d{8}$/.test(datos.telefono)) errores.telefono = "El teléfono tiene 9 cifras.";
  }

  // Paso 3: ingresos indicados, dentro de los límites y suficientes para las viviendas elegidas.
  if (paso === 2) {
    const personas = Number(datos.personas);
    const ingresos = Number(datos.ingresos);
    const { minimo, maximo } = limitesIngresos(personas);
    if (!ingresos) {
      errores.ingresos = "Indica los ingresos netos anuales del hogar.";
    } else if (!ingresosValidos(ingresos, personas)) {
      errores.ingresos = `Para ${personas} ${personas === 1 ? "persona" : "personas"} los ingresos deben estar entre ${minimo.toLocaleString("es-ES")} € y ${maximo.toLocaleString("es-ES")} €.`;
    } else {
      const caras = viviendasElegidas.filter((v) => v.renta > rentaMaxima(ingresos));
      if (caras.length > 0) {
        errores.ingresos = `La renta de ${caras.map((v) => v.referencia).join(", ")} supera el 30 % de tus ingresos (máximo ${rentaMaxima(ingresos)} €/mes). Quítala en el paso 1.`;
      }
    }
  }

  return errores;
}
