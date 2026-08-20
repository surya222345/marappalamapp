import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    allowedHosts: true,
    proxy: {
      '/download': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
      '/api': 'http://localhost:5000'
    }
  }
})
