export const LONGITUD_MINIMA_CONTRASENA = 6;

export function nombreDeUsuario(usuario) {
  const datos = usuario?.user_metadata ?? {};
  return datos.nombre || datos.full_name || datos.name || "";
}

export const correoValido = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());

export function rutaVolver(params) {
  const volver = params.get("volver");
  const esInterna = volver?.startsWith("/") && !volver.startsWith("//") && !volver.startsWith("/\\");
  return esInterna ? volver : "/";
}

export function consultaVolver(params) {
  const volver = params.get("volver");
  return volver ? `?volver=${encodeURIComponent(volver)}` : "";
}
