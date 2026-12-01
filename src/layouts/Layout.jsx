import { Outlet } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

// Estructura común de todas las páginas: enlace para saltar al contenido,
// cabecera, la página de la ruta actual (Outlet) y pie.
function Layout() {
  return (
    <>
      {/* Enlace solo visible con el teclado, para saltarse el menú. */}
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      {/* Aquí se pinta la página de la ruta actual. */}
      <main id="contenido" className="contenedor" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default Layout;
