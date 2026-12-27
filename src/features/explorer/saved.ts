const KEY = 'singgah:simpanan:v1';

/** Reads saved entry IDs from this device. Malformed or blocked storage counts as empty. */
export function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses, so the page can say the list is temporary. */
export function writeSaved(ids: string[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}
