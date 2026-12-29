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
/** Every checked detail in the demo. Add one here only after its source was opened. */
const checked: Record<string, string[]> = {
  'danau-maninjau': ['notice'],
  'istano-basa-pagaruyung': ['hours', 'fees', 'entrance'],
  'jam-gadang': ['notice', 'hours', 'entrance'],
  'jembatan-siti-nurbaya': ['notice', 'entrance'],
  'kelok-sembilan': ['notice'],
  'lembah-harau': ['hours', 'fees'],
  'lobang-jepang': ['hours', 'fees'],
  'masjid-raya-sumatera-barat': ['notice', 'hours', 'entrance'],
  mentawai: ['notice'],
  'ngarai-sianok': ['hours', 'fees'],
  'pantai-air-manis': ['entrance'],
};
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
    '$file cites its claims and holds only checked details',
    ({ file, entry }) => {
      expect(file).toBe(entry.slug + '.json');
      expect(entry.sources.length).toBeGreaterThan(0);
      const entrance = entry.kind === 'place' ? entry.entrance : undefined;
      const found = [...Object.keys(entry.practical ?? {}), ...(entrance ? ['entrance'] : [])];
      expect(found).toEqual(checked[entry.slug] ?? []);
      if (entrance) {
        // Inside West Sumatra, and the same numbers as on the map that the record links to.
        expect(entrance.latitude).toBeGreaterThan(-3.6);
        expect(entrance.latitude).toBeLessThan(1);
        expect(entrance.longitude).toBeGreaterThan(98.5);
        expect(entrance.longitude).toBeLessThan(102);
        const point = `mlat=${entrance.latitude}&mlon=${entrance.longitude}#`;
        expect(entrance.source.url).toContain(point);
      }
      expect(entry.media).toEqual([]);
    },
  );
});
