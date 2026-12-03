import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../utils/supabase.js";

const SesionContext = createContext(null);

export const useSesion = () => useContext(SesionContext);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (activo) setUsuario(data.session?.user ?? null);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      setUsuario(sesion?.user ?? null);
      setCargando(false);
    });

    return () => {
      activo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return <SesionContext.Provider value={{ usuario, cargando }}>{children}</SesionContext.Provider>;
}
