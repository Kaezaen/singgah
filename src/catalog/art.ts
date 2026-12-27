/** One composition in two delivery widths. `width` and `height` describe the larger file. */
export interface Crop {
  srcSet: string;
  src: string;
  width: number;
  height: number;
}

/** `wide` is about 2.2:1 and `tall` about 1.32:1. Both keep the landmark near the centre. */
export interface DestinationArtwork {
  wide: Crop;
  tall: Crop;
}
