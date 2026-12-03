import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import BotonGoogle from "../components/BotonGoogle.jsx";
import CampoAcceso from "../components/CampoAcceso.jsx";
import { iniciarSesion } from "../api/auth.js";
import { useSesion } from "../context/SesionContext.jsx";
import { LONGITUD_MINIMA_CONTRASENA, consultaVolver, correoValido, rutaVolver } from "../utils/sesion.js";
import styles from "./Acceso.module.css";

function validar({ correo, contrasena }) {
  const errores = {};
  if (!correoValido(correo)) errores.correo = "Escribe un correo válido, como nombre@correo.es.";
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    errores.contrasena = `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`;
  }
  return errores;
}

function Entrar() {
  const { usuario } = useSesion();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [campos, setCampos] = useState({ correo: "", contrasena: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const destino = rutaVolver(params);
  const errores = intentado ? validar(campos) : {};

  if (usuario) return <Navigate to={destino} replace />;

  const cambiar = (e) => setCampos({ ...campos, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setIntentado(true);
    if (Object.keys(validar(campos)).length > 0) return;
    setEnviando(true);
    setError(null);
    try {
      await iniciarSesion(campos.correo.trim(), campos.contrasena);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <section className={styles.pagina}>
      <title>Entrar · Teitos</title>
      <div className={styles.tarjeta}>
        <h2 className={styles.titulo}>Entrar</h2>
        <form className={styles.formulario} onSubmit={enviar} noValidate>
          <CampoAcceso
            etiqueta="Correo electrónico"
            nombre="correo"
            type="email"
            autoComplete="email"
            value={campos.correo}
            onChange={cambiar}
            error={errores.correo}
          />
          <CampoAcceso
            etiqueta="Contraseña"
            nombre="contrasena"
            type="password"
            autoComplete="current-password"
            value={campos.contrasena}
            onChange={cambiar}
            error={errores.contrasena}
          />
          <button type="submit" className={`boton ${styles.enviar}`} disabled={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>
        </form>
        {error && (
          <p role="alert" className={styles.error}>
            ⚠ {error}
          </p>
        )}
        <BotonGoogle destino={destino} />
        <p className={styles.pie}>
          ¿No tienes cuenta? <Link to={`/registro${consultaVolver(params)}`}>Crear una cuenta</Link>
        </p>
      </div>
    </section>
  );
}

export default Entrar;
