# Teitos · Portal de alquiler asequible

SPA en React (Vite + React Router 7) que consume una API REST local hecha con json-server.
Proyecto 1 de PMDM, 2º DAM.

## Arrancar en otra máquina

Hace falta Node.js 20 o superior.

```bash
npm install
npm run reset-datos
npm start
```

- `npm install` instala las dependencias (json-server va fijado a `1.0.0-beta.15`).
- `npm run reset-datos` crea `db.json` a partir de `db.original.json` con la colección `solicitudes` vacía.
  `db.original.json` no se modifica nunca.
- `npm start` arranca a la vez la aplicación (http://localhost:5173) y la API (http://localhost:3001).

## Otros scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Solo la aplicación |
| `npm run api` | Solo el servidor de datos |
| `npm run build` | Compila para producción en `dist/` |
| `npm run lint` | Revisa el código con oxlint |

## Endpoints

- `GET /convocatorias`, `GET /convocatorias/:id`
- `GET /viviendas`, `GET /viviendas/:id`
- `GET|POST /solicitudes`, `GET|PUT|DELETE /solicitudes/:id`

## Estructura

```
src/
  api/         peticiones a la API (la URL del servidor solo está aquí)
  hooks/       useFetch (cargando, error, datos) y useSeleccion
  components/  Header, Footer, DwellingCard, CallCard, FilterPanel, SolicitudForm, Modal, Pagination…
  pages/       una por ruta
  context/     selección y borrador de la solicitud (useReducer + localStorage)
  reglas/      acceso.js: regla de acceso por IPREM
  utils/       ordenar, normalizar, validar
  styles/      estilos globales y variables CSS
docs/          documentación del proyecto
```

## Versión publicada sin servidor

La versión desplegada no tiene json-server detrás. Las páginas que piden datos
muestran el estado de error con el botón «Reintentar». La navegación, la página 404
y el borrador guardado en localStorage siguen funcionando.
