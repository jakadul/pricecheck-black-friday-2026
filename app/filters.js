// Search, filtering and sorting: everything that turns the whole deal list into the rows
// the page is showing right now. Kept apart from the views so the rules are readable on
// their own and the views only draw what they are handed.

/** The filter state a fresh page starts with: the best deals first, not the biggest percentages. */
export function emptyFilters() {
  return { q: '', cat: 'all', store: 'all', minPct: 0, verdict: 'all', sort: 'score' };
}

/** Words a shopper can type: product, store, category and the verdict label all match. */
function matchesQuery(row, q) {
  if (!q) return true;
  const haystack = `${row.product} ${row.store} ${row.cat} ${row.verdict.label}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

const sorters = {
  score: (a, b) => b.score - a.score || b.pct - a.pct,
  discount: (a, b) => b.pct - a.pct,
  saving: (a, b) => b.saved - a.saved,
  price: (a, b) => a.sale - b.sale,
  priceDesc: (a, b) => b.sale - a.sale,
  product: (a, b) => a.product.localeCompare(b.product),
  checked: (a, b) => b.checked.localeCompare(a.checked),
};

export const sortLabels = {
  score: 'Best deal first (score)',
  discount: 'Biggest discount first',
  saving: 'Most dollars saved',
  price: 'Cheapest first',
  priceDesc: 'Dearest first',
  product: 'Product name A–Z',
  checked: 'Checked most recently',
};

/** Apply every filter and the chosen sort, and return the rows to draw. */
export function applyFilters(rows, filters) {
  const kept = rows.filter(
    (row) =>
      matchesQuery(row, filters.q) &&
      (filters.cat === 'all' || row.cat === filters.cat) &&
      (filters.store === 'all' || row.store === filters.store) &&
      (filters.verdict === 'all' || row.verdict.kind === filters.verdict) &&
      row.pct >= filters.minPct,
  );
  return kept.sort(sorters[filters.sort] ?? sorters.score);
}

/** The options each filter offers, counted from the rows so no option is ever empty. */
export function filterOptions(rows) {
  const count = (key) => {
    const tally = new Map();
    for (const row of rows) tally.set(row[key], (tally.get(row[key]) ?? 0) + 1);
    return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };
  return { cats: count('cat'), stores: count('store') };
}

/** How many rows each verdict covers, for the verdict chips above the list. */
export function verdictCounts(rows) {
  const tally = new Map();
  for (const row of rows) {
    if (!tally.has(row.verdict.kind)) tally.set(row.verdict.kind, { label: row.verdict.label, n: 0 });
    tally.get(row.verdict.kind).n += 1;
  }
  const order = ['low', 'strong', 'fair', 'thin', 'padded', 'beaten'];
  return order.filter((kind) => tally.has(kind)).map((kind) => ({ kind, ...tally.get(kind) }));
}
