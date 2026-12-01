// Traducen los valores de los datos al texto que se muestra.
const ASCENSOR = { true: "sí", false: "no" };
const ACCESIBILIDAD = { adaptada: "adaptada", practicable: "practicable", sin_adaptar: "sin adaptar" };

// Junta municipio y provincia, sin repetirlos si coinciden o falta alguno.
function ubicacion(municipio, provincia) {
  if (!provincia || municipio === provincia) return municipio ?? provincia;
  if (!municipio) return provincia;
  return `${municipio}, ${provincia}`;
}

// Características de una vivienda.
function Specs({ dwelling }) {
  return (
    <div className="specs">
      {/* Referencia y ubicación. */}
      <p>{dwelling.referencia ?? "Sin referencia"}</p>
      <p>{ubicacion(dwelling.municipio, dwelling.provincia)}</p>
      {/* Detalles. Si falta el ascensor o la accesibilidad, pone «sin datos». */}
      <p>Tipología: {dwelling.tipologia}</p>
      <p>Superficie: {dwelling.superficie} m²</p>
      <p>Planta: {dwelling.planta}</p>
      <p>Ascensor: {ASCENSOR[dwelling.ascensor] ?? "sin datos"}</p>
      <p>Accesibilidad: {ACCESIBILIDAD[dwelling.accesibilidad] ?? "sin datos"}</p>
    </div>
  );
}

export default Specs;
