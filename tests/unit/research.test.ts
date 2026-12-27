import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categorySchema, destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { buildCatalog } from '../../src/catalog/validate';
import provinceData from '../../src/content/provinces/sumatera-barat.json';

const read = (folder: string) =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .map((file) => ({ file, data: JSON.parse(readFileSync(folder + file, 'utf8')) as unknown }));
const root = 'src/content/destinations/';
const researched = read(root).map(({ file, data }) => ({
  file,
  entry: destinationSchema.parse(data),
}));
const drafts = researched.filter(({ entry }) => entry.status === 'draft');
const demo = read(root + 'demo/').map(({ data }) => destinationSchema.parse(data));

describe('researched places', () => {
  it('fits the catalog without appearing in either edition', () => {
    const categories = read('src/content/categories/').map(({ data }) =>
      categorySchema.parse(data),
    );
    const all = [...demo, ...drafts.map(({ entry }) => entry)];
    for (const mode of ['public', 'demo'] as const) {
      const [built] = buildCatalog([provinceSchema.parse(provinceData)], categories, all, mode);
      expect(built!.destinations.filter(({ status }) => status === 'draft')).toEqual([]);
    }
  });
  it.each(drafts)('$file cites its claims and holds no unreviewed detail', ({ file, entry }) => {
    expect(file).toBe(entry.slug + '.json');
    expect(entry.sources.length).toBeGreaterThan(0);
    // Hours, fees, coordinates and pictures need a reviewer first.
    expect(entry).not.toHaveProperty('practical');
    expect(entry).not.toHaveProperty('entrance');
    expect(entry.media).toEqual([]);
  });
});
