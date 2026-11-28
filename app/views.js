// The page itself: the header with its headline numbers, the filter bar, the top-deals
// table, the cross-store panel and the grid of cards. Each function draws one region and
// is handed everything it needs.

import { card, methodNote, topRow } from './card.js';
import { sortLabels, verdictCounts } from './filters.js';
import { esc, money, round, when } from './format.js';

/** The masthead: what this site is, when it was checked, and the numbers that prove it. */
export function header(all, stats, stamp) {
  return `
  <header class="masthead">
    <div class="brand">
      <span class="mark">PC</span>
      <div>
        <h1>Price Check</h1>
        <p class="tag">Black Friday 2026 deals, read off the page and checked against other stores.</p>
      </div>
    </div>
    <p class="stamp">
      All ${stats.deals} prices read ${esc(stamp)} from ${stats.stores} stores
      &middot; ${stats.categories} categories &middot; every card names its source and the minute it was read
    </p>
    <div class="kpis">
      <div class="kpi"><strong>${stats.deals}</strong><span>deals checked</span></div>
      <div class="kpi"><strong>${stats.realLows}</strong><span>real lows</span></div>
      <div class="kpi"><strong>${stats.medianPct}%</strong><span>median discount</span></div>
      <div class="kpi kpi-warn"><strong>${stats.flagged}</strong><span>flagged: padded or beaten</span></div>
      <div class="kpi"><strong>${round(stats.totalSaving)}</strong><span>off list, all ${stats.deals}</span></div>
    </div>
    <nav class="jump">
      <a href="#top">Top deals</a>
      <a href="#compare">Same product, other stores</a>
      <a href="#all">All deals</a>
      <a href="#method">How we checked</a>
    </nav>
  </header>`;
}

/** The filter bar. Every control here changes the list below it. */
export function controls(options, filters, shown, total) {
  const opt = (value, label, selected, n) =>
    `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}${n === undefined ? '' : ` (${n})`}</option>`;

  const cats = [opt('all', 'All categories', filters.cat)]
    .concat(options.cats.map(([c, n]) => opt(c, c, filters.cat, n)))
    .join('');
  const stores = [opt('all', 'All stores', filters.store)]
    .concat(options.stores.map(([s, n]) => opt(s, s, filters.store, n)))
    .join('');
  const sorts = Object.entries(sortLabels)
    .map(([value, label]) => opt(value, label, filters.sort))
    .join('');
  const steps = [0, 20, 30, 40, 50, 60]
    .map((p) => opt(String(p), p === 0 ? 'Any discount' : `${p}% off or more`, String(filters.minPct)))
    .join('');

  return `
  <section class="controls" id="all">
    <div class="field field-search">
      <label for="q">Search deals</label>
      <input id="q" type="search" placeholder="AirPods, Dyson, Target&hellip;" value="${esc(filters.q)}" autocomplete="off">
    </div>
    <div class="field"><label for="cat">Category</label><select id="cat">${cats}</select></div>
    <div class="field"><label for="store">Store</label><select id="store">${stores}</select></div>
    <div class="field"><label for="minPct">Minimum discount</label><select id="minPct">${steps}</select></div>
    <div class="field"><label for="sort">Sort by</label><select id="sort">${sorts}</select></div>
    <p class="count" id="count">Showing <strong>${shown}</strong> of ${total} deals</p>
  </section>`;
}

/** The verdict chips: one per signal, each filtering the list to it. */
export function verdictChips(rows, active) {
  const chips = verdictCounts(rows)
    .map(
      (v) =>
        `<button class="chip chip-${v.kind}${active === v.kind ? ' on' : ''}" data-verdict="${esc(v.kind)}">${esc(v.label)} <span>${v.n}</span></button>`,
    )
    .join('');
  return `
  <div class="chips">
    <button class="chip chip-all${active === 'all' ? ' on' : ''}" data-verdict="all">Every verdict</button>
    ${chips}
  </div>`;
}

/** The ten best deals by score, as a table a shopper can scan in one pass. */
export function topDeals(rows) {
  const best = [...rows].sort((a, b) => b.score - a.score || b.pct - a.pct).slice(0, 10);
  return `
  <section class="top" id="top">
    <h2>The ten best deals on the board</h2>
    <p class="lead">
      Ranked by deal score, not by headline percentage: the discount, whether the price beat the
      other stores we read, and whether the store padded its own list price. Every row links
      straight to the product.
    </p>
    <div class="table-wrap">
      <table class="top-table">
        <thead>
          <tr>
            <th>#</th><th>Product</th><th>Store</th><th>Sale</th><th>Usual</th>
            <th>Off</th><th>Saved</th><th>Score</th><th>Verdict</th><th>Checked</th><th>Link</th>
          </tr>
        </thead>
        <tbody>${best.map((row, i) => topRow(row, i + 1)).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

/** The cross-store panel: the same product at two or three shops, cheapest named. */
export function comparePanel(groups) {
  const blocks = [...groups.values()]
    .filter((rows) => rows.length >= 2)
    .sort((a, b) => b.length - a.length || a[0].product.localeCompare(b[0].product))
    .slice(0, 8)
    .map((rows) => {
      const cheapest = rows[0];
      const spread = Math.round((rows[rows.length - 1].sale - cheapest.sale) * 100) / 100;
      const cells = rows
        .map(
          (r) =>
            `<li${r === cheapest ? ' class="win"' : ''}><span class="c-store">${esc(r.store)}</span><span class="c-price">${money(r.sale)}</span><span class="c-was">was ${money(r.was)}</span></li>`,
        )
        .join('');
      return `
      <div class="cmp">
        <h3>${esc(cheapest.product)}</h3>
        <ul class="cmp-row">${cells}</ul>
        <p class="cmp-note">${
          spread < 0.01
            ? `Identical at all ${rows.length} stores — the price is the product's, not a single store's offer.`
            : `${esc(cheapest.store)} wins by ${money(spread)}.`
        }</p>
      </div>`;
    })
    .join('');

  return `
  <section class="compare-panel" id="compare">
    <h2>Same product, other stores</h2>
    <p class="lead">
      ${groups.size} products on this board were read at more than one store, so the cheapest is a
      fact rather than a guess — and a store whose &ldquo;usual&rdquo; price sits above every rival's
      gets a padded-list-price flag below.
    </p>
    <div class="cmp-grid">${blocks}</div>
  </section>`;
}

/** The grid of cards, or a plain line when a filter matches nothing. */
export function grid(rows) {
  if (!rows.length) {
    return `<p class="empty">No deal matches those filters. Clear the search box or widen the minimum discount.</p>`;
  }
  return `<div class="grid">${rows.map(card).join('')}</div>`;
}

/** The footer: the honest caveat and the date, once, at the bottom. */
export function footer(stats, stamp) {
  return `
  <footer class="foot">
    <p>
      <strong>Price Check</strong> &middot; ${stats.deals} Black Friday and Cyber Monday deals from
      ${stats.stores} stores, every price read ${esc(stamp)}.
      The deepest cut on the board: ${esc(stats.deepest.product)} at ${esc(stats.deepest.store)},
      ${money(stats.deepest.sale)} from ${money(stats.deepest.was)}.
    </p>
    <p class="small">
      Prices and stock change fast during Black Friday weekend. Each card carries the minute its price was
      read and a link to the page it was read from; confirm at the store before you buy. Built as a static
      site: no tracking, no network calls, nothing loaded from anywhere else.
    </p>
  </footer>`;
}

export { methodNote, when };
