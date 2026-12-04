import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

const apiProxy: Record<string, ProxyOptions> = {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        // Le backend n'autorise que les origines 5101-5111 : on supprime Origin côté proxy dev/preview
        proxyReq.removeHeader('origin')
      })
    },
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5113,
    proxy: apiProxy,
  },
  preview: {
    port: 5113,
    proxy: apiProxy,
  },
})
