import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ------en desarrollo la base es / y al compilar para github pages es /almara/ (el nombre del repositorio)------
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? (process.env.VITE_BASE || '/Almara/') : '/',
}))
