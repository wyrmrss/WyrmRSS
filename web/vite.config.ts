import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backendUrl = process.env.WYRM_BACKEND_URL ?? "http://localhost:3001"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envPrefix: "WYRM_",
  server: {
    proxy: {
      "/api": backendUrl,
    },
  },
  preview: {
    proxy: {
      "/api": backendUrl,
    },
  },
})
