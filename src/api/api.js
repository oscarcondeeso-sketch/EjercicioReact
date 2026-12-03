import { supabase } from "../utils/supabase.js";

// Ejecuta una consulta de Supabase y devuelve sus datos.
// Supabase no lanza excepciones, sino que devuelve { data, error }, así que aquí se lanzan a mano:
// - si la petición se canceló, un AbortError (useFetch lo ignora);
// - si Supabase devuelve un error, un Error con su mensaje;
// - si se pedía un solo registro y no existe, "Error 404" (las páginas lo usan para «no existe»).
async function pedir(consulta, { signal, uno = false } = {}) {
  if (signal) consulta = consulta.abortSignal(signal);
  const { data, error, count } = await consulta;
  if (signal?.aborted) throw new DOMException("Petición cancelada", "AbortError");
  if (error) throw new Error(`Error ${error.code || ""} ${error.message}`.trim());
  if (uno && !data) throw new Error("Error 404: no encontrado");
  return count ?? data;
}

// Convocatorias: todas o una por su id.
export const getConvocatorias = (signal) =>
  pedir(supabase.from("convocatorias").select().order("id"), { signal });
export const getConvocatoria = (id, signal) =>
  pedir(supabase.from("convocatorias").select().eq("id", id).maybeSingle(), { signal, uno: true });

// Viviendas: las no adjudicadas, una por su id, las de una convocatoria
// o solo cuántas libres hay (cuenta sin descargar las filas).
export const getViviendasLibres = (signal) =>
  pedir(supabase.from("viviendas").select().eq("adjudicada", false).order("id"), { signal });
export const getVivienda = (id, signal) =>
  pedir(supabase.from("viviendas").select().eq("id", id).maybeSingle(), { signal, uno: true });
export const getViviendasDeConvocatoria = (convocatoriaId, signal) =>
  pedir(supabase.from("viviendas").select().eq("convocatoriaId", convocatoriaId).order("id"), { signal });
export const contarViviendasLibres = (signal) =>
  pedir(supabase.from("viviendas").select("*", { count: "exact", head: true }).eq("adjudicada", false), {
    signal,
  });

// Solicitudes: consultar, buscar por DNI, crear, modificar y borrar.
// Al crear y modificar se pide de vuelta el registro guardado (con su id).
export const getSolicitud = (id, signal) =>
  pedir(supabase.from("solicitudes").select().eq("id", id).maybeSingle(), { signal, uno: true });
export const buscarSolicitudesPorDni = (dni) => pedir(supabase.from("solicitudes").select().eq("dni", dni));
export const crearSolicitud = (datos) => pedir(supabase.from("solicitudes").insert(datos).select().single());
export const modificarSolicitud = (id, datos) =>
  pedir(supabase.from("solicitudes").update(datos).eq("id", id).select().maybeSingle(), { uno: true });
export const borrarSolicitud = (id) => pedir(supabase.from("solicitudes").delete().eq("id", id));
