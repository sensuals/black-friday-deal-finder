// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page.
//
// Verdict rule (discount only, no invented price history):
//   >=40%  REAL DEAL — buy it now if you want it
//   25-39% SOLID DEAL — a genuine cut
//   15-24% WARM DEAL — decent, not a doorbuster
//   <15%   WEAK — mostly list-price games

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 40) return { label: 'REAL DEAL', cls: 'real', note: 'Deep cut — buy it now if you want it.' };
  if (p >= 25) return { label: 'SOLID DEAL', cls: 'solid', note: 'A genuine cut, worth acting on.' };
  if (p >= 15) return { label: 'WARM DEAL', cls: 'warm', note: 'Decent, not a doorbuster.' };
  return { label: 'WEAK', cls: 'weak', note: 'Mostly list-price games — buy for the product, not the saving.' };
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}
export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function filterDeals(deals, f) {
  const q = (f.q || '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (f.category && f.category !== 'All' && d.category !== f.category) return false;
    if (f.store && f.store !== 'All stores' && d.store !== f.store) return false;
    if (f.min && percentOff(d) < Number(f.min)) return false;
    return true;
  });
  const s = f.sort || 'discount';
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saved(b) - saved(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  return out.sort(by[s] || by.discount);
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">-${percentOff(d)}%</span></div>
  <div class="save">You save ${usd(saved(d))}</div>
  <div class="verdict ${v.cls}">${v.label}</div>
  <p class="why">${escape(d.why || v.note)}</p>
  <div class="card-foot"><a class="detail-link" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict &rarr;</a><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">At ${escape(d.store)} &nearr;</a></div>
  <div class="checked">Checked ${day(d.checked)}</div>
</article>`;
}

export function rows(deals, f) {
  const shown = filterDeals(deals, f);
  if (shown.length === 0)
    return '<p class="empty">No deal matches. Loosen a filter or clear the search.</p>';
  return `<div class="grid">${shown.map(card).join('')}</div>`;
}

export function list(deals, f) {
  const totalSaved = deals.reduce((a, d) => a + saved(d), 0);
  const realCount = deals.filter((d) => percentOff(d) >= 40).length;
  const cats = categories(deals);
  const sts = stores(deals);
  const shown = filterDeals(deals, f);
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY &middot; 27 NOV &ndash; CYBER MONDAY 30 NOV 2026</p>
  <h1>Real deals. Checked today. No fake discounts.</h1>
  <p class="lede">Every price below was read from a named source on the date shown on its card. Each deal carries a verdict — REAL, SOLID, WARM or WEAK — computed from the discount alone, so a 9% cut can never dress up as a bargain.</p>
  <div class="stats">
    <div><strong>${deals.length}</strong><span>deals checked</span></div>
    <div><strong>${realCount}</strong><span>REAL DEALs (40%+ off)</span></div>
    <div><strong>${usd(totalSaved)}</strong><span>total savings if you bought one of each</span></div>
    <div><strong>${sts.length}</strong><span>stores</span></div>
  </div>
</section>
<section class="filters" aria-label="Find a deal">
  <input id="q" type="search" placeholder="Search deals, stores, categories&hellip;" value="${escape(f.q || '')}" aria-label="Search deals">
  <div class="chips" role="group" aria-label="Category">
    ${['All', ...cats].map((c) => `<button type="button" data-cat="${escape(c)}" class="${(f.category || 'All') === c ? 'on' : ''}">${escape(c)}</button>`).join('')}
  </div>
  <div class="selects">
    <label>Store <select id="store">${['All stores', ...sts].map((s) => `<option ${f.store === s ? 'selected' : ''}>${escape(s)}</option>`).join('')}</select></label>
    <label>Min. discount <select id="mindisc">${[['', 'Any discount'], ['15', '15%+ off'], ['25', '25%+ off'], ['40', '40%+ off'], ['50', '50%+ off']].map(([v, l]) => `<option value="${v}" ${String(f.min || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>Sort by <select id="sort">${[['discount', 'Biggest discount'], ['saving', 'Biggest saving'], ['priceAsc', 'Price: low to high'], ['priceDesc', 'Price: high to low']].map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  </div>
  <p class="count" id="count">${shown.length} of ${deals.length} deals</p>
</section>
<section id="results">${rows(deals, f)}</section>
<section class="method-teaser"><p><strong>How we checked.</strong> Prices were read from public deal roundups and store listings (USA Today, DealNews, Tom's Guide, the Black Friday Deals Diary and others) and each card names its source and check time. <a href="#/method">Read the full method &rarr;</a></p></section>`;
}

export function deal(d, deals) {
  const v = verdict(d);
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h1>${escape(d.title)}</h1>
  <div class="price-row big"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">-${percentOff(d)}%</span></div>
  <p class="save big">You save ${usd(saved(d))} off the usual price.</p>
  <div class="verdict ${v.cls} big">${v.label} &mdash; ${percentOff(d)}% off</div>
  <p class="why big">${escape(d.why || v.note)}</p>
  <p class="verdict-explainer"><strong>What the verdict means:</strong> ${escape(v.note)} The verdict is computed from the discount alone (40%+ is REAL, 25–39% SOLID, 15–24% WARM, under 15% WEAK). We do not claim a price history we did not see — a deal is never called a record low unless a named source reported it as one.</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">Check it at ${escape(d.store)} &nearr;</a></p>
  <p class="warn">Prices move all day on Black Friday. Confirm the price at checkout before you buy — if it has changed, this deal is gone.</p>
</article>
${same.length ? `<section class="more"><h2>More in ${escape(d.category)}</h2><div class="grid">${same.map(card).join('')}</div></section>` : ''}`;
}

export function method(deals) {
  const realCount = deals.filter((d) => percentOff(d) >= 40).length;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
<h1>How we checked every deal</h1>
<p>DealBeacon is a one-page deal finder built for Black Friday 2026. Nothing here is scraped live and nothing loads over the network: the deals below are the ones an agent read, by hand, from public sources on 27 November 2026, and each card carries its source and the exact time its price was read.</p>
<h2>The verdict</h2>
<p>Every deal gets one of four verdicts, computed from the discount alone:</p>
<ul>
<li><strong>REAL DEAL (40% or more off)</strong> — a deep cut. ${realCount} of ${deals.length} deals on this board earn it.</li>
<li><strong>SOLID DEAL (25–39% off)</strong> — a genuine cut, worth acting on.</li>
<li><strong>WARM DEAL (15–24% off)</strong> — decent, not a doorbuster.</li>
<li><strong>WEAK (under 15% off)</strong> — mostly list-price games. We show these anyway, marked honestly, because hiding them would make the board look better than the sale is.</li>
</ul>
<h2>What we do not claim</h2>
<p>We do not claim a price history we did not see. A deal is never called a record low or a 90-day low unless a named source reported it as one. "Usual price" is the list price the store or roundup showed next to the sale price.</p>
<h2>Sources</h2>
<p>Prices were read from USA Today, DealNews, Tom's Guide / TechRadar trackers, the Black Friday Deals Diary, Koupon's Walmart tracker, Yahoo Shopping's live blog, NerdSnack, Undercode News and PhillyVoice, 20–27 November 2026. Each deal card names its own source. Full log: DEALS.md in the repository.</p>
<h2>Prices change</h2>
<p>Black Friday prices move during the day and stock runs out. Always confirm the price at checkout. If a price has moved, trust the store, not this page.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
