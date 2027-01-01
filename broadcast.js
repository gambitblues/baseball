// Reuse the highlight chosen by Year. Clip suffixes describe our role, not the venue.
const Broadcast = (() => {
  const get = id => document.getElementById(id);
  const plays = {
    hr:['homer','홈런'], k:['miss','헛스윙 삼진'], bk:['block','만루 블로킹'],
    sv:['pitch','세이브'], sp:['pitch','선발 호투'], cs:['throw','도루 저지'],
    sb:['slide','도루 성공'], e:['error','송구 실책'], dp:['double','병살타'],
    go:['dive','다이빙 캐치'], pitch:['pitch','마운드 승부']
  };
  const legacy = {hr:'hr', k:'pitch', block:'bk', steal:'cs', safe:'sb', err:'e', dp:'dp', out:'go'};
  function match(s, page) {
    if (!s || page || (s.tab || 'now') !== 'now') return;
    const fall = s.step === 'fall', ps = s.ps;
    const q = fall ? (ps.live ? ps.today : ps.last)?.scene :
      s.step === 'month' ? s.se.scene : s.step === 'day' ? s.se.today : null;
    if (!q?.clip) return;
    const day = fall ? ps.today : s.step === 'day' ? q : null;
    const row = !fall && s.G.teams[0].log.find(r => r[0] === q.d);
    const e = q.play || (!fall && s.se.evs?.find(x => x.d === q.d && Year.CLIP(x) === q.clip)) || {};
    const op = e.op ?? (day ? day.h || day.a : fall ? ps.last.op : row?.[1]);
    const home = e.home ?? (day ? day.h === 0 : row?.[2]);
    const final = e.fin || (row && row.slice(3,5));
    const score = final ? (home ? [final[1],final[0]] : final) : day?.sc;
    if (!op || !score) return;
    const [code, side] = q.clip.split('-');
    const defense = side === 'h' ? 0 : op, offense = defense ? 0 : op;
    const type = e.t || legacy[code];
    const [shot, label] = plays[type];
    const runner = type === 'cs' || type === 'sb';
    const attacking = ['hr','sb','k'].includes(type);
    const hero = type === 'k' ? defense : attacking ? offense : defense;
    const city = team => Lg.show(Lg.city(s.G.names[team]));
    const kit = team => Face.letter(s.G.names[team]);
    const player = s.G.ps[['cs','bk'].includes(type) ? e.c : e.id]?.n;
    const prefix = e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : '';
    const result = prefix + (type === 'hr' && e.n === 4 ? '만루 홈런' : e.cg ? '완투' : label);
    const close = Math.abs(score[0] - score[1]) <= 1;
    const tense = !!(prefix || e.full || e.n === 4 && type === 'hr' || close && (fall || e.inn >= 7 || type === 'sv'));
    return {
      cuts: [[kit(defense), 'eyes'], [kit(offense), runner ? 'run' : 'batter'], [kit(attacking ? offense : defense), shot]],
      stamp: fall ? '가을야구' : Days.short(Days.game(s, q.d)),
      away: city(home ? op : 0), home: city(home ? 0 : op), score, close, tense,
      byline: [e.inn && e.inn + '회' + (offense === (home ? 0 : op) ? '말' : '초'), city(hero), player].filter(Boolean).join(' '),
      result
    };
  }
  let current;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function replay() {
    const clip = get('clip'), button = get('again');
    if (calm() || !clip.animate) {
      button.textContent = clip.classList.toggle('solo') ? '전체 컷' : '크게 보기';
      return;
    }
    clip.classList.remove('solo');
    button.textContent = '다시 보기';
    const beat = clip.classList.contains('tense') ? 290 : 145;
    [...clip.children].forEach((el, i) => {
      el.getAnimations().forEach(a => a.cancel());
      el.animate([{opacity:0},{opacity:1}], {delay:i * beat, duration:105, fill:'backwards'});
    });
  }
  function show(s, page) {
    const m = match(s, page), tv = get('tv'), clip = get('clip'), board = get('score');
    tv.hidden = board.hidden = !m;
    if (!m) { current = null; clip.replaceChildren(); return; }
    const key = JSON.stringify(m);
    if (current === key) return;
    current = key;
    board.classList.toggle('close', m.close);
    board.replaceChildren(...[m.stamp + ' 종료', m.away, m.score.join(' : '), m.home].map(value => {
      const span = document.createElement('span');
      span.textContent = value;
      return span;
    }));
    clip.className = m.tense ? 'tense' : '';
    const call = document.createElement('div');
    call.className = 'call';
    for (const value of [m.byline, m.result]) {
      const line = document.createElement('b');
      line.textContent = value;
      call.append(line);
    }
    clip.replaceChildren(...m.cuts.map(([kit, shot]) => {
      const img = new Image();
      img.alt = '';
      img.src = 'photos/game/' + kit + '-' + shot + '.webp';
      return img;
    }), call);
    get('again').hidden = false;
    get('again').textContent = calm() ? '크게 보기' : '다시 보기';
    if (!Panels.light()) Promise.all([...clip.querySelectorAll('img')].map(i => i.decode()))
      .then(() => { if (current === key && !calm()) replay(); }).catch(() => {});
  }
  return {match, show, replay};
})();
