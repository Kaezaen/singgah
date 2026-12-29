import { readdirSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DestinationArt } from '../../src/components/DestinationArt';
import { FILTERS } from '../../src/features/explorer/filters';
import { DestinationList } from '../../src/features/explorer/DestinationList';
import { categorySchema, destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { buildCatalog } from '../../src/catalog/validate';
import * as published from '../../src/catalog/art.public';
import { maps as demoMaps } from '../../src/catalog/map.demo';
import { maps as publishedMaps } from '../../src/catalog/map.public';
import provinceData from '../../src/content/provinces/sumatera-barat.json';
import * as demo from '../../src/catalog/art.demo';
import heritage from '../../src/content/categories/heritage.json';
import clock from '../../src/content/destinations/demo/jam-gadang.json';

const place = destinationSchema.parse(clock);
const sibling = { ...place, id: 'sumbar-other-heritage', slug: 'other-heritage', name: 'Lainnya' };

function cards() {
  const [catalog] = buildCatalog(
    [provinceSchema.parse(provinceData)],
    [categorySchema.parse(heritage)],
    [place, sibling],
    'demo',
  );
  const html = renderToStaticMarkup(<DestinationList {...catalog!} />);
  return html.split('<li>').slice(1);
}

describe('destination artwork', () => {
  it('keeps the Jam Gadang painting away from another entry in the same category', () => {
    expect(sibling.categoryId).toBe(place.categoryId);
    const all = cards();
    const own = all.find((card) => card.includes('/jam-gadang/'))!;
    const other = all.find((card) => card.includes('/other-heritage/'))!;
    expect(own).toMatch(/jam-gadang-story-480[^"]*\.webp\S* 480w/);
    expect(own).toMatch(/jam-gadang-story-960[^"]*\.webp\S* 960w/);
    expect(own).not.toContain('Ilustrasi umum');
    expect(other).not.toContain('jam-gadang');
    expect(other).toMatch(/scene-heritage-story-960[^"]*\.webp\S* 960w/);
    expect(other).toContain('Ilustrasi umum');
  });

  it('reserves space and asks for a size that suits each layout', () => {
    const art = (layout: 'card' | 'story') =>
      renderToStaticMarkup(
        <DestinationArt entryId={place.id} categoryId={place.categoryId} layout={layout} />,
      );
    const [card, story] = [art('card'), art('story')];
    const sizes = (html: string) => /sizes="([^"]+)"/.exec(html)?.[1];
    expect(sizes(card)).not.toBe(sizes(story));
    for (const html of [card, story]) {
      expect(html).toContain('alt=""');
      expect(html).toContain('width="960" height="709"');
    }
  });

  it('has a general scene and a small picture for every category and filter', () => {
    const categories = readdirSync('src/content/categories').map((file) => file.slice(0, -5));
    expect(Object.keys(demo.general).sort()).toEqual(categories.sort());
    const { thumbs, filters } = demoMaps.sumbar!;
    // Places with a painting of their own have a small picture of their own too.
    expect(Object.keys(thumbs).sort()).toEqual(
      [...categories, ...Object.keys(demo.artwork)].sort(),
    );
    expect(Object.keys(filters)).toEqual(FILTERS.map(({ id }) => id));
  });

  it('shows a plain landscape without a caption when a category has no scene either', () => {
    const html = renderToStaticMarkup(
      <DestinationArt entryId="none" categoryId="none" layout="card" />,
    );
    expect(html).toMatch(/<img[^>]*src="[^"]*(neutral|image\/svg)/);
    expect(html).not.toContain('Ilustrasi umum');
  });

  it('ships no unapproved artwork in the public registry', () => {
    expect(Object.keys(published.artwork)).toEqual([]);
    expect(Object.keys(published.general)).toEqual([]);
    expect(Object.keys(publishedMaps)).toEqual([]);
  });
});
