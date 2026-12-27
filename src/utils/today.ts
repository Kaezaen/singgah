/** Today's date in West Sumatra. WIB is UTC+7 all year, so a fixed offset is enough. */
export function today(now = new Date()) {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
