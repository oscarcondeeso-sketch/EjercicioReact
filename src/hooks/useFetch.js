import { useEffect, useState } from "react";

// Hook que pide datos y devuelve { datos, cargando, error, reintentar }.
// Repite la petición cuando cambian las dependencias o se llama a reintentar,
// y la cancela si el componente desaparece antes de que termine.
function useFetch(peticion, dependencias = []) {
  // Estado: datos recibidos, si está cargando, el error y el número de intentos.
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    // Prepara la cancelación, marca que está cargando y borra el error anterior.
    const controlador = new AbortController();
    setCargando(true);
    setError(null);

    // Hace la petición: guarda los datos si va bien o el error si falla.
    // Si el fallo es porque se canceló, lo ignora.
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

    // Limpieza: cancela la petición al desaparecer el componente o antes de repetirla.
    return () => controlador.abort();
  }, [...dependencias, intento]);

  // reintentar sube el contador de intentos, y eso vuelve a lanzar el efecto.
  return { datos, cargando, error, reintentar: () => setIntento((n) => n + 1) };
}

export default useFetch;
