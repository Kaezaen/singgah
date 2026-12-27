declare module 'virtual:destination-art' {
  export const artwork: Record<string, import('./catalog/art').DestinationArtwork | undefined>;
}
