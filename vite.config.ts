import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // Líně načítané knihovny se předpřipraví hned, aby dev server nemusel
    // při prvním otevření PDF nebo DOCX obnovovat stránku
    include: ['pdfjs-dist', 'pdfjs-dist/build/pdf.worker.min.mjs', 'mammoth/mammoth.browser.js'],
  },
  build: {
    // pdf.js a mammoth se načítají líně, proto zvýšený limit pro varování
    chunkSizeWarningLimit: 1200,
  },
})
