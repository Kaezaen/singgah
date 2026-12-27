import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { provinceSchema, categorySchema, destinationSchema } from './catalog/schema';

// Key Astro's store by file, so duplicate editorial slugs cannot overwrite each other
// before the cross-collection checks run.
function files(folder: string) {
  return glob({
    base: './src/content/' + folder,
    pattern: '**/*.json',
    generateId: ({ entry }) => entry,
  });
}

export const collections = {
  provinces: defineCollection({ loader: files('provinces'), schema: provinceSchema }),
  categories: defineCollection({ loader: files('categories'), schema: categorySchema }),
  destinations: defineCollection({ loader: files('destinations'), schema: destinationSchema }),
};
