import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import BotonGoogle from "../components/BotonGoogle.jsx";
import CampoAcceso from "../components/CampoAcceso.jsx";
import { registrarse } from "../api/auth.js";
import { useSesion } from "../context/SesionContext.jsx";
import { LONGITUD_MINIMA_CONTRASENA, consultaVolver, correoValido, rutaVolver } from "../utils/sesion.js";
import styles from "./Acceso.module.css";

function validar({ nombre, correo, contrasena, repetir }) {
  const errores = {};
  if (!nombre.trim()) errores.nombre = "Escribe tu nombre.";
  if (!correoValido(correo)) errores.correo = "Escribe un correo válido, como nombre@correo.es.";
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    errores.contrasena = `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`;
  }
  if (repetir !== contrasena) errores.repetir = "Las contraseñas no coinciden.";
  return errores;
}

function Registro() {
  const { usuario } = useSesion();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [campos, setCampos] = useState({ nombre: "", correo: "", contrasena: "", repetir: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [pendienteConfirmar, setPendienteConfirmar] = useState(false);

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
      const { session } = await registrarse(campos.nombre.trim(), campos.correo.trim(), campos.contrasena);
      if (session) {
        navigate(destino, { replace: true });
        return;
      }
      setPendienteConfirmar(true);
    } catch (err) {
      setError(err.message);
    }
    setEnviando(false);
  }

  return (
    <section className={styles.pagina}>
      <title>Crear cuenta · Teitos</title>
      <div className={styles.tarjeta}>
        <h2 className={styles.titulo}>Crear cuenta</h2>
        {pendienteConfirmar ? (
          <p role="status" className={styles.aviso}>
            Te hemos enviado un correo a <strong>{campos.correo.trim()}</strong>. Confirma la cuenta y después entra
            con tu contraseña.
          </p>
        ) : (
          <form className={styles.formulario} onSubmit={enviar} noValidate>
            <CampoAcceso
              etiqueta="Nombre"
              nombre="nombre"
              autoComplete="name"
              value={campos.nombre}
              onChange={cambiar}
              error={errores.nombre}
            />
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
              autoComplete="new-password"
              value={campos.contrasena}
              onChange={cambiar}
              error={errores.contrasena}
            />
            <CampoAcceso
              etiqueta="Repetir contraseña"
              nombre="repetir"
              type="password"
              autoComplete="new-password"
              value={campos.repetir}
              onChange={cambiar}
              error={errores.repetir}
            />
            <button type="submit" className={`boton ${styles.enviar}`} disabled={enviando}>
              {enviando ? "Creando cuenta…" : "Crear cuenta"}
            </button>
          </form>
        )}
        {error && (
          <p role="alert" className={styles.error}>
            ⚠ {error}
          </p>
        )}
        {!pendienteConfirmar && <BotonGoogle destino={destino} />}
        <p className={styles.pie}>
          ¿Ya tienes cuenta? <Link to={`/entrar${consultaVolver(params)}`}>Entrar</Link>
        </p>
      </div>
    </section>
  );
}

export default Registro;
