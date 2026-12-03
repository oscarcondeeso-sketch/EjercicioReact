import { Navigate, Outlet, useLocation } from "react-router-dom";
import StatusMessage from "./StatusMessage.jsx";
import { useSesion } from "../context/SesionContext.jsx";

function RutaPrivada() {
  const { usuario, cargando } = useSesion();
  const { pathname, search } = useLocation();

  if (cargando) return <StatusMessage tipo="cargando" titulo="Cargando…" />;
  if (!usuario) return <Navigate to={`/entrar?volver=${encodeURIComponent(pathname + search)}`} replace />;
  return <Outlet />;
}

export default RutaPrivada;
