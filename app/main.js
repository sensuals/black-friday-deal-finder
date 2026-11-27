// DealBeacon: a deal finder on hash routes. The deals are in data.js, so the
// site needs no network to show them; each deal links out to its store.
//
//   #/                          the list, with search and filters
//   #/?q=airpods&category=Audio&store=Amazon&min=40&sort=discount
//                               the list, pre-filtered (used by screenshots)
//   #/deal/<id>                one deal
//   #/method                   how every deal was checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, list, method, missing, rows, filterDeals } from './views.js';

const app = document.getElementById('app');

function parseListParams() {
  const raw = (location.hash.split('?')[1] || '').replace(/^\//, '');
  const p = new URLSearchParams(raw);
  return {
    q: p.get('q') || '',
    category: p.get('category') || 'All',
    store: p.get('store') || 'All stores',
    min: p.get('min') || '',
    sort: p.get('sort') || 'discount',
  };
}

function currentFilters() {
  return {
    q: document.getElementById('q')?.value ?? '',
    category: document.querySelector('.chips button.on')?.dataset.cat ?? 'All',
    store: document.getElementById('store')?.value ?? 'All stores',
    min: document.getElementById('mindisc')?.value ?? '',
    sort: document.getElementById('sort')?.value ?? 'discount',
  };
}

function applyFilters() {
  const f = currentFilters();
  const shown = filterDeals(deals, f);
  const results = document.getElementById('results');
  if (results) results.innerHTML = rows(deals, f);
  const count = document.getElementById('count');
  if (count) count.textContent = `${shown.length} of ${deals.length} deals`;
}

function wireList(f) {
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', applyFilters);
  document.querySelectorAll('.chips button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.chips button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      applyFilters();
    });
  });
  ['store', 'mindisc', 'sort'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', applyFilters);
  });
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealBeacon`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else if (location.hash.startsWith('#/method')) {
    document.title = 'How we checked | DealBeacon';
    app.innerHTML = method(deals);
  } else {
    const f = parseListParams();
    document.title = 'DealBeacon — Real Black Friday deals, checked today';
    app.innerHTML = list(deals, f);
    wireList(f);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
