// The deal card and the pieces that go on it: the verdict badge, the two prices, the
// cross-store line and the store link. One deal in, one block of HTML out.

import { clock, esc, money, when } from './format.js';
import { sources } from './data/sources.js';

/** The coloured verdict badge: the signal that says whether this is really a deal. */
export function badge(row) {
  return `<span class="badge badge-${row.verdict.kind}">${esc(row.verdict.label)}</span>`;
}

/** The sale price, the struck-through usual price and the percentage off. */
function prices(row) {
  return `
    <div class="prices">
      <span class="sale">${money(row.sale)}</span>
      <span class="was">was ${money(row.was)}</span>
      <span class="off">&minus;${row.pct}%</span>
      <span class="saved">save ${money(row.saved)}</span>
    </div>`;
}

/** What the other stores charge for the same product, when we read it at more than one. */
function compareLine(row) {
  if (!row.cross) return '';
  const c = row.cross;
  if (c.samePriceEverywhere) {
    return `<p class="compare same">Same ${money(row.sale)} at all ${c.stores} stores we checked — buy where you already have credit.</p>`;
  }
  if (!c.isCheapest) {
    return `<p class="compare worse">${esc(c.cheapest.store)} has it for ${money(c.cheapest.sale)} — ${money(c.overCheapest)} less.</p>`;
  }
  // The price is the best of the group. On a padded row the badge already explains that
  // the headline percentage is inflated, so the line says both facts at once instead of
  // praising the deal on its own.
  if (row.verdict.kind === 'padded') {
    return `<p class="compare best">Still the cheapest of the ${c.stores} stores we checked — judge it on the ${money(row.sale)}, not the percentage.</p>`;
  }
  return `<p class="compare best">Cheapest of ${c.stores} stores we checked.</p>`;
}

/** Where the price came from and when, so a shopper can judge how fresh it is. */
function provenance(row) {
  const src = sources[row.src];
  return `
    <p class="checked">
      Price checked <strong>${clock(row.checked)}</strong> &middot;
      read at <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.name)}</a>
    </p>`;
}

/** The deal score out of 100, so a shopper can rank two deals without doing the sums. */
function scoreTag(row) {
  const band = row.score >= 80 ? 'hot' : row.score >= 65 ? 'good' : row.score >= 50 ? 'ok' : 'weak';
  return `<span class="score score-${band}" title="Discount, cross-store evidence and list-price honesty, out of 100"><strong>${row.score}</strong><span>/100</span></span>`;
}

/** One deal, as a card in the grid. */
export function card(row) {
  return `
  <article class="card card-${row.verdict.kind}">
    <div class="card-top">
      ${badge(row)}
      <span class="store">${esc(row.store)}</span>
    </div>
    <h3 class="product">${esc(row.product)}</h3>
    ${prices(row)}
    <div class="score-line">${scoreTag(row)}<span class="score-why">deal score</span></div>
    <p class="why">${esc(row.verdict.why)}</p>
    ${compareLine(row)}
    ${row.note ? `<p class="note">${esc(row.note)}</p>` : ''}
    <p class="cat">${esc(row.cat)}</p>
    ${provenance(row)}
    <a class="go" href="${esc(row.url)}" target="_blank" rel="noopener">See it at ${esc(row.store)} &rarr;</a>
  </article>`;
}

/** A compact row for the "best of the board" table at the top of the page. */
export function topRow(row, place) {
  return `
  <tr>
    <td class="place">${place}</td>
    <td class="t-product">${esc(row.product)}</td>
    <td class="t-store">${esc(row.store)}</td>
    <td class="t-sale">${money(row.sale)}</td>
    <td class="t-was">${money(row.was)}</td>
    <td class="t-off">&minus;${row.pct}%</td>
    <td class="t-saved">${money(row.saved)}</td>
    <td class="t-score">${row.score}</td>
    <td class="t-badge">${badge(row)}</td>
    <td class="t-when">${clock(row.checked)}</td>
    <td class="t-link"><a href="${esc(row.url)}" target="_blank" rel="noopener">open</a></td>
  </tr>`;
}

/** The method note: how the prices were read, in the site's own words. */
export function methodNote(stamp) {
  const list = Object.values(sources)
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a> — read ${when(s.read)}. ${esc(s.note)}</li>`)
    .join('');
  return `
  <section id="method" class="method">
    <h2>How these prices were checked</h2>
    <p>
      Every sale price and usual price on this page was read out of one of the five pages below on
      ${esc(stamp)}, and each card names which one and the minute it was read. No price is estimated,
      carried over from an earlier sale or filled in from memory. Where a page gave the same product at
      several stores, each store is its own row, which is how the compare lines and the padded-list-price
      flags are worked out.
    </p>
    <ul class="sources">${list}</ul>
    <p class="caveat">
      Black Friday prices move hourly and stock runs out. Treat every figure here as what the source
      said at the minute on the card, and confirm at the store before you buy.
    </p>
  </section>`;
}
