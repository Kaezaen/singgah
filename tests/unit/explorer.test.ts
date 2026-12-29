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
const map = maps.sumbar!;

describe('explorer places', () => {
  const places = explorerPlaces(
    { province: provinceSchema.parse(provinceData), destinations: entries },
    map,
  );

  it('puts every demo entry on the map once, as a landmark or as a point', () => {
    const { landmarks, points, thumbs } = map;
    const ids = [...Object.keys(landmarks), ...Object.keys(points)];
    expect(ids.sort()).toEqual(entries.map(({ id }) => id).sort());
    for (const { id, landmark, point, picture, categoryId } of places) {
      expect(Boolean(landmark), id).toBe(!point);
      expect(landmark ? picture : thumbs[categoryId], id).toBeDefined();
    }
  });

  it('keeps each region together, in the order of its first place', () => {
    const regions = places.map(({ region }) => region);
    const turns = regions.filter((region, i) => region !== regions[i - 1]);
    expect(turns).toHaveLength(new Set(regions).size);
    const [first] = [...entries].sort((a, b) => a.order - b.order);
    expect(places.map(({ id }) => id)).toHaveLength(entries.length);
    expect(regions).toContain(first!.region);
  });

  it('never implies opening hours, fees or directions without evidence', () => {
    for (const { id, notice, facts, route, href } of places) {
      const entry = entries.find((record) => record.id === id)!;
      const { practical } = entry;
      const [hours, fees, direction] = facts;
      expect(hours!.value, id).toBe(practical?.hours?.value ?? 'Belum diverifikasi');
      expect(fees!.value, id).toBe(practical?.fees?.value ?? 'Belum diverifikasi');
      expect(notice?.value, id).toBe(practical?.notice?.value);
      expect(notice?.checked?.url, id).toBe(practical?.notice?.source.url);
      const entrance = entry.kind === 'place' ? entry.entrance : undefined;
      if (entrance) {
        expect(direction).toMatchObject({ label: 'Titik masuk', value: entrance.name });
        expect(new URL(route!).searchParams.get('destination'), id).toBe(
          `${entrance.latitude},${entrance.longitude}`,
        );
      } else {
        const inside = entries.some((other) => other.kind === 'place' && other.areaId === id);
        const area = inside ? 'Pilih tempat di kawasan ini' : 'Belum tersedia';
        expect(direction!.value, id).toBe(
          entry.kind === 'place' ? 'Menunggu titik masuk dicek' : area,
        );
        expect(route, id).toBeUndefined();
      }
      // What was checked says by whom and when. What was not claims neither.
      for (const { value, checked } of [...facts, ...(notice ? [notice] : [])]) {
        expect(/^(Belum|Menunggu|Pilih)/.test(value), id + ': ' + value).toBe(!checked);
        if (checked) expect(checked.on).toMatch(/^\d{1,2} \S+ \d{4}$/);
      }
      expect(href).toMatch(/^\/sumatera-barat\/(tempat|kawasan)\/[a-z0-9-]+\/$/);
    }
  });

  it('replaces overdue advice with a prompt to ask the operator', () => {
    const [entry] = entries;
    const [stale] = explorerPlaces(
      {
        province: provinceSchema.parse(provinceData),
        destinations: [{ ...entry!, practical: { hours: OVERDUE, notice: OVERDUE } }],
      },
      map,
    );
    expect(stale!.facts[0]).toEqual({ label: 'Jam buka', value: 'Tanyakan ke pengelola' });
    expect(stale!.notice).toEqual({ value: 'Tanyakan kondisi terbaru sebelum berangkat.' });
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
