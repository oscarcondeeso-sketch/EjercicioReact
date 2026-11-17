function Accesibilidad({ accesibilidad }) {
  if (accesibilidad === "adaptada") return "adaptada";
  if (accesibilidad === "practicable") return "practicable";
  if (accesibilidad === "sin_adaptar") return "sin adaptar";
  return "sin datos";
}
export default Accesibilidad;
