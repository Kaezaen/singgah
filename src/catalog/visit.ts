import type { Fact } from './schema';
import { OVERDUE, type ProvinceCatalog } from './validate';

type Entry = ProvinceCatalog['destinations'][number];

/** Who said it, and when it was last checked. */
export interface Checked {
  publisher: string;
  url: string;
  on: string;
}
export interface Detail {
  value: string;
  checked?: Checked;
}
/** What a visitor reads before leaving. The card and the story page show the same lines. */
export interface Visit {
  /** A rule or a warning, never an advertisement. */
  notice?: Detail;
  facts: (Detail & { label: string })[];
  /** Directions to the reviewed entrance. Missing for areas and for unreviewed places. */
  route?: string;
}

const day = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function checked({ source, checkedOn }: Pick<Fact, 'source' | 'checkedOn'>): Checked {
  return { publisher: source.publisher, url: source.url, on: day.format(new Date(checkedOn)) };
}

/** Google Maps with the way from wherever the visitor stands. It needs no key and no script. */
function directions({ latitude, longitude }: { latitude: number; longitude: number }) {
  const query = new URLSearchParams({ api: '1', destination: `${latitude},${longitude}` });
  return `https://www.google.com/maps/dir/?${query}`;
}

function detail(fact: Fact | typeof OVERDUE | undefined, overdue: string): Detail | undefined {
  if (!fact) return undefined;
  return fact === OVERDUE ? { value: overdue } : { value: fact.value, checked: checked(fact) };
}

/** Whether there is anything to tell. An overdue fact counts, because it still says whom to ask. */
export function known(entry: Entry) {
  const { notice, hours, fees } = entry.practical ?? {};
  return Boolean(notice ?? hours ?? fees ?? (entry.kind === 'place' && entry.entrance));
}

/** The places inside an area that this edition lists. */
export const membersOf = (area: Entry, all: readonly Entry[]) =>
  all.filter((entry) => entry.kind === 'place' && entry.areaId === area.id);

export function visit(entry: Entry, members: readonly unknown[]): Visit {
  const { notice, hours, fees } = entry.practical ?? {};
  const entrance = entry.kind === 'place' ? entry.entrance : undefined;
  const unknown = { value: 'Belum diverifikasi' };
  const ask = 'Tanyakan ke pengelola';
  const elsewhere = members.length ? 'Pilih tempat di kawasan ini' : 'Belum tersedia';
  return {
    notice: detail(notice, 'Tanyakan kondisi terbaru sebelum berangkat.'),
    facts: [
      { label: 'Jam buka', ...(detail(hours, ask) ?? unknown) },
      { label: 'Tiket masuk', ...(detail(fees, ask) ?? unknown) },
      entrance
        ? { label: 'Titik masuk', value: entrance.name, checked: checked(entrance) }
        : {
            label: 'Petunjuk arah',
            value: entry.kind === 'place' ? 'Menunggu titik masuk dicek' : elsewhere,
          },
    ],
    route: entrance && directions(entrance),
  };
}
