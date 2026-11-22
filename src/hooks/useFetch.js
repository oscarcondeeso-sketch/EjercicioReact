import { useEffect, useState } from "react";

// Hace una petición de api/ con useEffect y devuelve sus estados:
// cargando, error y datos (el «vacío» se mira en cada página con los datos).
function useFetch(peticion, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();
    setCargando(true);
    setError(null);

    peticion(controlador.signal)
      .then((resultado) => {
        setDatos(resultado);
        setCargando(false);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setError(e);
        setCargando(false);
      });

    return () => controlador.abort();
  }, [...dependencias, intento]);

  return { datos, cargando, error, reintentar: () => setIntento((n) => n + 1) };
}

export default useFetch;
