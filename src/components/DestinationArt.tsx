import { artwork, general } from 'virtual:destination-art';
import neutral from '../assets/neutral.svg?url';
import { GENERAL } from './general';

const sizes = {
  card: '(min-width: 60rem) calc((min(73rem, 100vw - 6rem) - 3rem) / 3), 16rem',
  story: '(min-width: 60rem) calc(min(73rem, 100vw - 6rem) * 0.42), calc(100vw - 2rem)',
} as const;

interface Props {
  entryId: string;
  categoryId: string;
  layout: keyof typeof sizes;
}

/**
 * Decorative painting for one entry. Without its own, an entry gets the general scene of its
 * category, which says so. It never borrows the painting of another place.
 */
export function DestinationArt({ entryId, categoryId, layout }: Props) {
  const own = artwork[entryId]?.story;
  const picture = own ?? general[categoryId]?.story;
  if (!picture) return <img className="art" src={neutral} width="420" height="200" alt="" />;
  return (
    <>
      <img
        className="art"
        src={picture.src}
        srcSet={picture.srcSet}
        sizes={sizes[layout]}
        width={picture.width}
        height={picture.height}
        alt=""
      />
      {!own && <span className="general">{GENERAL}</span>}
    </>
  );
}
