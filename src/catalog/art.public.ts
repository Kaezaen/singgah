import type { DestinationArtwork } from './art';

/** Approved artwork for published entries, keyed by entry ID. Empty until rights are recorded. */
export const artwork: Record<string, DestinationArtwork | undefined> = {};
