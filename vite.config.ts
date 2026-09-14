import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import electron from 'vite-plugin-electron/simple'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Solo escritorio: `vite` arranca el servidor del renderer y abre la ventana de Electron.
export default defineConfig({
  // Rutas relativas: la app carga dist/index.html desde el disco.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    electron({
      main: {
        entry: 'electron/main.ts',
      },
      preload: {
        input: 'electron/preload.ts',
        // Con sandbox activado el preload debe ser CommonJS.
        vite: {
          build: {
            rollupOptions: { output: { format: 'cjs', entryFileNames: '[name].js' } },
          },
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
