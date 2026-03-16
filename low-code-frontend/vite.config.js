import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/low-code-labs/',
  server: {
    host: true,    // bind to 0.0.0.0 — accessible on local network
    port: 5173,
  },
})

