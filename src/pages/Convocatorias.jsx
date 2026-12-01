import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import ConvocatoriaList from "../components/ConvocatoriaList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { getConvocatorias } from "../api/api.js";
import ordenar from "../utils/ordenar.js";
import normalizar from "../utils/normalizar.js";

// Buscador de convocatorias. El texto de provincia se guarda en la URL; el resto, en el estado.
function Convocatorias() {
  // Filtros: la provincia se lee de la URL; orden, vista y convocatoria son estado.
  const [params, setParams] = useSearchParams();
  const texto = params.get("provincia") ?? "";
  const [orden, setOrden] = useState("ninguno");
  const [vista, setVista] = useState("rejilla");
  const [convocatoria, setConvocatoria] = useState("");
  // Pide las convocatorias al servidor.
  const { datos: convocatorias, cargando, error, reintentar } = useFetch(getConvocatorias);

  // Mientras carga o si falla, muestra solo el mensaje.
  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando convocatorias…" />;
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  // Texto buscado sin tildes ni mayúsculas y lista de provincias sin repetir.
  const q = normalizar(texto);
  const provincias = [...new Set(convocatorias.map((c) => c.provincia))].sort();
  // Filtra por texto (id, provincia o código) y por convocatoria, y después ordena.
  const filtradas = convocatorias.filter(
    (c) =>
      [c.id, c.provincia, c.codigo].some((d) => normalizar(d).includes(q)) &&
      (convocatoria === "" || c.id === convocatoria),
  );
  const ordenadas = ordenar(filtradas, orden);

  return (
    <>
      <title>Buscar convocatoria · Teitos</title>
      {/* Barra de búsqueda. La provincia escrita se guarda en la URL. */}
      <SearchBar
        provincia={texto}
        onProvincia={(valor) => setParams(valor ? { provincia: valor } : {}, { replace: true })}
        provincias={provincias}
        convocatoria={convocatoria}
        onConvocatoria={setConvocatoria}
        convocatorias={convocatorias}
        orden={orden}
        onOrden={setOrden}
        total={ordenadas.length}
        vista={vista}
        onVista={setVista}
      />
      {/* Resultados, o un mensaje si no hay ninguno. */}
      {ordenadas.length === 0 ? (
        <StatusMessage tipo="vacio" titulo="Ninguna convocatoria coincide con la búsqueda" />
      ) : (
        <ConvocatoriaList convocatorias={ordenadas} vista={vista} />
      )}
    </>
  );
}

export default Convocatorias;
