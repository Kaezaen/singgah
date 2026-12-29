import { z } from 'astro/zod';
import { today } from '../utils/today';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase URL segments');
const link = z.url({ protocol: /^https?$/ });
const identity = { id: key, slug: key, name: text };

export const provinceSchema = z.strictObject({
  ...identity,
  canvas: z.strictObject({ width: z.int().positive(), height: z.int().positive() }),
});

export const categorySchema = z.strictObject({ id: key, name: text });

const source = z.strictObject({ publisher: text, url: link, supports: text });
const credit = z.strictObject({
  asset: text,
  creator: text,
  attribution: text,
  rights: text,
  evidence: text,
});

const dates = { checkedOn: z.iso.date(), reviewBy: z.iso.date() };
// An overdue record stays valid. `buildCatalog` decides what an edition may still show.
function validWindow({ checkedOn, reviewBy }: { checkedOn: string; reviewBy: string }) {
  return checkedOn < reviewBy && checkedOn <= today();
}
const dateError = 'Expected a completed check and a later review deadline';
const review = z.strictObject({ ...dates, reviewer: text }).refine(validWindow, dateError);
const fact = z.strictObject({ value: text, source, ...dates }).refine(validWindow, dateError);

const entrance = z
  .strictObject({
    /** What stands there, such as a gate or a street. Visitors read it above the directions. */
    name: text,
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    verified: z.literal(true),
    source,
    ...dates,
  })
  .refine(validWindow, dateError);

// An illustration anchor has no geographic interpretation.
const anchor = z.strictObject({
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
  level: z.enum(['province', 'region']),
  variant: key,
});

const fields = {
  ...identity,
  provinceId: key,
  region: text,
  categoryId: key,
  order: z.int().nonnegative(),
  summary: text,
  story: text,
  status: z.enum(['demo', 'draft', 'published']),
  review: review.optional(),
  sources: z.array(source),
  media: z.array(credit),
  anchors: z.array(anchor).default([]),
  practical: z
    .strictObject({
      /** A rule or a warning to read before leaving. */
      notice: fact.optional(),
      hours: fact.optional(),
      fees: fact.optional(),
      facilities: fact.optional(),
      accessibility: fact.optional(),
    })
    .optional(),
};

export const destinationSchema = z
  .discriminatedUnion('kind', [
    z.strictObject({
      ...fields,
      kind: z.literal('place'),
      areaId: key.optional(),
      entrance: entrance.optional(),
    }),
    z.strictObject({ ...fields, kind: z.literal('area') }),
  ])
  .refine(
    (entry) =>
      entry.status !== 'published' || (entry.review !== undefined && entry.sources.length > 0),
    'Publication requires a review and at least one source',
  );

export type Province = z.infer<typeof provinceSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Destination = z.infer<typeof destinationSchema>;
export type Fact = z.infer<typeof fact>;
