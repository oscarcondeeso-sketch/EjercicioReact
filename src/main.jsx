import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.jsx'
import { SeleccionProvider } from './context/SeleccionContext.jsx'
import { SesionProvider } from './context/SesionContext.jsx'

// Arranca la aplicación: monta React en #root con el enrutador y el contexto de la solicitud.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter permite usar rutas y SeleccionProvider comparte la solicitud con toda la app. */}
    <BrowserRouter>
      <SesionProvider>
        <SeleccionProvider>
          <App />
        </SeleccionProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)
