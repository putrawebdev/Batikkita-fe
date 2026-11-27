import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Browser hanya berbicara ke localhost:5173. Permintaan ke API Laravel diteruskan (proxy)
// sehingga cookie Sanctum berlaku di satu asal yang sama dan tidak ada masalah CORS.
const backend = 'http://localhost:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: backend, changeOrigin: false },
      '/sanctum': { target: backend, changeOrigin: false },
      '/storage': { target: backend, changeOrigin: false },
    },
  },
})
