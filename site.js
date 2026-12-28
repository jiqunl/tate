(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const menu = one('.menu');
  const mast = one('header');
  const close = () => {
    mast.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label','Open menu');
  };
  menu.addEventListener('click', () => {
    if (mast.classList.contains('open')) return close();
    mast.classList.add('open');
    menu.setAttribute('aria-expanded','true');
    menu.setAttribute('aria-label','Close menu');
    one('nav a').focus({preventScroll:true});
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mast.classList.contains('open')) {
      close();
      menu.focus();
    }
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) close(); });
  document.addEventListener('focusin', e => { if (!mast.contains(e.target)) close(); });
  matchMedia('(max-width:860px)').addEventListener('change', close);
  window.addEventListener('pageshow', close);

  const portrait = one('.person img');
  if (portrait) {
    const fallback = () => portrait.remove();
    portrait.addEventListener('error',fallback);
    if (portrait.complete && !portrait.naturalWidth) fallback();
  }

  const controls = one('.controls');
  if (!controls) return;
  const filters = all('[data-filter]');
  const search = one('input[type=search]');
  const year = one('.year select');
  const papers = all('.paper');
  const params = new URLSearchParams(location.search);
  let topic = filters.some(b => b.dataset.filter === params.get('topic')) ? params.get('topic') : 'all';
  search.value = params.get('q') || '';
  if (Array.from(year.options).some(option => option.value === params.get('year'))) {
    year.value = params.get('year');
  }
  const normalize = s => s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const index = papers.map(p => {
    const parts = Array.from(p.querySelectorAll('h2,.authors,.publication-meta span,.abstract'), el => el.textContent);
    const tags = p.dataset.topics.split(' ');
    const names = filters.filter(b => tags.includes(b.dataset.filter)).map(b => b.textContent);
    return normalize([...parts, ...names, p.dataset.abbr].join(' '));
  });
  function filter(update=true) {
    const words = normalize(search.value).split(' ').filter(Boolean);
    let count = 0;
    filters.forEach(b => b.setAttribute('aria-pressed', String(topic === b.dataset.filter)));
    papers.forEach((p,i) => {
      const wrongTopic = topic !== 'all' && !p.dataset.topics.split(' ').includes(topic);
      const wrongYear = year.value !== 'all' && year.value !== p.dataset.year;
      p.hidden = wrongTopic || wrongYear || !words.every(w => index[i].includes(w));
      if (!p.hidden) count++;
    });
    one('.results').textContent = count + (count === 1 ? ' publication' : ' publications');
    one('.empty').hidden = count > 0;
    if (update && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.hash = '';
      if (topic === 'all') url.searchParams.delete('topic');
      else url.searchParams.set('topic',topic);
      if (year.value === 'all') url.searchParams.delete('year');
      else url.searchParams.set('year', year.value);
      if (search.value.trim()) url.searchParams.set('q',search.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null,'',url);
    }
  }
  filters.forEach(b => b.addEventListener('click', () => { topic = b.dataset.filter; filter(); }));
  year.addEventListener('change', () => filter());
  search.addEventListener('input', () => filter());
  one('.empty button').addEventListener('click',() => {
    topic = 'all'; year.value = 'all'; search.value = ''; filter(); search.focus();
  });
  controls.hidden = false;
  filter(false);
})();
