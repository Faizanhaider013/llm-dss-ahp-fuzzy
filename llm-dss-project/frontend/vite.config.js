import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The app is fully standalone — the decision engine runs in the browser,
// so no backend/proxy is required. Relative base keeps the build portable
// (works on Netlify, Vercel, GitHub Pages, or any static host).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
