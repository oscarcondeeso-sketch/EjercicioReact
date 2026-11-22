import { createContext, useEffect, useReducer } from "react";

export const SeleccionContext = createContext(null);

export const MAX_VIVIENDAS = 5;

const DATOS_VACIOS = { nombre: "", dni: "", email: "", telefono: "", personas: "1", ingresos: "" };

const INICIAL = {
  convocatoria: "",
  viviendas: [],
  datos: DATOS_VACIOS,
  paso: 0,
  solicitudId: null,
  editandoId: null,
};

function reducer(estado, accion) {
  switch (accion.type) {
    case "anadir": {
      const id = String(accion.vivienda.id);
      const convocatoria = String(accion.vivienda.convocatoriaId);
      if (convocatoria !== estado.convocatoria) {
        return { ...estado, convocatoria, viviendas: [id] };
      }
      if (estado.viviendas.includes(id) || estado.viviendas.length >= MAX_VIVIENDAS) return estado;
      return { ...estado, viviendas: [...estado.viviendas, id] };
    }
    case "quitar":
      return { ...estado, viviendas: estado.viviendas.filter((v) => v !== String(accion.id)) };
    case "mover": {
      const lista = [...estado.viviendas];
      const i = lista.indexOf(String(accion.id));
      const j = i + accion.salto;
      if (i < 0 || j < 0 || j >= lista.length) return estado;
      [lista[i], lista[j]] = [lista[j], lista[i]];
      return { ...estado, viviendas: lista };
    }
    case "convocatoria":
      if (accion.id === estado.convocatoria) return estado;
      return { ...estado, convocatoria: accion.id, viviendas: [] };
    case "dato":
      return { ...estado, datos: { ...estado.datos, [accion.campo]: accion.valor } };
    case "paso":
      return { ...estado, paso: accion.paso };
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
    case "enviada":
      return { ...INICIAL, solicitudId: accion.id };
    case "registrada":
      return { ...estado, solicitudId: accion.id };
    case "cancelarEdicion":
      return { ...INICIAL, solicitudId: estado.solicitudId };
    case "olvidar":
      return { ...estado, solicitudId: null, editandoId: null };
    default:
      return estado;
  }
}

function cargar() {
  try {
    return { ...INICIAL, ...JSON.parse(localStorage.getItem("teitos")) };
  } catch {
    return INICIAL;
  }
}

export function SeleccionProvider({ children }) {
  const [estado, dispatch] = useReducer(reducer, null, cargar);

  useEffect(() => {
    try {
      localStorage.setItem("teitos", JSON.stringify(estado));
    } catch {
    }
  }, [estado]);

  return <SeleccionContext.Provider value={{ estado, dispatch }}>{children}</SeleccionContext.Provider>;
}
