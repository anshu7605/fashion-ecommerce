import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),],
  server: {
    proxy: {
      // Same-origin in dev: avoids "Failed to fetch" when the backend is up but
      // cross-origin or mixed-network (e.g. Vite "Network" URL vs localhost) misbehaves.
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        ws: true,
        rewrite: (path) => path.replace(/^\/api/, '') || '/',
      },
    },
  },
})
