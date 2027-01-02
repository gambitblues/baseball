// Presentation only. Do not advance the calendar, sample the RNG or change the save.
const Panels = (() => {
  const get = id => document.getElementById(id);
  const light = () => matchMedia('(max-width: 859px), (pointer: coarse), (prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const title = start => `
    <div class="issue">프로야구 단장 일지</div>
    <h1 tabindex="-1"><img src="photos/title.svg" alt="백 번의 겨울"></h1>
    <p class="opening">${Y0}년, 열여섯 구단이 첫 시즌을 맞아요.<br>구단을 맡아 첫 선수를 지명해 보세요.</p>
    <div class="ticket"><span>중부·남부 리그</span><b>구단당 144경기</b></div>
    ${start}<p class="dim">한 단장이 최대 ${Gen.SPAN}년씩, ${Gen.MAX}대에 걸쳐 구단의 역사를 이어요. 성적에 따라 해임될 수도 있어요.</p><p class="ver">버전 ${VERSION}</p>`;
  // Keep a department's visual identity on the pages it owns.
  const rooms = {
    gm:'desk', mgr:'manager', ana:'analysis', ops:'operations',
    sct:'scout', dev:'training', pr:'press', adm:'finance'
  };
  const pages = {
    home:'desk', fin:'finance', menu:'lobby', sv:'lobby', org:'lobby', role:'lobby', find:'lobby', rep:'lobby',
    office:'desk', winter:'desk', event:'desk', card:'desk', off:'desk', conv:'desk',
    dep:'manager', rec:'manager', slot:'manager', style:'manager', roster:'manager',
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
  function crest(letter) {
    const image = document.createElement('img');
    image.alt = '';
    image.className = 'crest';
    image.src = 'photos/club-' + letter + '.svg';
    return image;
  }
  function record(p) {
    const x = p.x || {};
    const stats = 'O' in x ?
      [['이닝', Math.floor(x.O/3) + (x.O%3 ? ' ' + x.O%3 + '/3' : '')], ['탈삼진', x.K], ['평균자책', x.O ? Sim.era(x).toFixed(2) : '—']] :
      [['타율', x.AB ? Sim.f3(Sim.avg(x)) : '—'], ['홈런', x.HR], ['타점', x.RBI]];
    const box = document.createElement('section');
    box.className = 'seasonLine';
    box.innerHTML = '<strong>시즌 기록 · ' + (x.G || 0) + '경기</strong>' +
      (x.G ? stats.map(([name,v]) => '<span>' + name + '<b>' + v + '</b></span>').join('') : '');
    return box;
  }
  function wardrobe(letter, who, no, playerName) {
    const rack=document.createElement('div');
    rack.className='wardrobe';
    rack.setAttribute('role','group');
    rack.setAttribute('aria-label',ART.clubs[letter][0]+' 유니폼');
    const shirt=who?.querySelector('svg.ph image');
    for(const [style,label] of [['home','홈'],['road','원정'],['alt','얼터네이트']]) {
      const item=document.createElement(who?'button':'div');
      const image=document.createElement('img');
      image.loading='lazy';
      image.alt='';
      image.src='photos/wear/'+letter+'-'+style+'.webp';
      const jersey=document.createElement('span');
      jersey.append(image);
      if(who){
        const k=ART.kit(letter,style);
        const name=document.createElement('em');
        name.textContent=playerName;
        name.style.color=k.ink;
        jersey.style.setProperty('--fabric',k.body);
        jersey.append(name);
        image.dataset.kit=letter+'-'+style;
      }
      if(no!=null){
        const number=document.createElement('b');
        number.style.color=ART.kit(letter,style).ink;
        number.textContent=no;
        jersey.append(number);
      }
      item.append(jersey,label);
      if(who){
        item.type='button';
        item.setAttribute('aria-pressed',String(style==='home'));
        item.addEventListener('click',()=>{
          const suffix=style==='home'?'':style+'-';
          if(shirt){
            shirt.removeAttribute('data-file');
            shirt.setAttribute('href','photos/wear/'+letter+'-'+suffix+'uni.webp');
          }
          for(const button of rack.querySelectorAll('button[aria-pressed]')) button.setAttribute('aria-pressed',String(button===item));
        });
      }
      rack.append(item);
    }
    if(who){
      const flip=document.createElement('button');
      flip.type='button';
      flip.className='kitSide';
      flip.textContent='등판 보기';
      flip.addEventListener('click',()=>{
        const back=rack.classList.toggle('kitBack');
        flip.textContent=back?'앞면 보기':'등판 보기';
        for(const img of rack.querySelectorAll('img[data-kit]')){
          img.src='photos/wear/'+img.dataset.kit+(back?'-back':'')+'.webp';
        }
      });
      rack.append(flip);
    }
    return rack;
  }
  function players(s, page, card) {
    if (page.split(':')[0] === 'roster') {
      for (const row of card.querySelectorAll('details[data-id^=r]')) {
        const p = s.G.ps[row.dataset.id.slice(1)], who = row.querySelector('.who'), bars = row.querySelector('.bars');
        if (!p || !who || !bars) continue;
        const front = document.createElement('section');
        front.className = 'trading';
        who.before(front);
        front.append(who, bars, record(p));
        const number = document.createElement('strong');
        number.textContent = p.no == null ? 'R' : '#' + p.no;
        who.append(number);
        const letter = Face.letter(p.t >= 0 ? s.G.names[p.t] : p.home);
        if (letter) {
          number.prepend(crest(letter));
          const display = () => {
            if (!row.open) return;
            who.after(wardrobe(letter,who,p.no,p.n));
            row.removeEventListener('toggle',display);
          };
          row.addEventListener('toggle',display);
          display();
        }
      }
    }
    if (!/^ppl:[^:]+(:p)?$/.test(page)) return;
    const t = s.G.names.findIndex(n => Lg.city(n) === page.split(':')[1]);
    const list = Object.values(s.G.ps).filter(p => p.t === t)
      .sort((a,b) => a.farm - b.farm || (a.no ?? 99) - (b.no ?? 99));
    card.querySelectorAll('.pc').forEach((row,i) => {
      const p = list[i];
      if (!p || !row.textContent.includes(p.n)) return;
      const detail = document.createElement('details'), summary = document.createElement('summary');
      detail.className = 'playerFold';
      row.before(detail);
      summary.append(row);
      detail.append(summary, record(p));
    });
  }
  function parkPlans(card) {
    for (const img of card.querySelectorAll('img.pk')) {
      const p = Object.values(Lg.T).find(o => img.src.endsWith('/' + o.look + '-game.webp'));
      if (!p) continue;
      // Same scale in all 16 plans. Five measured rays from home plate.
      const points = p.d.map((r,i) => {
        const a = (i-2)*Math.PI/8;
        return [90+r*Math.sin(a),139-r*Math.cos(a)];
      });
      const offset = (p.hit > 0 ? '+' : '') + (100*p.hit).toFixed(1);
      const panel = document.createElement('div');
      panel.className = 'parkPlan';
      panel.innerHTML = `<svg viewBox="0 0 180 148" aria-hidden="true">
        <path d="M90 139L${points.join('L')}Z" fill="#528562" stroke="#fff" stroke-width="2"/>
        <path d="M${points.join('L')}" fill="none" stroke="#ffcf58" stroke-width="${p.w}"/>
        <path d="M90 139l-20-20 20-20 20 20Z" fill="#bc664b" stroke="white"/>
        ${points.map(([x,y],i)=>`<text x="${x}" y="${y+18}" text-anchor="middle" font-size="13" font-weight="700" fill="white" stroke="#112f43" stroke-width="3" paint-order="stroke">${p.d[i]}</text>`).join('')}
        </svg><div>파크 팩터<b>홈런 ×${p.hr.toFixed(2)}</b>인플레이 안타<br>${offset}%p</div>`;
      img.after(panel);
    }
  }
  function events(s, page, card, art) {
    const banner = (node, name, label) => {
      const frame = document.createElement('div');
      frame.className = 'ceremony ' + name;
      const caption = document.createElement('strong');
      caption.textContent = label;
      frame.append(caption);
      const letter = Face.letter(s.G.names[0]);
      if (letter && name !== 'podium') frame.prepend(crest(letter));
      node?.after(frame);
    };
    if (page === 'market') {
      if (card.querySelector('[data-a=confirm]')) return 'agent';
      if (['L','M'].includes(s.deal?.[s.sel])) banner(card.querySelector('.who'), 'signing', '계약 완료');
    }
    if (page === 'card' && s.se.card.k === 'draft') return 'draft';
    if (page === 'told') {
      const rookie = s.se.picks?.map(id => s.G.ps[id]).find(p => p && s.se.told.includes(p.n) &&
        (s.se.told.includes(p.sch + ' ' + (p.pos.endsWith('투수') ? '투수' : p.pos) + ' ' + p.n) || s.se.told.startsWith('스카우트팀장이 끝까지')));
      if (rookie) {
        const headline = document.createElement('div');
        headline.className = 'debut';
        headline.textContent = rookie.rd + '라운드 지명 · ' + rookie.n + ' / ' + rookie.pos;
        const face = document.createElement('div');
        face.className = 'who';
        face.innerHTML = Face.of(s, rookie.id);
        face.append(headline);
        card.prepend(face);
        return 'rookie';
      }
    }
    if (page === 'fall' && !s.ps.now && s.ps.champ === 0)
      banner(card.querySelector('h2'), 'champion', Lg.show(s.G.names[0]) + ' · 우승');
    const awards = card.querySelector('dl.aw');
    if (awards) banner(awards.previousElementSibling, 'podium', awards.querySelector('dd')?.firstChild.textContent ?
      awards.querySelector('dt').textContent + ' · ' + awards.querySelector('dd').firstChild.textContent : '시즌 시상식');
    if (page === 'end') return s.ps.champ === 0 ? 'champion' : 'locker';
    return art;
  }
  function paint(s, pg) {
    const step = s?.step || 'title', page = pg || step;
    const paper = /^(rm:pr|pr:news)/.test(page), archive = /^(rb[ptl]|ppl|hs|wd)/.test(page);
    const goodbye = /^(final|num|fired)$/.test(page);
    const card = get('card');
    const art = events(s, page, card, scene(page, s?.se?.card?.k));
    players(s, page, card);
    parkPlans(card);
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
        row.querySelector('summary').prepend(crest(l));
        row.querySelector('summary + div')?.prepend(wardrobe(l));
      }
    }
    if (page === 'menu' || page.startsWith('ppl:')) {
      const club = page === 'menu' ? s.G.names[0] : s.G.names.find(n => Lg.city(n) === page.split(':')[1]);
      const letter = Face.letter(club);
      if (letter) {
        const heading=card.querySelector('h2');
        heading?.prepend(crest(letter));
        if(page.startsWith('ppl:')) heading?.after(wardrobe(letter));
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
    // Only change visible copy after binding the original team IDs and portrait assets.
    for(const root of [card,get('bar'),get('park')]){
      if(!root) continue;
      if(root.textContent.includes('목포')){
        const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
        for(let t=nodes.nextNode();t;t=nodes.nextNode())if(t.data.includes('목포'))t.data=ART.location(t.data);
      }
      for(const el of [root,...root.querySelectorAll('[aria-label*="목포"],[alt*="목포"],[title*="목포"]')]){
        for(const attr of ['aria-label','alt','title']){
          const label=el.getAttribute(attr);
          if(label?.includes('목포'))el.setAttribute(attr,ART.location(label));
        }
      }
    }
  }
  return {light, title, render, scene};
})();
