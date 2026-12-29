/** One picture in several delivery widths. `width` and `height` describe the largest file. */
export interface Picture {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  /** Where a low crop looks, in per cent from the top, so a clock or a roof stays in it. */
  aim?: number;
}

export interface DestinationArtwork {
  /** Fills the top of the place card, cropped to its height. */
  card: Picture;
  /** The whole scene, about 1.35:1. */
  story: Picture;
}
