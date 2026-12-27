import type { Destination, Province } from '../catalog/schema';

export function provincePath(province: Province) {
  return `/${province.slug}/`;
}

export function destinationParams(province: Province, destination: Destination) {
  return {
    province: province.slug,
    kind: destination.kind === 'place' ? 'tempat' : 'kawasan',
    slug: destination.slug,
  };
}

export function destinationPath(province: Province, destination: Destination) {
  const { kind, slug } = destinationParams(province, destination);
  return `${provincePath(province)}${kind}/${slug}/`;
}
