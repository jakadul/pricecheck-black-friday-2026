// The "is it really a deal" signal, computed from the numbers in data/deals.js and nothing else.
//
// Two things decide a verdict. The first is the discount off the usual price the source
// stated. The second is evidence a shopper cannot get from one listing: when the same
// product was read at more than one store, the lowest sale price among those stores is the
// real floor, and a store whose own "usual" price is higher than every rival's is padding
// its list price to make the cut look bigger.
//
// Nothing here is typed in by hand: every verdict, saving and percentage on the site comes
// out of these functions, so the numbers on a card always agree with the numbers above it.

/** Discount off the stated usual price, as a percentage, rounded to one decimal. */
export function discountPct(deal) {
  return Math.round(((deal.was - deal.sale) / deal.was) * 1000) / 10;
}

/** Dollars off the stated usual price. */
export function saving(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

/**
 * Group the deals that name the same product at different stores, keyed by `group`.
 * Returns a Map of group key to the rows in it, cheapest sale price first.
 */
export function storeGroups(deals) {
  const groups = new Map();
  for (const deal of deals) {
    if (!deal.group) continue;
    if (!groups.has(deal.group)) groups.set(deal.group, []);
    groups.get(deal.group).push(deal);
  }
  for (const rows of groups.values()) rows.sort((a, b) => a.sale - b.sale);
  for (const [key, rows] of groups) if (rows.length < 2) groups.delete(key);
  return groups;
}

/**
 * What the other stores say about this deal: the cheapest price found for the same
 * product, how much this store is above it, and whether this store's stated usual price
 * is the highest of the group (a padded list price).
 */
export function crossStore(deal, groups) {
  if (!deal.group) return null;
  const rows = groups.get(deal.group);
  if (!rows) return null;
  const cheapest = rows[0];
  const highestWas = Math.max(...rows.map((r) => r.was));
  const lowestWas = Math.min(...rows.map((r) => r.was));
  const wasSpread = Math.round((highestWas - lowestWas) * 100) / 100;
  // A list price only counts as padded when this store's "usual" price is the highest of
  // the group by a margin a shopper would notice: at least $5 and at least 5% of the
  // lowest usual price in the group. Without that floor a four-cent rounding difference
  // between two stores would flag an honest deal, which is worse than missing one.
  const padded = deal.was >= highestWas && wasSpread >= 5 && wasSpread >= lowestWas * 0.05;
  return {
    stores: rows.length,
    cheapest,
    isCheapest: deal.sale <= cheapest.sale + 0.001,
    overCheapest: Math.round((deal.sale - cheapest.sale) * 100) / 100,
    paddedWas: padded,
    wasSpread,
    lowestWas,
    samePriceEverywhere: Math.max(...rows.map((r) => r.sale)) - cheapest.sale < 0.01,
  };
}

/**
 * The verdict for one deal: a short label, a class name for its colour, and one line of
 * evidence naming the numbers it was decided on.
 *
 *   Real low     45% or more off, and nothing cheaper at another store we read
 *   Strong deal  30% or more off and the cheapest of the stores we read
 *   Fair price   20% or more off, or cheaper elsewhere by a little
 *   Thin cut     under 20% off: a sale, but a small one
 *   Padded list  the store's own usual price is the highest of the stores we read
 *   Beaten       another store we read sells the same product for less
 */
export function verdict(deal, groups) {
  const pct = discountPct(deal);
  const cross = crossStore(deal, groups);

  if (cross && !cross.isCheapest) {
    return {
      label: 'Beaten elsewhere',
      kind: 'beaten',
      why: `${cross.cheapest.store} has the same product for $${cross.cheapest.sale.toFixed(2)}, $${cross.overCheapest.toFixed(2)} less.`,
    };
  }
  if (cross && cross.paddedWas) {
    return {
      label: 'Padded list price',
      kind: 'padded',
      why: `${pct}% off looks big because this store calls the usual price $${deal.was.toFixed(2)} — $${cross.wasSpread.toFixed(2)} above the lowest of the ${cross.stores} stores we read.`,
    };
  }
  if (pct >= 45) {
    return {
      label: 'Real low',
      kind: 'low',
      why: cross
        ? `${pct}% off, and the cheapest of the ${cross.stores} stores we read.`
        : `${pct}% off the $${deal.was.toFixed(2)} usual price: $${saving(deal).toFixed(2)} off.`,
    };
  }
  if (pct >= 30) {
    return {
      label: 'Strong deal',
      kind: 'strong',
      why: cross
        ? `${pct}% off and nothing cheaper among the ${cross.stores} stores we read.`
        : `${pct}% off, $${saving(deal).toFixed(2)} below the stated usual price.`,
    };
  }
  if (pct >= 20) {
    return {
      label: 'Fair price',
      kind: 'fair',
      why: `${pct}% off: a real cut, but a routine Black Friday one.`,
    };
  }
  return {
    label: 'Thin cut',
    kind: 'thin',
    why: `Only ${pct}% off ($${saving(deal).toFixed(2)}). Worth waiting unless you need it now.`,
  };
}

/**
 * A deal score out of 100, so the best bargains can surface first instead of merely the
 * biggest percentages. Three things move it, in the order a shopper cares about:
 *
 *   discount   up to 60 points, the discount off the stated usual price
 *   evidence   up to 25 points for being the cheapest of several stores actually read,
 *              since a price confirmed against rivals is worth more than a lone claim
 *   honesty    up to 15 points, taken away where the store padded its own list price or
 *              another store beats it, so an inflated 60% cannot outrank an honest 45%
 *
 * A deeper discount still wins between two otherwise equal deals, but a padded one drops
 * below an honest deal of the same headline percentage, which is the whole point.
 */
export function score(deal, cross) {
  const pct = discountPct(deal);
  const discount = Math.min(60, (pct / 70) * 60);

  let evidence = 6;
  if (cross) {
    if (cross.isCheapest) evidence = cross.samePriceEverywhere ? 18 : 16 + Math.min(9, cross.stores * 3);
    else evidence = 4;
  }

  let honesty = 15;
  if (cross && cross.paddedWas) honesty = 2;
  else if (cross && !cross.isCheapest) honesty = 0;

  return Math.round(Math.min(100, discount + Math.min(25, evidence) + honesty));
}

/** Every deal with its computed numbers attached, so views never recompute them. */
export function priced(deals) {
  const groups = storeGroups(deals);
  return deals.map((deal) => {
    const cross = crossStore(deal, groups);
    return {
      ...deal,
      pct: discountPct(deal),
      saved: saving(deal),
      cross,
      verdict: verdict(deal, groups),
      score: score(deal, cross),
    };
  });
}

/** The headline numbers the top of the page shows, all derived from the rows. */
export function summary(rows) {
  const pcts = rows.map((r) => r.pct).sort((a, b) => a - b);
  const median = pcts.length % 2
    ? pcts[(pcts.length - 1) / 2]
    : (pcts[pcts.length / 2 - 1] + pcts[pcts.length / 2]) / 2;
  return {
    deals: rows.length,
    stores: new Set(rows.map((r) => r.store)).size,
    categories: new Set(rows.map((r) => r.cat)).size,
    realLows: rows.filter((r) => r.verdict.kind === 'low').length,
    flagged: rows.filter((r) => r.verdict.kind === 'padded' || r.verdict.kind === 'beaten').length,
    medianPct: Math.round(median * 10) / 10,
    deepest: rows.reduce((best, r) => (r.pct > best.pct ? r : best), rows[0]),
    totalSaving: Math.round(rows.reduce((sum, r) => sum + r.saved, 0) * 100) / 100,
  };
}
