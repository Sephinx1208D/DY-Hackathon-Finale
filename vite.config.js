import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: ['https://notiq-fu1u.onrender.com'], // Add your Render URL here
    port: 10000, // Render's default port
    host: true,  // Listens on all addresses
  }
})
