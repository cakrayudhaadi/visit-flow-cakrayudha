import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Permintaan /api diteruskan ke backend, jadi tidak perlu mengatur CORS.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' } },
});
