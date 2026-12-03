import { Routes, Route } from "react-router-dom";
import Layout from "./layouts/Layout.jsx";
import Home from "./pages/Home.jsx";
import SearchDwellings from "./pages/SearchDwellings.jsx";
import DwellingPage from "./pages/DwellingPage.jsx";
import Convocatorias from "./pages/Convocatorias.jsx";
import ConvocatoriaPage from "./pages/ConvocatoriaPage.jsx";
import NotFound from "./pages/NotFound.jsx";
import ProcesarSolicitud from "./pages/ProcesarSolicitud.jsx";
import MiSolicitud from "./pages/MiSolicitud.jsx";
import RutaPrivada from "./components/RutaPrivada.jsx";
import Entrar from "./pages/Entrar.jsx";
import Registro from "./pages/Registro.jsx";

// Define las rutas: qué página se muestra en cada URL, todas dentro de Layout.
function App() {
  return (
    <Routes>
      {/* Layout envuelve todas las páginas: cabecera y pie se ven siempre. */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {/* Buscador de viviendas y ficha de una (:id es el número de vivienda). */}
        <Route path="viviendas" element={<SearchDwellings />} />
        <Route path="viviendas/:id" element={<DwellingPage />} />
        {/* Listado de convocatorias y ficha de una. */}
        <Route path="convocatorias" element={<Convocatorias />} />
        <Route path="convocatorias/:id" element={<ConvocatoriaPage />} />
        {/* Formulario de solicitud y consulta de la ya enviada. */}
        <Route path="entrar" element={<Entrar />} />
        <Route path="registro" element={<Registro />} />
        <Route element={<RutaPrivada />}>
          <Route path="solicitud" element={<ProcesarSolicitud />} />
          <Route path="mi-solicitud" element={<MiSolicitud />} />
        </Route>
        {/* Cualquier otra URL: página de error. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
