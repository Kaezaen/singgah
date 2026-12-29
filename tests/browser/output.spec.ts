import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Destination } from '../../src/catalog/schema';

function files(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => join(file.parentPath, file.name));
}

test('unpublished records never reach public paths, HTML, indexes or client payloads', () => {
  const records = files('src/content/destinations')
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(file, 'utf8')) as Destination);
  for (const root of ['dist', 'dist-demo']) {
    const output = files(root);
    expect(output.length).toBeGreaterThan(0);
    const hidden = records.filter(
      (d) => d.status === 'draft' || (root === 'dist' && d.status === 'demo'),
    );
    const markers = hidden.flatMap((d) => [d.id, d.slug, d.name, d.summary, d.story]);
    for (const file of output) {
      const content = file + '\n' + readFileSync(file, 'utf8');
      for (const marker of markers) {
        expect(content.includes(marker), `Found ${marker} in ${file}`).toBe(false);
      }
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
  const records = files('src/content/destinations/demo').map(
    (file) => JSON.parse(readFileSync(file, 'utf8')) as Destination,
  );
  expect(records).toHaveLength(77);
  for (const { slug, kind, categoryId } of records) {
    const folder = kind === 'place' ? 'tempat' : 'kawasan';
    const html = readFileSync(join('dist-demo/sumatera-barat', folder, slug, 'index.html'), 'utf8');
    const painted = own.includes(slug);
    const pictures = [...html.matchAll(/\/([a-z-]+)-story-\d+/g)].map(([, name]) => name);
    expect(new Set(pictures), slug).toEqual(new Set([painted ? slug : 'scene-' + categoryId]));
    expect(html.includes('Ilustrasi umum'), slug).toBe(!painted);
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
