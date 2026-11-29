import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore Node resolves this builtin when loading the Vite config.
import { fileURLToPath, URL } from 'node:url';
// @ts-ignore Node supplies import.meta.url outside the browser type config.
const sourceDirectory = fileURLToPath(new URL('./src', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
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
    server: { port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:3001' } },
    preview: { port: 4173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:3001' } },
  };
});
