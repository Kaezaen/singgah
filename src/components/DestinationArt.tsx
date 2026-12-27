import { artwork } from 'virtual:destination-art';
import neutral from '../assets/neutral.svg?url';

const layouts = {
  // Desktop cards are wide, compact cards show a narrow slice of the tall painting.
  card: {
    large: 'wide',
    small: 'tall',
    largeSizes: 'calc((min(73rem, 100vw - 6rem) - 3rem) / 3)',
    smallSizes: '16rem',
  },
  // Stories swap: a tall picture beside the text, a wide one above it on small screens.
  story: {
    large: 'tall',
    small: 'wide',
    largeSizes: 'calc(min(73rem, 100vw - 6rem) * 0.42)',
    smallSizes: 'calc(100vw - 2rem)',
  },
} as const;

interface Props {
  entryId: string;
  layout: keyof typeof layouts;
}

/** Decorative painting for one entry. Unknown entries get a landscape without a landmark. */
export function DestinationArt({ entryId, layout }: Props) {
  const art = artwork[entryId];
  if (!art) return <img className="art" src={neutral} width="420" height="200" alt="" />;

  const { large, small, largeSizes, smallSizes } = layouts[layout];
  return (
    <picture>
      <source
        media="(min-width: 60rem)"
        srcSet={art[large].srcSet}
        sizes={largeSizes}
        width={art[large].width}
        height={art[large].height}
      />
      <img
        className="art"
        src={art[small].src}
        srcSet={art[small].srcSet}
        sizes={smallSizes}
        width={art[small].width}
        height={art[small].height}
        alt=""
      />
    </picture>
  );
}
