import type { ProvinceMap } from '../../catalog/map';
import type { Place } from './places';

interface Props {
  thumbs: ProvinceMap['thumbs'];
  place: Place;
  /** Width and height in CSS pixels. */
  size: number;
}

/** The small picture of the place itself, or else that of its category. */
export function Thumb({ thumbs, place, size }: Props) {
  const picture = thumbs[place.id] ?? thumbs[place.categoryId];
  if (!picture) return null;
  return (
    <img
      src={picture.src}
      srcSet={picture.srcSet}
      sizes={`${size}px`}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      draggable={false}
    />
  );
}
