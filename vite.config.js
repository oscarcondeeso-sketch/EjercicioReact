import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuración de Vite: activa el soporte de React. https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
