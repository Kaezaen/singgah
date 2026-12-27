import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

/** Demo artwork resolves in demo mode only, so the public build never loads or emits it. */
const editionArtwork = {
  name: 'singgah-edition-artwork',
  config: (_config, { mode }) => {
    const edition = mode === 'demo' ? 'demo' : 'public';
    const file = (name) =>
      fileURLToPath(new URL(`./src/catalog/${name}.${edition}.ts`, import.meta.url));
    return {
      resolve: {
        alias: { 'virtual:destination-art': file('art'), 'virtual:province-map': file('map') },
      },
    };
  },
};

export default defineConfig({
  integrations: [react()],
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [editionArtwork] },
});
