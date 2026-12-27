import { getCollection } from 'astro:content';
import { buildCatalog } from './validate';

export const isDemo = import.meta.env.MODE === 'demo';

export async function loadCatalog() {
  const [provinces, categories, destinations] = await Promise.all([
    getCollection('provinces'),
    getCollection('categories'),
    getCollection('destinations'),
  ]);
  return buildCatalog(
    provinces.map((p) => p.data),
    categories.map((c) => c.data),
    destinations.map(({ id, data }) => {
      if (id.startsWith('demo/') !== (data.status === 'demo'))
        throw new Error(`${id}: demo directory and status must match`);
      return data;
    }),
    isDemo ? 'demo' : 'public',
  );
}
