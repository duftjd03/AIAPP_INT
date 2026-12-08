import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    // OpenRouter API 프록시 설정 (CORS 문제 해결)
    proxy: {
      '/api/': {
        target: 'https://api.openrouter.ai',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api/v1'),
        secure: false,
        ws: false,
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
