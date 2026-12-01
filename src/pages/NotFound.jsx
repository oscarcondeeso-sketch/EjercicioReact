import { Link } from "react-router-dom";

// Página que aparece cuando la URL no existe.
function NotFound() {
  return (
    <>
      <title>Página no encontrada · Teitos</title>
      <h2>Esta página no existe</h2>
      <Link to="/">Ir a la portada</Link>
    </>
  );
}

export default NotFound;
