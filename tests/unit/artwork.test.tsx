import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DestinationArt } from '../../src/components/DestinationArt';
import { DestinationList } from '../../src/features/explorer/DestinationList';
import { categorySchema, destinationSchema, provinceSchema } from '../../src/catalog/schema';
import { buildCatalog } from '../../src/catalog/validate';
import { artwork as published } from '../../src/catalog/art.public';
import provinceData from '../../src/content/provinces/sumatera-barat.json';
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
    expect(own).toMatch(/jam-gadang-wide-1280[^"]*\.webp/);
    expect(own).toMatch(/jam-gadang-tall-480[^"]*\.webp/);
    expect(other).not.toMatch(/\.webp/);
    expect(other).toMatch(/<img[^>]*src="[^"]*(neutral|image\/svg)/);
  });

  it('swaps the composition between cards and stories', () => {
    const card = renderToStaticMarkup(<DestinationArt entryId={place.id} layout="card" />);
    const story = renderToStaticMarkup(<DestinationArt entryId={place.id} layout="story" />);
    expect(card).toMatch(/<source[^>]*jam-gadang-wide[^>]*>.*<img[^>]*jam-gadang-tall/);
    expect(story).toMatch(/<source[^>]*jam-gadang-tall[^>]*>.*<img[^>]*jam-gadang-wide/);
    for (const html of [card, story]) {
      expect(html).toContain('alt=""');
      expect(html.match(/width="\d+" height="\d+"/g)).toHaveLength(2);
    }
  });

  it('ships no unapproved artwork in the public registry', () => {
    expect(Object.keys(published)).toEqual([]);
  });
});
