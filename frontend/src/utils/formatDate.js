export function formatDateTime(isoString) {
  // Backend sends naive UTC timestamps (no trailing "Z"), which makes
  // JavaScript's Date incorrectly treat them as local time. Appending "Z"
  // tells it explicitly: this is UTC, convert to the browser's local time.
  const utcString = isoString.endsWith("Z") ? isoString : isoString + "Z";
  return new Date(utcString).toLocaleString();
}
