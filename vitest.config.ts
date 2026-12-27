import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      'virtual:destination-art': fileURLToPath(
        new URL('./src/catalog/art.demo.ts', import.meta.url),
      ),
    },
  },
});
