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
const drafts = read(root).map(({ file, data }) => ({ file, entry: destinationSchema.parse(data) }));
const demo = read(root + 'demo/').map(({ file, data }) => ({
  file,
  entry: destinationSchema.parse(data),
}));

describe('researched places', () => {
  it('keeps drafts out of both editions and demo records out of the public one', () => {
    const categories = read('src/content/categories/').map(({ data }) =>
      categorySchema.parse(data),
    );
    const all = [...demo, ...drafts].map(({ entry }) => entry);
    const shown = (mode: 'public' | 'demo') =>
      buildCatalog([provinceSchema.parse(provinceData)], categories, all, mode)[0]!.destinations;
    expect(shown('demo').every(({ status }) => status !== 'draft')).toBe(true);
    expect(shown('demo')).toHaveLength(77);
    expect(shown('public').every(({ status }) => status === 'published')).toBe(true);
  });
  it.each([...demo, ...drafts])(
    '$file cites its claims and holds no unreviewed detail',
    ({ file, entry }) => {
      expect(file).toBe(entry.slug + '.json');
      expect(entry.sources.length).toBeGreaterThan(0);
      // Hours, fees, coordinates and pictures need a reviewer first.
      expect(entry).not.toHaveProperty('practical');
      expect(entry).not.toHaveProperty('entrance');
      expect(entry.media).toEqual([]);
    },
  );
});
