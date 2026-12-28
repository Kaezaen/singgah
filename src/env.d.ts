declare module 'virtual:destination-art' {
  export const artwork: Record<string, import('./catalog/art').DestinationArtwork | undefined>;
  export const general: typeof artwork;
}
declare module 'virtual:province-map' {
  export const maps: Record<string, import('./catalog/map').ProvinceMap | undefined>;
}
