import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The built page may load from and talk to its own server only, whatever an answer or an uploaded note contains
const offline = {
  name: 'offline',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta', injectTo: 'head-prepend',
    attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'" },
  }],
};

export default defineConfig({
  plugins: [react(), offline],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3456',
        changeOrigin: true,
      },
    },
  },
});
