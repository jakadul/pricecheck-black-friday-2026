// Small helpers shared by the views: money, times and escaping. One job each, so the view
// files stay about layout.

/** $1,399.99 — always two decimals, thousands separated. */
export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** $1,400 — no cents, for the big headline numbers where cents only add noise. */
export function round(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

/** "28 Nov 2026, 13:38 UTC" from an ISO instant. */
export function when(iso) {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
}

/** "13:38 UTC" — the time alone, for a card where the date is already in the header. */
export function clock(iso) {
  const d = new Date(iso);
  const two = (n) => String(n).padStart(2, '0');
  return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
}

/** Text into HTML. Every value a view interpolates goes through this. */
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
