// Dirección del servidor de datos (json-server).
const API_URL = "http://localhost:3001";

// Hace cualquier petición a la API y devuelve el JSON de la respuesta (o null si viene vacía).
// Si el servidor responde con error, lanza una excepción con el código.
async function pedir(ruta, { method = "GET", body, signal } = {}) {
  // Lanza la petición. Solo si hay datos que enviar, los manda en JSON.
  const respuesta = await fetch(API_URL + ruta, {
    method,
    signal,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  // fetch no falla con un 404 o un 500, así que el error se lanza a mano.
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al pedir ${ruta}`);
  }
  // Lee la respuesta como texto por si viene vacía y, si no, la convierte desde JSON.
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

// Convocatorias: todas o una por su id.
export const getConvocatorias = (signal) => pedir("/convocatorias", { signal });
export const getConvocatoria = (id, signal) => pedir(`/convocatorias/${id}`, { signal });

// Viviendas: las no adjudicadas, una por su id, las de una convocatoria
// o solo cuántas libres hay (pide una página de 1 y lee el total).
export const getViviendasLibres = (signal) => pedir("/viviendas?adjudicada=false", { signal });
export const getVivienda = (id, signal) => pedir(`/viviendas/${id}`, { signal });
export const getViviendasDeConvocatoria = (convocatoriaId, signal) =>
  pedir(`/viviendas?convocatoriaId=${convocatoriaId}`, { signal });
export const contarViviendasLibres = async (signal) =>
  (await pedir("/viviendas?adjudicada=false&_page=1&_per_page=1", { signal })).items;

// Solicitudes: consultar, buscar por DNI, crear, modificar y borrar.
export const getSolicitud = (id, signal) => pedir(`/solicitudes/${id}`, { signal });
export const buscarSolicitudesPorDni = (dni) => pedir(`/solicitudes?dni=${encodeURIComponent(dni)}`);
export const crearSolicitud = (datos) => pedir("/solicitudes", { method: "POST", body: datos });
export const modificarSolicitud = (id, datos) => pedir(`/solicitudes/${id}`, { method: "PUT", body: datos });
export const borrarSolicitud = (id) => pedir(`/solicitudes/${id}`, { method: "DELETE" });
