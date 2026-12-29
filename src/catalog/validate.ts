import { today } from '../utils/today';
import type { Category, Destination, Fact, Province } from './schema';

/** A fact past its review date. Its old value never reaches a page. */
export const OVERDUE = 'overdue' as const;
type Practical = NonNullable<Destination['practical']>;
type Advice = { [K in keyof Practical]: Fact | typeof OVERDUE };
type Listed<T> = T extends unknown ? Omit<T, 'practical'> & { practical?: Advice } : never;

function unique<T>(items: T[], key: (item: T) => string, label: string) {
  const index = new Map<string, T>();
  for (const item of items) {
    const value = key(item);
    if (index.has(value)) throw new Error(`Duplicate ${label}: ${value}`);
    index.set(value, item);
  }
  return index;
}

/** Drops overdue directions and marks overdue advice, so neither can be shown as current. */
function current(entry: Destination, on: string): Listed<Destination> {
  const fresh = ({ reviewBy }: { reviewBy: string }) => reviewBy >= on;
  const fact = (value?: Fact) => value && (fresh(value) ? value : OVERDUE);
  const { notice, hours, fees, facilities, accessibility } = entry.practical ?? {};
  const practical: Advice = {
    notice: fact(notice),
    hours: fact(hours),
    fees: fact(fees),
    facilities: fact(facilities),
    accessibility: fact(accessibility),
  };
  if (entry.kind === 'area') return { ...entry, practical };
  const entrance = entry.entrance && fresh(entry.entrance) ? entry.entrance : undefined;
  return { ...entry, practical, entrance };
}

export function buildCatalog(
  provinces: Province[],
  categories: Category[],
  destinations: Destination[],
  mode: 'public' | 'demo',
  on = today(),
) {
  const provincesById = unique(provinces, (p) => p.id, 'province ID');
  unique(provinces, (p) => p.slug, 'province slug');
  const categoriesById = unique(categories, (c) => c.id, 'category ID');
  const byId = unique(destinations, (d) => d.id, 'destination ID');
  unique(destinations, (d) => d.provinceId + '/' + d.slug, 'destination slug');

  for (const entry of destinations) {
    const province = provincesById.get(entry.provinceId);
    if (!province) throw new Error(`${entry.id}: unknown province`);
    if (!categoriesById.has(entry.categoryId)) throw new Error(`${entry.id}: unknown category`);
    unique(entry.anchors, (a) => a.level, 'anchor level for ' + entry.id);
    for (const { x, y } of entry.anchors) {
      if (x > province.canvas.width || y > province.canvas.height)
        throw new Error(`${entry.id}: anchor outside canvas`);
    }
    if (entry.kind === 'place' && entry.areaId) {
      const area = byId.get(entry.areaId);
      if (area?.kind !== 'area' || area.provinceId !== entry.provinceId)
        throw new Error(`${entry.id}: invalid area reference`);
      if (entry.status !== 'draft' && area.status !== entry.status && area.status !== 'published')
        throw new Error(`${entry.id}: area unavailable in this edition`);
    }
  }

  const visible = destinations.filter(
    (d) => d.status === 'published' || (mode === 'demo' && d.status === 'demo'),
  );
  return provinces.map((province) => ({
    province,
    destinations: visible
      .filter((d) => d.provinceId === province.id)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .map((d) => ({ ...current(d, on), category: categoriesById.get(d.categoryId)!.name })),
  }));
}

export type ProvinceCatalog = ReturnType<typeof buildCatalog>[number];
