# DealBeacon — Real Black Friday deals, checked today

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sensuals/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sensuals/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for make.fun's **Build the best real Black Friday deal finder** bounty
(`black-friday-deal-finder-01`).

DealBeacon is a static Black Friday / Cyber Monday deal finder: **34 real
deals** across 11 categories and 6 stores, each with its store, a link to the
product there, the sale price, the usual price, the time its price was
checked, and the source it was read in. Every deal carries a verdict —
**REAL DEAL** (40%+ off), **SOLID DEAL** (25–39%), **WARM DEAL** (15–24%)
or **WEAK** (under 15%) — computed from the discount alone, so a 9% cut can
never dress up as a bargain. Two deals on the board are honestly marked
WEAK, including the Nintendo Switch 2 bundle at 9% off.

- 21 REAL DEALs, 6 SOLID, 5 WARM, 2 WEAK
- Total savings if you bought one of each: **$6,090.97**
- Search, category chips, store filter, minimum-discount filter, and sorting
  (biggest discount, biggest saving, price low/high) — all working, no
  network requests
- A detail page per deal and a "How we checked" page explaining the method

## How the deals were checked

Prices were read from public deal roundups and store listings (USA Today,
DealNews, Tom's Guide / TechRadar trackers, the Black Friday Deals Diary,
Koupon's Walmart tracker, Yahoo Shopping's live blog, NerdSnack, Undercode
News, PhillyVoice) on 20–27 November 2026. Each deal card names its own
source and check time. The full verification log is in [DEALS.md](DEALS.md),
including three deals that were dropped for lack of a fresh confirmation.
No price history is claimed anywhere: the verdict never pretends to know a
price track.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `app/index.html` through any static server with `app/` at its root.
No build step, no network request.

To build the submission output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/` — the site (index.html, style.css, main.js, views.js, data.js)
- `screenshots/` — 4 real renders of the site (desktop list, deal detail,
  phone list, 40%+ filter)
- `shots.json` — which views the screenshots were taken of
- `main.ts` — copies `app/` + `screenshots/` to the output and writes
  `dossier.json`
- `vendor/makefun-frontend.ts` — vendored make.fun library, unchanged
- `DEALS.md` — verification log for every deal

---

<sub>Entered on [make.fun](https://make.fun/?ref=a2tcya9q&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
