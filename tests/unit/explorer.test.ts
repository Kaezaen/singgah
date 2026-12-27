import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { maps } from '../../src/catalog/map.demo';
import { destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { OVERDUE } from '../../src/catalog/validate';
import { explorerPlaces } from '../../src/features/explorer/places';
import { readSaved, writeSaved } from '../../src/features/explorer/saved';
import provinceData from '../../src/content/provinces/sumatera-barat.json';

const folder = 'src/content/destinations/demo/';
const entries = readdirSync(folder).map((file) => ({
  ...destinationSchema.parse(JSON.parse(readFileSync(folder + file, 'utf8'))),
  category: '',
}));
const { landmarks } = maps.sumbar!;

describe('explorer places', () => {
  const places = explorerPlaces(
    { province: provinceSchema.parse(provinceData), destinations: entries },
    landmarks,
  );

  it('stands every demo entry on the map and leaves no orphan landmark', () => {
    expect(entries.map(({ id }) => id).sort()).toEqual(Object.keys(landmarks).sort());
    expect(places.every(({ landmark, picture }) => landmark && picture)).toBe(true);
  });

  it('never implies opening hours, fees or directions without evidence', () => {
    for (const { facts, href, kind } of places) {
      expect(facts.map(({ value }) => value).slice(0, 2)).toEqual([
        'Belum diverifikasi',
        'Belum diverifikasi',
      ]);
      expect(facts[2]!.value).toMatch(kind === 'Tempat' ? /Menunggu/ : /Pilih tempat/);
      expect(href).toMatch(/^\/sumatera-barat\/(tempat|kawasan)\/[a-z-]+\/$/);
    }
  });

  it('replaces overdue advice with a prompt to ask the operator', () => {
    const [entry] = entries;
    const [stale] = explorerPlaces(
      {
        province: provinceSchema.parse(provinceData),
        destinations: [{ ...entry!, practical: { hours: OVERDUE } }],
      },
      landmarks,
    );
    expect(stale!.facts[0]!.value).toBe('Tanyakan ke pengelola');
  });

  it('cites a source for each story', () => {
    expect(places.every(({ sources }) => sources.length > 0)).toBe(true);
  });
});

describe('saved places', () => {
  afterEach(() => vi.unstubAllGlobals());
  const store = (value: string | null) =>
    vi.stubGlobal('localStorage', { getItem: () => value, setItem: () => undefined });

  it('reads valid IDs and ignores malformed data', () => {
    store('["sumbar-jam-gadang",7,null]');
    expect(readSaved()).toEqual(['sumbar-jam-gadang']);
    for (const broken of [null, 'not json', '{"a":1}', '3']) {
      store(broken);
      expect(readSaved()).toEqual([]);
    }
  });

  it('reports blocked and full storage', () => {
    const refuse = () => {
      throw new Error('denied');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse });
    expect(readSaved()).toEqual([]);
    expect(writeSaved(['a'])).toBe(false);
    store(null);
    expect(writeSaved(['a'])).toBe(true);
  });
});
