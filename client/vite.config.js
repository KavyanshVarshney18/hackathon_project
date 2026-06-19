import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/sf': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/sf/, ''),
      },
      '/api/nlp': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/api/login': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})

