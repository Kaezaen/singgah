import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  FILTERS,
  filterById,
  passes,
  readAddress,
  writeAddress,
} from '../../src/features/explorer/filters';

const folder = 'src/content/destinations/demo/';
const places = readdirSync(folder).map(
  (file) => JSON.parse(readFileSync(folder + file, 'utf8')) as { categoryId: string },
);

describe('filters', () => {
  it('puts every category in exactly one filter', () => {
    const known = readdirSync('src/content/categories').map((file) => file.slice(0, -5));
    expect(FILTERS.flatMap(({ categories }) => categories).sort()).toEqual(known.sort());
  });

  it('splits all 77 places without leaving one out', () => {
    const counts = FILTERS.map((filter) => places.filter((place) => passes(place, filter)).length);
    expect(counts).toEqual([16, 14, 22, 25]);
    expect(places.filter((place) => passes(place))).toHaveLength(77);
  });

  it('reads back every address it writes', () => {
    for (const filter of [undefined, ...FILTERS])
      for (const id of [null, 'sumbar-jam-gadang'])
        expect(readAddress(writeAddress(id, filter))).toEqual({ id, filter });
    expect(writeAddress(null)).toBe('');
    expect(writeAddress('sumbar-jam-gadang')).toBe('?pilih=sumbar-jam-gadang');
    expect(writeAddress(null, filterById('air'))).toBe('?kategori=air');
  });

  it('ignores a filter it does not know', () => {
    for (const search of ['?kategori=', '?kategori=semua', '?kategori=PANTAI', '?lain=pantai'])
      expect(readAddress(search).filter).toBeUndefined();
  });
});
