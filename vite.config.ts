import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  // Keep the build portable between localhost and the GitHub Pages project path.
  base: './',
  plugins: [react(), tailwind()],
})
