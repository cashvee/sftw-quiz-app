import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative asset paths make the built app work at any GitHub Pages repo URL.
export default defineConfig({
  plugins: [react()],
  base: './',
})
