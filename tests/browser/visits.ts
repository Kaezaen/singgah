import { readdirSync, readFileSync } from 'node:fs';
import { categorySchema, destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { buildCatalog } from '../../src/catalog/validate';
import { membersOf, visit } from '../../src/catalog/visit';

const read = (folder: string): unknown[] =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(folder + file, 'utf8')) as unknown);

const [catalog] = buildCatalog(
  read('src/content/provinces/').map((record) => provinceSchema.parse(record)),
  read('src/content/categories/').map((record) => categorySchema.parse(record)),
  read('src/content/destinations/demo/').map((record) => destinationSchema.parse(record)),
  'demo',
);
const { destinations } = catalog!;

/**
 * What the pages should say today, by slug. Facts expire, so a test that repeats their words would
 * fail on the day after a review date. visit.test.ts holds the words, on fixed dates.
 */
export const visits = new Map(
  destinations.map((entry) => [entry.slug, visit(entry, membersOf(entry, destinations))]),
);
