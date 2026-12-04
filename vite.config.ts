import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore
import { fileURLToPath, URL } from 'node:url';
// @ts-ignore
const sourceDirectory = fileURLToPath(new URL('./src', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const { AUTH_PORT = '3001' } = loadEnv(mode, 'wserver', 'AUTH_PORT');
  const apiProxy = { '/api': `http://127.0.0.1:${AUTH_PORT}` };
  return {
    base: env.VITE_PUBLIC_BASE || '/',
    plugins: [
      react(),
      {
        name: 'preserve-component-styles',
        apply: 'build',
        enforce: 'post',
        transform(_code, id) {
          if (id.endsWith('.module.css')) return { moduleSideEffects: 'no-treeshake' };
        },
      },
    ],
    resolve: { alias: { '@': sourceDirectory } },
    server: { port: 5173, strictPort: true, proxy: apiProxy },
    preview: { port: 4173, strictPort: true, proxy: apiProxy },
  };
});
