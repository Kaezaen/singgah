import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Destination } from '../../src/catalog/schema';
import { visits } from './visits';

function files(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => join(file.parentPath, file.name));
}

const read = (file: string) => JSON.parse(readFileSync(file, 'utf8')) as Destination;
const demoRecords = files('src/content/destinations/demo').map(read);
const storyPage = ({ kind, slug }: Destination) =>
  readFileSync(
    join('dist-demo/sumatera-barat', kind === 'place' ? 'tempat' : 'kawasan', slug, 'index.html'),
    'utf8',
  );

/** Everything that gives a record away, its facts and its entrance included. */
function marks(record: Destination) {
  const { id, slug, name, summary, story, practical = {} } = record;
  const entrance = record.kind === 'place' ? record.entrance : undefined;
  return [
    ...[id, slug, name, summary, story],
    ...Object.values(practical).flatMap(({ value, source }) => [...value.split('\n'), source.url]),
    ...(entrance ? [entrance.name, `${entrance.latitude}`, `${entrance.longitude}`] : []),
  ];
}

test('unpublished records never reach public paths, HTML, indexes or client payloads', () => {
  const records = files('src/content/destinations')
    .filter((file) => file.endsWith('.json'))
    .map(read);
  for (const root of ['dist', 'dist-demo']) {
    const output = files(root);
    expect(output.length).toBeGreaterThan(0);
    const hidden = (d: Destination) =>
      d.status === 'draft' || (root === 'dist' && d.status === 'demo');
    // Two records may share words, such as “Setiap hari”. A visible one may show them.
    const allowed = records.filter((d) => !hidden(d)).flatMap(marks);
    const markers = records
      .filter(hidden)
      .flatMap(marks)
      .filter((mark) => !allowed.some((line) => line.includes(mark)));
    for (const file of output) {
      const content = file + '\n' + readFileSync(file, 'utf8');
      for (const marker of markers) {
        expect(content.includes(marker), `Found ${marker} in ${file}`).toBe(false);
      }
      // Without a published place there is nowhere to send a visitor.
      if (root === 'dist') expect(content.includes('google.com/maps'), file).toBe(false);
    }
  }
});

test('every story shows its own painting or the captioned scene of its category', () => {
  const own = [
    'danau-maninjau',
    'istano-basa-pagaruyung',
    'jam-gadang',
    'mentawai',
    'pantai-air-manis',
    'candi-padang-roco',
    'jembatan-siti-nurbaya',
    'kelok-sembilan',
    'masjid-raya-sumatera-barat',
  ];
  expect(demoRecords).toHaveLength(77);
  for (const record of demoRecords) {
    const { slug, categoryId } = record;
    const html = storyPage(record);
    const painted = own.includes(slug);
    const pictures = [...html.matchAll(/\/([a-z-]+)-story-\d+/g)].map(([, name]) => name);
    expect(new Set(pictures), slug).toEqual(new Set([painted ? slug : 'scene-' + categoryId]));
    expect(html.includes('Ilustrasi umum'), slug).toBe(!painted);
  }
});

test('a story page repeats the lines of the card, once something was checked', () => {
  const escaped = (text: string) => text.replaceAll('&', '&amp;');
  for (const record of demoRecords) {
    // React parts neighbouring pieces of text with empty comments.
    const html = storyPage(record).replaceAll('<!-- -->', '');
    const { notice, facts, route } = visits.get(record.slug)!;
    const lines = [...(notice ? [notice] : []), ...facts];
    // An overdue line was checked once, and it still says whom to ask.
    const ready = lines.some(({ value, checked }) => checked || value.startsWith('Tanyakan'));
    expect(html.includes('Sebelum berangkat'), record.slug).toBe(ready);
    expect(html.includes('google.com/maps'), record.slug).toBe(Boolean(route));
    if (!ready) continue;
    // Label and value together, because two lines may say the same.
    for (const { label, value } of facts)
      expect(html.includes(`<dt>${label}</dt><dd>${value}`), `${record.slug}: ${label}`).toBe(true);
    if (notice) expect(html.includes(`<p>${notice.value}</p>`), record.slug).toBe(true);
    for (const { checked } of lines) {
      if (!checked) continue;
      const source = `href="${escaped(checked.url)}">${checked.publisher} · dicek ${checked.on}</a>`;
      expect(html.includes(source), `${record.slug}: ${source}`).toBe(true);
    }
    if (route) expect(html.includes(`href="${escaped(route)}"`), record.slug).toBe(true);
  }
});

test('demo paintings are emitted by the demo edition only', () => {
  const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
  const paintings = files('src/assets/demo');
  const demo = new Set(files('dist-demo').map(digest));
  const site = files('dist');
  const shipped = new Set(site.map(digest));
  const text = site.map((file) => file + '\n' + readFileSync(file, 'latin1')).join('\n');
  expect(paintings).toHaveLength(224);
  for (const painting of paintings) {
    // Finding each file in the demo build proves the comparison works.
    expect(demo.has(digest(painting)), `${painting} missing from demo`).toBe(true);
    expect(shipped.has(digest(painting)), `${painting} emitted publicly`).toBe(false);
    expect(text.includes(basename(painting, '.webp')), `${painting} referenced`).toBe(false);
    // 96 bytes encode to a stable base64 prefix, so an inlined copy would match.
    const prefix = readFileSync(painting).subarray(0, 96).toString('base64');
    expect(text.includes(prefix), `${painting} inlined`).toBe(false);
  }
});
