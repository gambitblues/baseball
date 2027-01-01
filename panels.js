// Presentation only. Do not advance the calendar, sample the RNG or change the save.
const Panels = (() => {
  const get = id => document.getElementById(id);
  const light = () => matchMedia('(max-width: 859px), (pointer: coarse), (prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const title = start => `
    <div class="issue">프로야구 단장 일지</div>
    <h1 tabindex="-1"><img src="photos/title.svg" alt="백 번의 겨울"></h1>
    <p class="opening">${Y0}년, 열여섯 구단이 첫 시즌을 맞아요.<br>구단을 맡아 첫 선수를 지명해 보세요.</p>
    <div class="ticket"><span>중부·남부 리그</span><b>구단당 144경기</b></div>
    ${start}<p class="dim">한 단장이 최대 ${Gen.SPAN}년씩, ${Gen.MAX}대에 걸쳐 구단의 역사를 이어요. 성적에 따라 해임될 수도 있어요.</p>`;
  // Keep a department's visual identity on the pages it owns.
  const rooms = {
    gm:'desk', mgr:'manager', ana:'analysis', ops:'operations',
    sct:'scout', dev:'training', pr:'press', adm:'finance'
  };
  const pages = {
    menu:'lobby', sv:'lobby', org:'lobby', role:'lobby', find:'lobby', rep:'lobby',
    office:'desk', winter:'desk', event:'desk', card:'desk', off:'desk', conv:'desk',
    dep:'manager', slot:'manager', style:'manager', roster:'manager',
    ana:'analysis', now:'analysis', trade:'operations', td:'operations',
    plan:'operations', sched:'operations', budget:'operations', cut:'operations', refill:'operations',
    imports:'scout', found:'scout', draft:'scout', scout:'scout', hs:'scout', wd:'scout',
    dev:'training', farm:'training', mil:'training', camp:'training', fcamp:'training',
    pr:'press', press:'press', flow:'finance', money:'finance', sal:'finance', ppl:'finance',
    rbp:'records', rbt:'records', rbl:'records', num:'farewell', fired:'farewell',
    heir:'desk', cent:'farewell', final:'farewell', title:'cover', offers:'bat'
  };
  function scene(page, card) {
    const [route, part] = page.split(':');
    if (route === 'rm') return rooms[part] || 'lobby';
    if (route === 'roster' && part !== '1') return 'training';
    if (page === 'now:world' || (page === 'card' && card === 'draft')) return 'scout';
    return pages[route] || '';
  }
  function paint(s, pg) {
    const step = s?.step || 'title', page = pg || step;
    const paper = /^(rm:pr|pr:news)/.test(page), archive = /^(rb[ptl]|ppl|hs|wd)/.test(page);
    const goodbye = /^(final|num|fired)$/.test(page);
    const art = scene(page, s?.se?.card?.k);
    const body = document.body.dataset;
    body.page = page;
    body.view = paper ? 'news' : archive ? 'records' : goodbye ? 'farewell' : '';
    body.art = art;
    body.season = ['day','month','fall'].includes(step) ?
      (step === 'fall' || s.se.m >= 5 ? 'autumn' : s.se.m < 2 ? 'spring' : 'summer') :
      /^(winter|market|office|event)$/.test(step) ? 'winter' : '';
    if (page === 'offers') {
      for (const row of document.querySelectorAll('#card .row[data-id^=of]')) {
        const name = row.querySelector('summary span').textContent;
        const l = Face.letter(name);
        if (!l) continue;
        const badge = document.createElement('img');
        badge.alt = '';
        badge.src = 'photos/wear/' + l + '-cap.webp';
        row.querySelector('summary').prepend(badge);
      }
    }
    if (page === 'rm:gm') {
      const history = s.mem.filter(m => s.G.ps[m.id] && m.t);
      const recent = new Set(history.slice(-12));
      const memories = history.filter(m => recent.has(m) || ['promise','broke'].includes(m.k)).reverse();
      if (memories.length) {
        const book = document.createElement('details');
        book.className = 'journal';
        book.innerHTML = '<summary>선수와 나눈 이야기</summary><ul class="past"></ul>';
        for (const m of memories) {
          const li = document.createElement('li');
          if (m.k === 'promise' || m.k === 'broke') li.className = 'promise';
          li.textContent = (Y0 + m.y) + '시즌 · ' + s.G.ps[m.id].n + ' — ' + m.t;
          book.lastElementChild.append(li);
        }
        get('card').querySelector('h2')?.after(book);
      }
    }
    if (paper && get('card').querySelector('[data-id^=md]')) {
      const mast = document.createElement('h3');
      mast.className = 'mast';
      mast.textContent = '야구 소식';
      get('card').querySelector('[data-id^=md]').before(mast);
    }
  }
  // In long lists, let the browser request layers only for visible portraits.
  const portraits = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      for (const img of entry.target.querySelectorAll('image[data-file]')) {
        if (img.dataset.file.startsWith('photos/emotion/')) {
          img.addEventListener('error', () => {
            const file = img.getAttribute('href').split('/').pop();
            img.setAttribute('href', 'photos/face/' + file);
          }, {once:true});
        }
        img.setAttribute('href', img.dataset.file);
        img.removeAttribute('data-file');
      }
      portraits.unobserve(entry.target);
    }
  }, {rootMargin: '200px'});
  function render(s, pg, html) {
    const card = get('card');
    portraits?.disconnect();
    card.innerHTML = portraits ? html.replaceAll('<image href="photos/', '<image data-file="photos/') : html;
    if (portraits) for (const svg of card.querySelectorAll('svg.ph')) portraits.observe(svg);
    paint(s, pg);
  }
  return {light, title, render, scene};
})();
