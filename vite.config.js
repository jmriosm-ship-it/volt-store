import { spawn } from 'node:child_process'
import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const PHP = '127.0.0.1:8099'

// Un solo PHP por proceso: sigue vivo cuando Vite se reinicia y se apaga al cerrar.
function startPhp(logger, tries = 5) {
  if (globalThis.voltPhp) return
  const php = spawn('php', ['-d', 'upload_max_filesize=10M', '-d', 'post_max_size=12M', '-S', PHP, '-t', 'public'], { stdio: 'ignore' })
  globalThis.voltPhp = php
  const stop = () => php.kill()
  process.once('exit', stop)
  php.on('error', () => logger.warn('No se encontró PHP: el panel /admin/ no funcionará.'))
  // Si el puerto aún estaba ocupado por el PHP anterior, se reintenta.
  php.on('exit', () => {
    process.off('exit', stop)
    globalThis.voltPhp = null
    if (tries) setTimeout(() => startPhp(logger, tries - 1), 1000)
  })
}

// En desarrollo, "npm run dev" también enciende el servidor PHP del panel.
const phpServer = () => ({
  name: 'volt-php',
  apply: 'serve',
  configureServer(server) {
    if (server.httpServer) startPhp(server.config.logger)
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), phpServer()],
  // changeOrigin: false para que PHP vea la misma dirección que el navegador (si no, rechaza guardar).
  server: { proxy: { '/api': { target: `http://${PHP}`, changeOrigin: false } } },
  build: { rollupOptions: { input: { main: 'index.html', admin: 'admin/index.html' } } },
})
