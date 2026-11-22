import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import FilterPanel from "../components/FilterPanel.jsx";
import DwellingList from "../components/DwellingList.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import useFetch from "../hooks/useFetch.js";
import { getConvocatorias, getViviendasLibres } from "../api/api.js";
import ordenar from "../utils/ordenar.js";
import normalizar from "../utils/normalizar.js";
import { cumpleRegla } from "../reglas/acceso.js";

const POR_PAGINA = 12;

function SearchDwellings() {
  const [params, setParams] = useSearchParams();
  const [vista, setVista] = useState("rejilla");
  const [precioMax, setPrecioMax] = useState(1570);

  const viviendas = useFetch((signal) => getViviendasLibres(signal));
  const convocatorias = useFetch((signal) => getConvocatorias(signal));

  // Todos los filtros van en la URL para poder pegarla en un correo.
  const texto = params.get("q") ?? "";
  const provincia = params.get("provincia") ?? "";
  const convocatoria = params.get("convocatoria") ?? "";
  const orden = params.get("orden") ?? "ninguno";
  const personas = params.get("personas") ?? "1";
  const ingresos = params.get("ingresos") ?? "";
  const accesibilidad = params.get("accesibilidad") ?? "";
  const pagina = Number(params.get("pagina") ?? 1);

  function cambiarParametro(nombre, valor) {
    setParams(
      (anteriores) => {
        const nuevos = new URLSearchParams(anteriores);
        if (valor) nuevos.set(nombre, valor);
        else nuevos.delete(nombre);
        // Si cambia un filtro, se vuelve a la primera página.
        if (nombre !== "pagina") nuevos.delete("pagina");
        return nuevos;
      },
      { replace: nombre !== "pagina" },
    );
  }

  if (viviendas.cargando || convocatorias.cargando) {
    return <StatusMessage tipo="cargando" titulo="Cargando viviendas…" />;
  }
  if (viviendas.error || convocatorias.error) {
    return (
      <StatusMessage
        tipo="error"
        onReintentar={() => {
          viviendas.reintentar();
          convocatorias.reintentar();
        }}
      >
        <p>Comprueba que el servidor de datos está arrancado (npm start).</p>
      </StatusMessage>
    );
  }

  const listaConvocatorias = convocatorias.datos;
  const provincias = [...new Set(listaConvocatorias.map((c) => c.provincia))].sort();
  const convocatoriasDisponibles = listaConvocatorias.filter((c) =>
    normalizar(c.provincia).includes(normalizar(provincia)),
  );

  const q = normalizar(texto);
  const filtradas = viviendas.datos.filter((v) => {
    if (v.adjudicada) return false;
    const coincideTexto = [v.municipio, v.provincia, v.referencia].some((c) => normalizar(c).includes(q));
    const coincideConvocatoria = convocatoria === "" || String(v.convocatoriaId) === convocatoria;
    const coincideProvincia = normalizar(v.provincia).includes(normalizar(provincia));
    const coincidePrecio = (v.renta ?? 0) <= precioMax;
    const coincideAccesibilidad =
      accesibilidad === "" ||
      (accesibilidad === "sin_datos" ? v.accesibilidad == null : v.accesibilidad === accesibilidad);
    const coincideRegla = cumpleRegla(v, Number(personas), Number(ingresos));

    return coincideTexto && coincideConvocatoria && coincideProvincia && coincidePrecio && coincideAccesibilidad && coincideRegla;
  });

  const ordenadas = ordenar(filtradas, orden);
  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const deEstaPagina = ordenadas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  return (
    <>
      <title>Buscar vivienda · Teitos</title>
      <h2>Buscar vivienda</h2>
      <SearchBar
        provincia={provincia}
        onProvincia={(valor) => cambiarParametro("provincia", valor)}
        provincias={provincias}
        busqueda={texto}
        onBusqueda={(valor) => cambiarParametro("q", valor)}
        orden={orden}
        onOrden={(valor) => cambiarParametro("orden", valor === "ninguno" ? "" : valor)}
        convocatoria={convocatoria}
        onConvocatoria={(valor) => cambiarParametro("convocatoria", valor)}
        convocatorias={convocatoriasDisponibles}
        total={ordenadas.length}
        vista={vista}
        onVista={setVista}
        precioMax={precioMax}
        onPrecioMax={setPrecioMax}
        precioTope={1570}
      />
      <FilterPanel
        personas={personas}
        ingresos={ingresos}
        accesibilidad={accesibilidad}
        onCambiar={cambiarParametro}
      />

      {ordenadas.length === 0 ? (
        <StatusMessage tipo="vacio" titulo="Ninguna vivienda cumple estos filtros">
          <p>Prueba a quitar algún filtro o a buscar otro municipio.</p>
          <button type="button" className="boton secundario" onClick={() => setParams({})}>
            Quitar todos los filtros
          </button>
        </StatusMessage>
      ) : (
        <>
          <DwellingList dwellings={deEstaPagina} vista={vista} />
          <Pagination
            pagina={paginaActual}
            totalPaginas={totalPaginas}
            onPagina={(n) => {
              cambiarParametro("pagina", n > 1 ? String(n) : "");
              window.scrollTo(0, 0);
            }}
          />
        </>
      )}
    </>
  );
}

export default SearchDwellings;
