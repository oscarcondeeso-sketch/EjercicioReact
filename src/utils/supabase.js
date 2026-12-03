import { createClient } from "@supabase/supabase-js";

// Cliente de Supabase compartido por toda la app. La URL y la clave pública se leen
// de las variables de entorno de Vite (.env.local en local, ajustes del proyecto en Vercel).
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
