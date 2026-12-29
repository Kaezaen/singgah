import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  provinceSchema,
  categorySchema,
  destinationSchema,
  type Destination,
} from '../../src/catalog/schema';
import { buildCatalog, OVERDUE } from '../../src/catalog/validate';
import { today } from '../../src/utils/today';
import { destinationPath } from '../../src/utils/routes';
import provinceData from '../../src/content/provinces/sumatera-barat.json';
import heritage from '../../src/content/categories/heritage.json';
import lake from '../../src/content/categories/lake.json';
import coast from '../../src/content/categories/coast.json';
import clock from '../../src/content/destinations/demo/jam-gadang.json';
import water from '../../src/content/destinations/demo/danau-maninjau.json';
import beach from '../../src/content/destinations/demo/pantai-air-manis.json';

const province = provinceSchema.parse(provinceData);
const categories = [heritage, lake, coast].map((c) => categorySchema.parse(c));
// These tests travel in time, so the dates of the real facts stay out of the fixture.
const place = destinationSchema.parse({ ...clock, practical: undefined, entrance: undefined });
const area = destinationSchema.parse(water);
const shore = destinationSchema.parse(beach);
const demo = [place, area, shore];
const catalog = (entries: Destination[], mode: 'demo' | 'public' = 'demo') =>
  buildCatalog([province], categories, entries, mode)[0]!.destinations;

// Synthetic evidence is confined to tests.
const dates = { checkedOn: '2020-01-01', reviewBy: '2030-01-01' };
const source = {
  url: 'https://example.org/test',
  publisher: 'Test publisher',
  supports: 'Fixture only',
};
const published = {
  ...place,
  status: 'published',
  review: { ...dates, reviewer: 'Fixture' },
  sources: [source],
};
const entrance = {
  name: 'Fixture gate',
  latitude: 11,
  longitude: 120,
  verified: true,
  source,
  ...dates,
};
const anchor = { x: 1500, y: 950, level: 'province', variant: 'fixture' };

describe('record validation', () => {
  it('accepts the three demo entries in editorial order', () => {
    expect(catalog([...demo].reverse()).map((d) => d.name)).toEqual([
      'Jam Gadang',
      'Danau Maninjau',
      'Pantai Air Manis',
    ]);
  });
  it('allows separately evidenced coordinates, media and facts', () => {
    const valid = destinationSchema.parse({
      ...published,
      entrance,
      anchors: [anchor],
      media: [
        {
          asset: 'fixture',
          creator: 'Tester',
          attribution: 'Test',
          rights: 'Test only',
          evidence: 'Test record',
        },
      ],
      practical: { hours: { value: 'Fixture', source, ...dates } },
    });
    expect(catalog([valid], 'public')).toHaveLength(1);
  });
  it.each([
    { id: 'Bad ID' },
    { id: '' },
    { slug: '../admin' },
    { slug: 'Jam Gadang' },
    { kind: 'region' },
    { status: 'reviewed' },
    { media: [{ asset: 'image', creator: 'Test' }] },
    { sources: [{ ...source, url: 'javascript:void(0)' }] },
    { practical: { fees: { value: 'Unknown' } } },
    { practical: { hours: { value: 'test', source, ...dates, reviewBy: dates.checkedOn } } },
    { anchors: [{ ...anchor, x: -1 }] },
    { anchors: [{ ...anchor, latitude: 1 }] },
    { entrance: { ...entrance, latitude: 91 } },
    { entrance: { ...entrance, longitude: -181 } },
    { entrance: { ...entrance, longitude: Infinity } },
    { entrance: { ...entrance, latitude: '1' } },
    { entrance: { ...entrance, verified: false } },
    { entrance: { ...entrance, source: undefined } },
    { entrance: { ...entrance, name: undefined } },
    { entrance: anchor },
    { kind: 'area', entrance },
    { kind: 'area', areaId: area.id },
  ])('rejects malformed record %#', (fields) => {
    expect(destinationSchema.safeParse({ ...place, ...fields }).success).toBe(false);
  });
  it.each([
    { review: undefined },
    { sources: [] },
    { review: { ...dates, reviewer: '' } },
    { review: { ...dates, checkedOn: '2020-02-31', reviewer: 'Fixture' } },
  ])('requires publication evidence %#', (fields) => {
    expect(destinationSchema.safeParse({ ...published, ...fields }).success).toBe(false);
  });
});

describe('catalog integrity', () => {
  it('rejects duplicate province IDs and slugs', () => {
    for (const other of [
      { ...province, slug: 'other' },
      { ...province, id: 'other' },
    ])
      expect(() => buildCatalog([province, other], categories, [], 'public')).toThrow(
        /Duplicate province/,
      );
  });
  it('rejects duplicate entry IDs and slugs across kinds and statuses', () => {
    expect(() => catalog([place, { ...area, status: 'draft', id: place.id }])).toThrow(
      /Duplicate destination ID/,
    );
    expect(() => catalog([place, { ...area, slug: place.slug }])).toThrow(
      /Duplicate destination slug/,
    );
  });
  it('scopes slugs to a province but keeps area references local', () => {
    const provinces = [province, { ...province, id: 'other', slug: 'other' }];
    const other = { ...place, kind: 'place' as const, provinceId: 'other', id: 'other-place' };
    expect(buildCatalog(provinces, categories, [...demo, other], 'demo')).toHaveLength(2);
    expect(() =>
      buildCatalog(provinces, categories, [...demo, { ...other, areaId: area.id }], 'demo'),
    ).toThrow(/area reference/);
  });
  it('checks categories and provinces', () => {
    expect(() => catalog([{ ...place, provinceId: 'unknown' }])).toThrow(/unknown province/);
    expect(() => catalog([{ ...place, categoryId: 'unknown' }])).toThrow(/unknown category/);
    expect(() => buildCatalog([province], [...categories, heritage], demo, 'public')).toThrow(
      /Duplicate category/,
    );
  });
  it('validates area type and prevents published children of hidden areas', () => {
    const child = { ...place, kind: 'place' as const, areaId: area.id };
    expect(catalog([child, area])).toHaveLength(2);
    expect(() => catalog([child])).toThrow(/area reference/);
    expect(() => catalog([child, { ...shore, id: area.id }])).toThrow(/area reference/);
    expect(() =>
      catalog([destinationSchema.parse({ ...published, areaId: area.id }), area], 'public'),
    ).toThrow(/unavailable/);
  });
  it('checks anchor bounds against province canvas', () => {
    for (const invalid of [
      { ...anchor, x: 1601 },
      { ...anchor, y: 1001 },
    ]) {
      expect(() => catalog([destinationSchema.parse({ ...place, anchors: [invalid] })])).toThrow(
        /outside canvas/,
      );
    }
  });
  it('keeps drafts out of both modes and demo entries out of public output', () => {
    const entries = [
      place,
      { ...area, status: 'draft' as const },
      destinationSchema.parse({ ...published, id: 'fixture', slug: 'fixture' }),
    ];
    expect(catalog(entries, 'public').map((d) => d.id)).toEqual(['fixture']);
    expect(
      catalog(entries)
        .map((d) => d.id)
        .sort(),
    ).toEqual(['fixture', place.id]);
    expect(catalog(demo, 'public')).toEqual([]);
  });
  it('uses localized static URLs for places and areas', () => {
    expect(demo.map((d) => destinationPath(province, d))).toEqual([
      '/sumatera-barat/tempat/jam-gadang/',
      '/sumatera-barat/kawasan/danau-maninjau/',
      '/sumatera-barat/tempat/pantai-air-manis/',
    ]);
  });
});

describe('review dates', () => {
  afterEach(() => void vi.useRealTimers());

  it('follows the date in West Sumatra', () => {
    expect(today(new Date('2026-12-26T16:59:59Z'))).toBe('2026-12-26');
    expect(today(new Date('2026-12-26T17:00:00Z'))).toBe('2026-12-27');
  });
  it('accepts a check made today before 07:00 WIB and refuses one from tomorrow', () => {
    vi.useFakeTimers({ now: new Date('2026-12-26T18:00:00Z') });
    const checked = (checkedOn: string) =>
      destinationSchema.safeParse({
        ...published,
        review: { checkedOn, reviewBy: '2027-06-27', reviewer: 'Fixture' },
      }).success;
    expect(checked('2026-12-27')).toBe(true);
    expect(checked('2026-12-28')).toBe(false);
  });
  it('withholds directions and advice the day after their review date', () => {
    const entry = destinationSchema.parse({
      ...published,
      entrance,
      practical: { hours: { value: 'Old hours', source, ...dates } },
    });
    const listed = (on: string) =>
      buildCatalog([province], categories, [entry], 'public', on)[0]!.destinations[0]!;
    const before = listed(dates.reviewBy);
    expect(before).toMatchObject({ entrance, practical: { hours: { value: 'Old hours' } } });
    const after = listed('2030-01-02');
    expect(after).toMatchObject({ name: place.name, practical: { hours: OVERDUE } });
    expect(after).toHaveProperty('entrance', undefined);
    expect(JSON.stringify(after)).not.toContain('Old hours');
  });
});
