// Quita mayúsculas, tildes y eñes: «A Coruña» → «a coruna».
function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export default normalizar;
