import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/Chinese_study_app/',
  server: {
    port: 3000,
    open: true
  }
})