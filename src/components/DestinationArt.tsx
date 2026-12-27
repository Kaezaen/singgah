import { artwork } from 'virtual:destination-art';
import neutral from '../assets/neutral.svg?url';

const sizes = {
  card: '(min-width: 60rem) calc((min(73rem, 100vw - 6rem) - 3rem) / 3), 16rem',
  story: '(min-width: 60rem) calc(min(73rem, 100vw - 6rem) * 0.42), calc(100vw - 2rem)',
} as const;

interface Props {
  entryId: string;
  layout: keyof typeof sizes;
}

/** Decorative painting for one entry. Unknown entries get a landscape without a landmark. */
export function DestinationArt({ entryId, layout }: Props) {
  const picture = artwork[entryId]?.story;
  if (!picture) return <img className="art" src={neutral} width="420" height="200" alt="" />;
  return (
    <img
      className="art"
      src={picture.src}
      srcSet={picture.srcSet}
      sizes={sizes[layout]}
      width={picture.width}
      height={picture.height}
      alt=""
    />
  );
}
