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

// Viviendas por página y tope del deslizador de precio.
const POR_PAGINA = 12;
const PRECIO_TOPE = 1570;

// Buscador de viviendas: filtra, ordena y pagina los resultados.
// Los filtros se guardan en la URL, salvo la vista y el precio máximo.
function SearchDwellings() {
  // Parámetros de la URL y estado propio: vista y precio máximo.
  const [params, setParams] = useSearchParams();
  const [vista, setVista] = useState("rejilla");
  const [precioMax, setPrecioMax] = useState(PRECIO_TOPE);

  // Pide las viviendas libres y las convocatorias.
  const viviendas = useFetch(getViviendasLibres);
  const convocatorias = useFetch(getConvocatorias);

  // Lee los filtros de la URL, con un valor por defecto si no están.
  const texto = params.get("q") ?? "";
  const provincia = params.get("provincia") ?? "";
  const convocatoria = params.get("convocatoria") ?? "";
  const orden = params.get("orden") ?? "ninguno";
  const personas = params.get("personas") ?? "1";
  const ingresos = params.get("ingresos") ?? "";
  const accesibilidad = params.get("accesibilidad") ?? "";
  const pagina = Number(params.get("pagina") ?? 1);

  // Cambia un parámetro de la URL (o lo borra si está vacío).
  // Si es un filtro, vuelve a la primera página.
  function cambiarParametro(nombre, valor) {
    setParams(
      (anteriores) => {
        // Copia los parámetros actuales y pone o quita el que ha cambiado.
        const nuevos = new URLSearchParams(anteriores);
        if (valor) nuevos.set(nombre, valor);
        else nuevos.delete(nombre);
        // Al cambiar un filtro vuelve a la página 1.
        if (nombre !== "pagina") nuevos.delete("pagina");
        return nuevos;
      },
      // Solo cambiar de página crea una entrada en el historial; los filtros no.
      { replace: nombre !== "pagina" },
    );
  }

  // Mientras cargan los datos o si falla algo, muestra solo el mensaje.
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

  // Prepara los textos para comparar, las provincias sin repetir
  // y las convocatorias de la provincia escrita.
  const q = normalizar(texto);
  const p = normalizar(provincia);
  const provincias = [...new Set(convocatorias.datos.map((c) => c.provincia))].sort();
  const convocatoriasDisponibles = convocatorias.datos.filter((c) => normalizar(c.provincia).includes(p));

  // Se queda con las viviendas que cumplen todos los filtros: texto, convocatoria, provincia,
  // precio, accesibilidad y requisitos del hogar.
  const filtradas = viviendas.datos.filter(
    (v) =>
      !v.adjudicada &&
      [v.municipio, v.provincia, v.referencia].some((c) => normalizar(c).includes(q)) &&
      (convocatoria === "" || String(v.convocatoriaId) === convocatoria) &&
      normalizar(v.provincia).includes(p) &&
      (v.renta ?? 0) <= precioMax &&
      (accesibilidad === "" ||
        (accesibilidad === "sin_datos" ? v.accesibilidad == null : v.accesibilidad === accesibilidad)) &&
      cumpleRegla(v, Number(personas), Number(ingresos)),
  );

  // Ordena, calcula las páginas (corrigiendo números fuera de rango) y corta la actual.
  const ordenadas = ordenar(filtradas, orden);
  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const deEstaPagina = ordenadas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  return (
    <>
      <title>Buscar vivienda · Teitos</title>
      <h2>Buscar vivienda</h2>
      {/* Barra de búsqueda: casi todo lo que se cambia va a la URL. */}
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
        precioTope={PRECIO_TOPE}
      />
      {/* Filtros según el hogar. */}
      <FilterPanel
        personas={personas}
        ingresos={ingresos}
        accesibilidad={accesibilidad}
        onCambiar={cambiarParametro}
      />

      {/* Sin resultados: mensaje y botón para quitar los filtros. Con resultados: lista y paginación. */}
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
            // Cambia de página y sube al principio.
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
