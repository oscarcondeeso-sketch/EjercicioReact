import { NavLink } from "react-router-dom";

// Cabecera con el logo y el menú principal.
function Header() {
  return (
    <header className="cabecera">
      <div className="contenedor">
        {/* Logo dibujado en SVG, nombre del portal y descripción oculta para lectores de pantalla. */}
        <div className="marca">
          <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#59d499" />
            <path d="M32 9v6" stroke="#2b2420" strokeWidth="3" strokeLinecap="round" />
            <path d="M32 9l9 3-9 3z" fill="#2b2420" />
            <path d="M32 16 53 48H11z" fill="#ffffff" stroke="#2b2420" strokeWidth="3" strokeLinejoin="round" />
            <path d="M32 27l9 21H23z" fill="#2b2420" />
            <path d="M7 50h50" stroke="#2b2420" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1>Teitos</h1>
          <p className="oculto">Portal de alquiler público asequible</p>
        </div>
        {/* Menú. NavLink resalta el enlace de la página actual; «end» evita que Inicio salga siempre resaltado. */}
        <nav aria-label="Principal" className="menu">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/viviendas">Buscar vivienda</NavLink>
          <NavLink to="/convocatorias">Convocatorias</NavLink>
          <NavLink to="/solicitud">Solicitud</NavLink>
          <NavLink to="/mi-solicitud">Mi solicitud</NavLink>
        </nav>
      </div>
    </header>
  );
}
export default Header;
