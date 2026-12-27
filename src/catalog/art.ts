/** One picture in several delivery widths. `width` and `height` describe the largest file. */
export interface Picture {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

export interface DestinationArtwork {
  /** Rounded scene on transparent ground. One element breaks out of the top edge. */
  card: Picture;
  /** The same scene filling a plain rectangle of about 1.35:1. */
  story: Picture;
}
