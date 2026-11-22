import { useContext } from "react";
import { SeleccionContext } from "../context/SeleccionContext.jsx";

function useSeleccion() {
  return useContext(SeleccionContext);
}

export default useSeleccion;
