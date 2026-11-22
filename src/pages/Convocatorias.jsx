import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import ConvocatoriaList from "../components/ConvocatoriaList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { getConvocatorias } from "../api/api.js";
import ordenar from "../utils/ordenar.js";
import normalizar from "../utils/normalizar.js";


function Convocatorias() {
  const [params, setParams] = useSearchParams();
  const texto =  params.get("provincia") ?? "";
  const [orden, setOrden] = useState("ninguno");
  const [vista, setVista] = useState("rejilla");
  const [convocatoria, setConvocatoria] = useState("");
  const { datos, cargando, error, reintentar } = useFetch((signal) => getConvocatorias(signal));

  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando convocatorias…" />;
  if (error) return <StatusMessage tipo="error" onReintentar={reintentar} />;

  const convocatorias = { convocatorias: datos };
  const provincia = normalizar(texto);
  const provincias = [...new Set(convocatorias.convocatorias.map((c) => c.provincia))].sort();
  const filtradas = convocatorias.convocatorias.filter((c) => {
    const coincideTexto = [c.id, c.provincia, c.codigo].some((d) =>
      normalizar(d).includes(provincia),
    );
    const coincideConvocatoria = convocatoria === "" || c.id === convocatoria;
    return coincideTexto && coincideConvocatoria;
  });

  const ordenadas = ordenar(filtradas, orden);

  function cambiarBusqueda(valor) {
    setParams(
      (anteriores) => {
        const nuevos = new URLSearchParams(anteriores);
        if (valor) nuevos.set("provincia", valor);
        else nuevos.delete("provincia");
        return nuevos;
      },
      { replace: true },
    );
  }

  return (
    <>
      <title>Buscar convocatoria · Teitos</title>
      <SearchBar
        provincia={texto}
        onProvincia={cambiarBusqueda}
        provincias={provincias}
        convocatoria={convocatoria}
        onConvocatoria={setConvocatoria}
        convocatorias={convocatorias.convocatorias}
        orden={orden}
        onOrden={setOrden}
        total={ordenadas.length}
        vista={vista}
        onVista={setVista}
      />
      {ordenadas.length === 0 ? (
        <StatusMessage tipo="vacio" titulo="Ninguna convocatoria coincide con la búsqueda" />
      ) : (
        <ConvocatoriaList dwellings={ordenadas} vista={vista} />
      )}
    </>
  );
}

export default Convocatorias;
