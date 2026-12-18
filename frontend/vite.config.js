import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const DEV_SERVER_PORT = 5173;
const DEFAULT_API_TARGET = 'http://localhost:4000';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: DEV_SERVER_PORT,
      strictPort: true,
      proxy: { '/api': { target: env.API_PROXY_TARGET || DEFAULT_API_TARGET } },
    },
  };
});
