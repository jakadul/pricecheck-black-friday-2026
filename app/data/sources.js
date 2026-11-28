// Where every price on this site was read. Each deal names one of these by id, so a shopper can
// see the page the price came from and how long ago it was read. Times are UTC, the moment the
// agent that built this site opened the page and copied the figures out of it.

export const sources = {
  'nbc-amazon': {
    name: 'NBC Select — Amazon Black Friday 2026',
    url: 'https://www.nbcnews.com/select/shopping/amazon-black-friday-2026-deals-rcna611462',
    read: '2026-11-28T13:38:00Z',
    note: 'Live roundup; lists the same product at several stores, which is where the cross-store rows come from.',
  },
  'nbc-bestbuy': {
    name: 'NBC Select — Best Buy Black Friday 2026',
    url: 'https://www.nbcnews.com/select/shopping/best-buy-black-friday-deals-2026-rcna611459',
    read: '2026-11-28T13:40:00Z',
    note: 'Apple and Beats pricing at Amazon, Best Buy, Target and Walmart side by side.',
  },
  'nbc-target': {
    name: 'NBC Select — Target Black Friday 2026',
    url: 'https://www.nbcnews.com/select/shopping/target-black-friday-deals-2026-rcna611469',
    read: '2026-11-28T13:41:00Z',
    note: 'Target picks, each stated at 20% off or more against a named regular price.',
  },
  'nbc-walmart': {
    name: 'NBC Select — Walmart Black Friday 2026',
    url: 'https://www.nbcnews.com/select/shopping/walmart-black-friday-deals-2026-rcna611473',
    read: '2026-11-28T13:36:00Z',
    note: 'Walmart picks with a few Amazon and Target comparisons on the same product.',
  },
  'shortcut': {
    name: 'The Shortcut — Black Friday 2026 tech and gaming deals',
    url: 'https://www.theshortcut.com/p/black-friday-deals',
    read: '2026-11-28T13:37:00Z',
    note: 'Television, console and phone prices at Best Buy, Walmart, Amazon and Target.',
  },
};
