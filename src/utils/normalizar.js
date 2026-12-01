// Quita tildes, mayúsculas y espacios de los extremos para poder comparar textos.
function normalizar(texto) {
  // NFD separa cada letra de su tilde y el replace borra las tildes.
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export default normalizar;
