import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Shared with the bucket CORS rule (ticket-3-1) and the backend CORS config (ticket-7-2)
    port: 5173,
    strictPort: true,
    // The browser talks to its own origin; /v1 calls go to the backend
    proxy: {
      '/v1': 'http://localhost:8080',
    },
  },
})
