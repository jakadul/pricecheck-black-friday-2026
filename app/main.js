// Wires the data to the page: price every deal once, draw the regions that never change,
// then redraw only the list as the filters change. No framework, no build step, no network.

import { deals } from './data/deals.js';
import { priced, storeGroups, summary } from './verdict.js';
import { applyFilters, emptyFilters, filterOptions } from './filters.js';
import {
  comparePanel,
  controls,
  footer,
  grid,
  header,
  methodNote,
  topDeals,
  verdictChips,
  when,
} from './views.js';

const rows = priced(deals);
const stats = summary(rows);
const options = filterOptions(rows);
const groups = storeGroups(deals);
const stamp = when(rows.reduce((latest, r) => (r.checked > latest ? r.checked : latest), rows[0].checked));

const filters = emptyFilters();
const app = document.getElementById('app');

/** Draw the whole page. Called once, then only the list is redrawn. */
function mount() {
  const shown = applyFilters(rows, filters);
  // The searchable list comes first: the filter bar sits directly above the deals it
  // filters, and the top-ten table and the cross-store panel follow as reference.
  app.innerHTML = [
    header(rows, stats, stamp),
    controls(options, filters, shown.length, rows.length),
    `<div id="chips">${verdictChips(rows, filters.verdict)}</div>`,
    `<div id="list">${grid(shown)}</div>`,
    topDeals(rows),
    comparePanel(groups),
    methodNote(stamp),
    footer(stats, stamp),
  ].join('');
  bind();
}

/** Redraw the list, the count and the chips after a filter changes. */
function refresh() {
  const shown = applyFilters(rows, filters);
  document.getElementById('list').innerHTML = grid(shown);
  document.getElementById('count').innerHTML =
    `Showing <strong>${shown.length}</strong> of ${rows.length} deals`;
  document.getElementById('chips').innerHTML = verdictChips(rows, filters.verdict);
  bindChips();
}

/** The verdict chips are redrawn with the list, so they are rebound each time. */
function bindChips() {
  for (const chip of document.querySelectorAll('.chip')) {
    chip.addEventListener('click', () => {
      filters.verdict = chip.dataset.verdict;
      refresh();
    });
  }
}

/** Connect every control in the filter bar to the filter state. */
function bind() {
  const on = (id, event, read) => {
    const el = document.getElementById(id);
    el.addEventListener(event, () => {
      read(el.value);
      refresh();
    });
  };
  on('q', 'input', (v) => (filters.q = v));
  on('cat', 'change', (v) => (filters.cat = v));
  on('store', 'change', (v) => (filters.store = v));
  on('minPct', 'change', (v) => (filters.minPct = Number(v)));
  on('sort', 'change', (v) => (filters.sort = v));
  bindChips();
}

mount();

// A screenshot script waits for this before it captures.
window.__shotReady = true;
