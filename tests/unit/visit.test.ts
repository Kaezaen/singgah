import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categorySchema, destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { buildCatalog } from '../../src/catalog/validate';
import { known, visit } from '../../src/catalog/visit';

const read = (path: string) => JSON.parse(readFileSync('src/content/' + path, 'utf8')) as unknown;
/** One demo record as an edition of a given day holds it. */
function entry(date: string, slug: string) {
  const record = destinationSchema.parse(read(`destinations/demo/${slug}.json`));
  const [catalog] = buildCatalog(
    [provinceSchema.parse(read('provinces/sumatera-barat.json'))],
    [categorySchema.parse(read(`categories/${record.categoryId}.json`))],
    [record],
    'demo',
    date,
  );
  return catalog!.destinations[0]!;
}
/** What a visitor reads about it. */
const on = (date: string, slug: string, members: readonly unknown[] = []) =>
  visit(entry(date, slug), members);

describe('what a visitor reads before leaving', () => {
  it('names the source and the date of every checked line', () => {
    expect(on('2026-12-29', 'istano-basa-pagaruyung')).toEqual({
      facts: [
        {
          label: 'Jam buka',
          value: 'Setiap hari 07.30–18.00',
          checked: {
            publisher: 'Sisparnas',
            url: 'https://sisparnas.kemenpar.go.id/p/52940',
            on: '29 Des 2026',
          },
        },
        {
          label: 'Tiket masuk',
          value: 'Dewasa Rp21.000\nAnak Rp11.000\nMancanegara Rp31.000',
          checked: {
            publisher: 'KenNews',
            url: expect.stringMatching(/^https:\/\/kennews\.id\/2026\/06\/23\//) as string,
            on: '29 Des 2026',
          },
        },
        {
          label: 'Titik masuk',
          value: 'Pintu parkir besar',
          checked: {
            publisher: 'OpenStreetMap',
            url: 'https://www.openstreetmap.org/?mlat=-0.47277&mlon=100.62135#map=19/-0.47277/100.62135',
            on: '29 Des 2026',
          },
        },
      ],
      route: 'https://www.google.com/maps/dir/?api=1&destination=-0.47277%2C100.62135',
    });
  });

  it('puts a rule first, says what nobody checked and sends nobody into an area', () => {
    const { notice, facts, route } = on('2026-12-29', 'kelok-sembilan');
    expect(notice!.value).toBe('Jangan berhenti atau parkir di jembatan layangnya.');
    expect(notice!.checked).toMatchObject({ publisher: 'ANTARA', on: '29 Des 2026' });
    expect(facts).toEqual([
      { label: 'Jam buka', value: 'Belum diverifikasi' },
      { label: 'Tiket masuk', value: 'Belum diverifikasi' },
      { label: 'Petunjuk arah', value: 'Belum tersedia' },
    ]);
    expect(route).toBeUndefined();
    // An area sends visitors to its places, as soon as it lists one.
    expect(on('2026-12-29', 'danau-maninjau', [{}]).facts[2]!.value).toBe(
      'Pilih tempat di kawasan ini',
    );
  });

  it('keeps a line on its review date and lets go of it the day after', () => {
    expect(on('2027-01-31', 'danau-maninjau').notice!.value).toMatch(
      /^Jalan Lubuk Basung–Maninjau longsor/,
    );
    expect(on('2027-02-01', 'danau-maninjau').notice).toEqual({
      value: 'Tanyakan kondisi terbaru sebelum berangkat.',
    });
    expect(on('2027-06-30', 'istano-basa-pagaruyung').facts[0]!.checked).toBeDefined();
    const { facts, route } = on('2027-07-01', 'istano-basa-pagaruyung');
    expect(facts.slice(0, 2)).toEqual([
      { label: 'Jam buka', value: 'Tanyakan ke pengelola' },
      { label: 'Tiket masuk', value: 'Tanyakan ke pengelola' },
    ]);
    // The entrance has a later review date of its own.
    expect(route).toBeDefined();
    expect(on('2028-01-01', 'istano-basa-pagaruyung')).toMatchObject({
      facts: [{}, {}, { label: 'Petunjuk arah', value: 'Menunggu titik masuk dicek' }],
      route: undefined,
    });
  });

  it('has something to tell once anything was checked, also when it is overdue', () => {
    expect(known(entry('2026-12-29', 'pantai-gandoriah'))).toBe(false);
    for (const slug of ['kelok-sembilan', 'lembah-harau', 'pantai-air-manis'])
      expect(known(entry('2026-12-29', slug)), slug).toBe(true);
    expect(known(entry('2028-01-01', 'istano-basa-pagaruyung'))).toBe(true);
    // An overdue entrance is dropped, and nothing else is known about the beach.
    expect(known(entry('2028-01-01', 'pantai-air-manis'))).toBe(false);
  });
});
