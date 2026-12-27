import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const demo = (name: string) =>
  fileURLToPath(new URL(`./src/catalog/${name}.demo.ts`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: { 'virtual:destination-art': demo('art'), 'virtual:province-map': demo('map') },
  },
});
