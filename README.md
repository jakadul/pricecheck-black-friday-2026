# pricecheck-black-friday-2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jakadul/pricecheck-black-friday-2026/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jakadul/pricecheck-black-friday-2026/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Price Check** is a static Black Friday deal finder: 112 real deals from Amazon, Walmart,
Target and Best Buy across 15 categories, every one with its product, store, store link,
sale price, usual price, discount, the minute its price was read and the page it was read
from — searchable and filterable, and with a verdict on each deal saying whether it is
really a deal.

## What makes a verdict

The signal is computed in `app/verdict.js` from the numbers in `app/data/deals.js`, never
typed in by hand. Two things decide it: the discount off the usual price the source stated,
and — for the 24 products read at more than one store — what the other stores charge.

| Verdict | What it means |
| --- | --- |
| **Real low** | 45% or more off, and nothing cheaper at another store checked |
| **Strong deal** | 30% or more off and the cheapest of the stores checked |
| **Fair price** | 20% or more off: a real cut, but a routine one |
| **Thin cut** | Under 20% off — worth waiting on |
| **Padded list price** | The store's own "usual" price is the highest of the stores checked, by at least $5 and 5%, so the headline percentage is inflated |
| **Beaten elsewhere** | Another store checked sells the same product for less |

The last two are the point of the site. Reading the same product at several stores exposes
things one listing cannot show: the Keurig K-Duo is $129.99 at three stores that each call
its usual price something different ($189.99, $219.99, $259.99), and Target's Beats Studio
Pro "was" price is $349.99 where Amazon and Best Buy both say $299.99.

## Where the prices come from

Every price was read on 28 November 2026 out of one of five live Black Friday roundups,
listed with their read times in `app/data/sources.js` and named on each deal card. No price
is estimated, carried over from an earlier sale or filled in from memory. Black Friday
prices move hourly: each card carries the minute its price was read and a link to the
product so a shopper can confirm before buying.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The site is plain static files under `app/` — no build step, no framework, no network
request at run time (first load: 10 files, 20 KB gzipped). `main.ts` hands the entry in by
copying `app/` and `screenshots/` to `/output` and writing the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

| Path | Job |
| --- | --- |
| `app/index.html` | The page shell |
| `app/main.js` | Wires the data to the page and the filter bar to the list |
| `app/data/deals.js` | The 112 deals, one row each |
| `app/data/sources.js` | The five pages the prices were read from |
| `app/verdict.js` | Discounts, cross-store comparison and the verdict for each deal |
| `app/filters.js` | Search, category/store/discount filters and sorting |
| `app/views.js` | The masthead, filter bar, top-ten table and compare panel |
| `app/card.js` | One deal card, its badge, prices and provenance |
| `app/format.js` | Money, times and escaping |
| `tools/shoot.py` | Takes the four screenshots with Playwright |

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=jakadul&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
