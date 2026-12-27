import type { ProvinceMap } from './map';

/** Approved maps for published entries, keyed by province ID. Empty until rights are recorded. */
export const maps: Record<string, ProvinceMap | undefined> = {};
