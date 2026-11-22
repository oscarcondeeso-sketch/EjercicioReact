// La URL del servidor se escribe solo aquí. Ningún componente hace fetch.
const API_URL = "http://localhost:3001";

async function pedir(ruta, { method = "GET", body, signal } = {}) {
  const respuesta = await fetch(API_URL + ruta, {
    method,
    signal,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al pedir ${ruta}`);
  }
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

// Convocatorias
export const getConvocatorias = (signal) => pedir("/convocatorias", { signal });
export const getConvocatoria = (id, signal) => pedir(`/convocatorias/${id}`, { signal });

// Viviendas (las adjudicadas no salen en el buscador)
export const getViviendasLibres = (signal) => pedir("/viviendas?adjudicada=false", { signal });
export const getVivienda = (id, signal) => pedir(`/viviendas/${id}`, { signal });
export const getViviendasDeConvocatoria = (convocatoriaId, signal) =>
  pedir(`/viviendas?convocatoriaId=${convocatoriaId}`, { signal });
export const contarViviendasLibres = async (signal) =>
  (await pedir("/viviendas?adjudicada=false&_page=1&_per_page=1", { signal })).items;

// Solicitudes
export const getSolicitud = (id, signal) => pedir(`/solicitudes/${id}`, { signal });
export const buscarSolicitudesPorDni = (dni) => pedir(`/solicitudes?dni=${encodeURIComponent(dni)}`);
export const crearSolicitud = (datos) => pedir("/solicitudes", { method: "POST", body: datos });
export const modificarSolicitud = (id, datos) => pedir(`/solicitudes/${id}`, { method: "PUT", body: datos });
export const borrarSolicitud = (id) => pedir(`/solicitudes/${id}`, { method: "DELETE" });
