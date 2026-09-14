import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' deixa o build funcionar tanto na raiz de um domínio quanto num
// subdiretório (GitHub Pages em /repo/), sem precisar de configuração extra.
export default defineConfig({
  base: './',
  plugins: [react()],
  // O catálogo é grande: importá-lo como string + JSON.parse é bem mais rápido
  // de avaliar do que um objeto literal gigante.
  json: { stringify: true },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // O catálogo só muda quando o jogo muda; separá-lo mantém o cache do
        // navegador válido entre deploys do site.
        manualChunks: {
          catalogo: ['./src/data/catalog.json'],
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
