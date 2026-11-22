function SearchBar({ busqueda, onBusqueda, orden, onOrden, total, vista, onVista, convocatoria, onConvocatoria, convocatorias, provincias, onProvincia, provincia, precioMax, onPrecioMax, precioTope }) {
  return (
    <div className="search-bar">
      {onBusqueda && (
        <input
          type="search"
          aria-label="Buscar por municipio, provincia o referencia"
          placeholder="Buscar por municipio, provincia o referencia"
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
        />
      )}

      <input
        aria-label="Provincia"
        list="lista-provincias"
        placeholder="Provincia"
        value={provincia}
        onChange={(e) => onProvincia(e.target.value)}
      />
      <datalist id="lista-provincias">
        {provincias.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      <select aria-label="Ordenar" value={orden} onChange={(e) => onOrden(e.target.value)}>
        <option value="ninguno">Sin ordenar</option>
        <option value="asc">Renta: menor a mayor</option>
        <option value="desc">Renta: mayor a menor</option>
        {onBusqueda && <option value="sup-asc">Superficie: menor a mayor</option>}
        {onBusqueda && <option value="sup-desc">Superficie: mayor a menor</option>}
      </select>

      <select aria-label="Convocatoria" value={convocatoria} onChange={(e) => onConvocatoria(e.target.value)}>
        <option value="">Todas las convocatorias</option>
          {convocatorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.codigo}
            </option>
          ))}
      </select>

      {onPrecioMax && (
        <label className="deslizador">
          Precio máximo: <strong>{precioMax} €/mes</strong>
          <input
            type="range"
            min="0"
            max={precioTope}
            step="10"
            value={precioMax}
            onChange={(e) => onPrecioMax(Number(e.target.value))}
          />
        </label>
      )}

      <div className="vistas">
        <button type="button" aria-pressed={vista === "rejilla"} onClick={() => onVista("rejilla")}>Rejilla</button>
        <button type="button" aria-pressed={vista === "lista"} onClick={() => onVista("lista")}>Lista</button>
      </div>

      <p className="result-count" aria-live="polite">
        {total} {total === 1 ? 'resultado encontrado' : 'resultados encontrados'}
      </p>
    </div>
  );
}

export default SearchBar;