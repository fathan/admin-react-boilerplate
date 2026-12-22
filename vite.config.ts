import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from "vite-tsconfig-paths";

import { validateEnv } from './src/config/env.schema';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  validateEnv(loadEnv(mode, process.cwd()), {
    isRelease: command === 'build' && mode !== 'development',
  });

  return {
    server: {
      host: true,
      port: 5175
    },
    plugins: [react(), tsconfigPaths()],
    optimizeDeps: {
      exclude: ['lucide-react'],
    }
  };
});
