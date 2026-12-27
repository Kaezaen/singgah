import type { Category, Destination, Province } from './schema';

function unique<T>(items: T[], key: (item: T) => string, label: string) {
  const index = new Map<string, T>();
  for (const item of items) {
    const value = key(item);
    if (index.has(value)) throw new Error(`Duplicate ${label}: ${value}`);
    index.set(value, item);
  }
  return index;
}

export function buildCatalog(
  provinces: Province[],
  categories: Category[],
  destinations: Destination[],
  mode: 'public' | 'demo',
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
      .map((d) => ({ ...d, category: categoriesById.get(d.categoryId)!.name })),
  }));
}

export type ProvinceCatalog = ReturnType<typeof buildCatalog>[number];
