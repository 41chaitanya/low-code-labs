import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/', // Change this to '/your-repo-name/' if deploying to GitHub Pages
  server: {
    host: true,    // bind to 0.0.0.0 — accessible on local network
    port: 5173,
  },
})

