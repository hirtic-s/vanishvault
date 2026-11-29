import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// "/" is the static home page (index.html); the three app routes are one React app (app.html).
const appRoutes = [/^\/upload\/?$/, /^\/file\/[^/]+\/?$/, /^\/dashboard\/?$/]

const appFallback = () => {
  const rewrite = (req, _res, next) => {
    const path = (req.url || '').split('?')[0]
    if (appRoutes.some(re => re.test(path))) req.url = '/app.html'
    next()
  }
  return {
    name: 'app-fallback',
    configureServer: server => { server.middlewares.use(rewrite) },
    configurePreviewServer: server => { server.middlewares.use(rewrite) },
  }
}

export default defineConfig({
  plugins: [react(), appFallback()],
  define: {
    global: 'globalThis',
  },
  build: {
    assetsDir: 'bundle',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        app: resolve(import.meta.dirname, 'app.html'),
      },
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8080'
    }
  }
})
