import { createContext, useContext, useEffect, useReducer } from "react";

// Contexto donde se guarda la solicitud.
const SeleccionContext = createContext(null);

// Hook para leer y modificar la solicitud desde cualquier componente.
export const useSeleccion = () => useContext(SeleccionContext);

// Máximo de viviendas por solicitud.
export const MAX_VIVIENDAS = 5;

// Estado inicial: sin convocatoria ni viviendas, formulario vacío y en el primer paso.
// solicitudId es la solicitud ya enviada; editandoId, la que se está modificando.
const DATOS_VACIOS = { nombre: "", dni: "", email: "", telefono: "", personas: "1", ingresos: "" };

const INICIAL = {
  convocatoria: "",
  viviendas: [],
  datos: DATOS_VACIOS,
  paso: 0,
  solicitudId: null,
  editandoId: null,
};

// Recibe el estado y una acción y devuelve el estado nuevo: añadir, quitar y mover viviendas,
// cambiar de convocatoria, guardar datos y paso, y empezar, terminar o cancelar una edición.
// Todas las viviendas son de la misma convocatoria: al cambiarla, la lista empieza de nuevo.
function reducer(estado, accion) {
  switch (accion.type) {
    // Añade una vivienda. Si es de otra convocatoria, empieza una lista nueva solo con ella;
    // si ya estaba o se ha llegado al máximo, no hace nada.
    case "anadir": {
      const id = String(accion.vivienda.id);
      const convocatoria = String(accion.vivienda.convocatoriaId);
      if (convocatoria !== estado.convocatoria) {
        return { ...estado, convocatoria, viviendas: [id] };
      }
      if (estado.viviendas.includes(id) || estado.viviendas.length >= MAX_VIVIENDAS) return estado;
      return { ...estado, viviendas: [...estado.viviendas, id] };
    }
    // Quita una vivienda de la lista.
    case "quitar":
      return { ...estado, viviendas: estado.viviendas.filter((v) => v !== String(accion.id)) };
    // Sube o baja una vivienda intercambiándola con su vecina. Si se sale de la lista, no hace nada.
    case "mover": {
      const lista = [...estado.viviendas];
      const i = lista.indexOf(String(accion.id));
      const j = i + accion.salto;
      if (i < 0 || j < 0 || j >= lista.length) return estado;
      [lista[i], lista[j]] = [lista[j], lista[i]];
      return { ...estado, viviendas: lista };
    }
    // Cambia de convocatoria y vacía las viviendas, que eran de la anterior.
    case "convocatoria":
      if (accion.id === estado.convocatoria) return estado;
      return { ...estado, convocatoria: accion.id, viviendas: [] };
    // Guarda el valor de un campo del formulario.
    case "dato":
      return { ...estado, datos: { ...estado.datos, [accion.campo]: accion.valor } };
    // Cambia el paso del formulario.
    case "paso":
      return { ...estado, paso: accion.paso };
    // Carga en el formulario una solicitud ya enviada para modificarla.
    case "editar": {
      const s = accion.solicitud;
      return {
        ...estado,
        editandoId: s.id,
        paso: 0,
        convocatoria: String(s.convocatoriaId),
        viviendas: s.viviendas,
        datos: { ...DATOS_VACIOS, ...s.datos },
      };
    }
    // Solicitud enviada: vacía el formulario y recuerda su id.
    case "enviada":
      return { ...INICIAL, solicitudId: accion.id };
    // Solicitud encontrada por DNI: recuerda su id.
    case "registrada":
      return { ...estado, solicitudId: accion.id };
    // Deja de editar: vacía el formulario pero conserva la solicitud enviada.
    case "cancelarEdicion":
      return { ...INICIAL, solicitudId: estado.solicitudId };
    // Olvida la solicitud enviada, por ejemplo al retirarla.
    case "olvidar":
      return { ...estado, solicitudId: null, editandoId: null };
    default:
      return estado;
  }
}

// Recupera la solicitud guardada en el navegador; si no hay o está mal, empieza de cero.
function cargar() {
  try {
    return { ...INICIAL, ...JSON.parse(localStorage.getItem("teitos")) };
  } catch {
    return INICIAL;
  }
}

// Da acceso a la solicitud a toda la aplicación y la guarda en el navegador con cada cambio.
export function SeleccionProvider({ children }) {
  // Estado de la solicitud, que empieza con lo guardado en el navegador.
  const [estado, dispatch] = useReducer(reducer, null, cargar);

  // Guarda la solicitud en localStorage con cada cambio. Si el navegador no deja, se ignora.
  useEffect(() => {
    try {
      localStorage.setItem("teitos", JSON.stringify(estado));
    } catch {}
  }, [estado]);

  return <SeleccionContext.Provider value={{ estado, dispatch }}>{children}</SeleccionContext.Provider>;
}
