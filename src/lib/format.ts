// Audit timestamps come back as raw Unix epoch seconds (a float) from the
// real backend's time.time(), or as an ISO string from mock fixtures —
// render both as a readable local date/time instead of the raw value.
export function formatTimestamp(ts: number | string): string {
  const date = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
  if (Number.isNaN(date.getTime())) return String(ts);
  // toLocaleString() inserts a comma between date and time (e.g.
  // "12/10/2026, 8:13:14 PM") — drop it for a cleaner "12/10/2026 8:13:14 PM".
  return date.toLocaleString().replace(",", "");
}
