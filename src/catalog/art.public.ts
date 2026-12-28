import type { DestinationArtwork } from './art';

/** Approved artwork for published entries, keyed by entry ID. Empty until rights are recorded. */
export const artwork: Record<string, DestinationArtwork | undefined> = {};

/** Approved general scenes, keyed by category ID. They stand in for entries without artwork. */
export const general: Record<string, DestinationArtwork | undefined> = {};
