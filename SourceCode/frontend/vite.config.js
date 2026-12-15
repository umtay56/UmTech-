import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The backend allows this origin in CORS (app.cors.allowed-origins), so keep port 5173.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  // Firebase Auth + Material UI make the main bundle ~800 kB (~250 kB gzipped); the admin panel is split out.
  build: { chunkSizeWarningLimit: 900 },
});
