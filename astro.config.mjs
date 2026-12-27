import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

/** Demo paintings resolve in demo mode only, so the public build never loads or emits them. */
const destinationArt = {
  name: 'singgah-destination-art',
  config: (_config, { mode }) => ({
    resolve: {
      alias: {
        'virtual:destination-art': fileURLToPath(
          new URL(
            mode === 'demo' ? './src/catalog/art.demo.ts' : './src/catalog/art.public.ts',
            import.meta.url,
          ),
        ),
      },
    },
  }),
};

export default defineConfig({
  integrations: [react()],
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [destinationArt] },
});
