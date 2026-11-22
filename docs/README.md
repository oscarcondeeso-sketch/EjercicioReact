# Documentación

Aquí van la memoria en PDF, la exportación del Figma y las capturas.

## Decisiones tomadas

- **Datos**: el buscador pide `/viviendas?adjudicada=false` una vez y filtra en el cliente,
  porque la búsqueda sin tildes y la regla de acceso no se pueden pedir a json-server.
- **Ids**: `id` llega como texto y `convocatoriaId` como número; se comparan con `String()`.
- **Unión de colecciones**: `_embed` no funciona, así que la ficha pide la vivienda y después su convocatoria.
- **Plazo abierto**: se toma el campo `estado === "abierta"` de la convocatoria.
- **Solicitud**: es de una sola convocatoria, con 5 viviendas como máximo en orden de preferencia.
  Solo se permite una solicitud por DNI y convocatoria.
- **Regla de acceso** (`src/reglas/acceso.js`): si no se indican ingresos, no se filtra.
- **db.original.json**: se generó a partir del `db.json` del repositorio, quitando 6 viviendas de prueba
  que se habían creado con POST y la clave `$schema`. Quedan 1200 viviendas, 979 libres.
