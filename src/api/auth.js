import { supabase } from "../utils/supabase.js";

const ERROR_GENERICO = "No se pudo completar la operación";

function traducirError(error) {
  const mensaje = error?.message ?? "";
  if (error?.code === "invalid_credentials" || mensaje.includes("Invalid login credentials")) {
    return "Correo o contraseña incorrectos";
  }
  if (error?.code === "user_already_exists" || mensaje.includes("User already registered")) {
    return "Ya existe una cuenta con ese correo";
  }
  if (error?.code === "weak_password" || /password.*(weak|short|at least)/i.test(mensaje)) {
    return "La contraseña debe tener al menos 6 caracteres";
  }
  return ERROR_GENERICO;
}

async function ejecutar(peticion) {
  let respuesta;
  try {
    respuesta = await peticion;
  } catch {
    throw new Error(ERROR_GENERICO);
  }
  if (respuesta.error) throw new Error(traducirError(respuesta.error));
  return respuesta.data;
}

export async function registrarse(nombre, correo, contrasena) {
  const datos = await ejecutar(
    supabase.auth.signUp({
      email: correo,
      password: contrasena,
      options: { data: { nombre } },
    }),
  );
  if (datos.user?.identities?.length === 0) throw new Error("Ya existe una cuenta con ese correo");
  return datos;
}

export const iniciarSesion = (correo, contrasena) =>
  ejecutar(supabase.auth.signInWithPassword({ email: correo, password: contrasena }));

export const iniciarSesionConGoogle = (destino) =>
  ejecutar(
    supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${destino}` },
    }),
  );

export const cerrarSesion = () => ejecutar(supabase.auth.signOut());
