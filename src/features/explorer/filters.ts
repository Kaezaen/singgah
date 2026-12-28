import type { Place } from './places';

export interface Filter {
  /** Kept in the address, so it must stay the same once shared. */
  id: string;
  name: string;
  /** Category IDs. Every category belongs to exactly one filter. */
  categories: readonly string[];
}

export const FILTERS: readonly Filter[] = [
  { id: 'pantai', name: 'Pantai dan pulau', categories: ['coast', 'island'] },
  { id: 'air', name: 'Danau dan air terjun', categories: ['lake', 'waterfall', 'spring'] },
  {
    id: 'alam',
    name: 'Alam',
    categories: ['landscape', 'cave', 'forest', 'farm', 'wildlife'],
  },
  {
    id: 'budaya',
    name: 'Budaya dan sejarah',
    categories: ['heritage', 'building', 'village', 'museum', 'worship'],
  },
];

/** The filter with this ID, or none for anything unknown. */
export const filterById = (id: string | null) => FILTERS.find((filter) => filter.id === id);

/** Without a filter every place passes. */
export const passes = ({ categoryId }: Pick<Place, 'categoryId'>, filter?: Filter) =>
  !filter || filter.categories.includes(categoryId);

const FILTER = 'kategori';
const PLACE = 'pilih';

/** What the address says. Unknown filters count as none. An unknown place is left to the caller. */
export function readAddress(search: string) {
  const query = new URLSearchParams(search);
  return { id: query.get(PLACE), filter: filterById(query.get(FILTER)) };
}

/** The part of the address after the path. Empty when nothing is picked or filtered. */
export function writeAddress(id: string | null, filter?: Filter) {
  const query = new URLSearchParams();
  if (filter) query.set(FILTER, filter.id);
  if (id) query.set(PLACE, id);
  return query.size ? `?${query}` : '';
}
