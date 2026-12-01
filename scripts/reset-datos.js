// Restaura db.json desde db.original.json (que no se toca nunca)
// y crea la colección "solicitudes" vacía: json-server 1.0 no la crea solo.
import { readFileSync, writeFileSync } from "node:fs";

// Lee los datos originales y sobrescribe db.json con ellos, más la lista de solicitudes vacía.
const original = JSON.parse(readFileSync("db.original.json", "utf8"));
writeFileSync("db.json", JSON.stringify({ ...original, solicitudes: [] }, null, 2) + "\n");
console.log("db.json restaurado con solicitudes vacía");
