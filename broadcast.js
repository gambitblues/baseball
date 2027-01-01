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
    const venue = Lg.of(s.G.names[home ? 0 : op]);
    const weather = !fall && s.se.m === 3 && !venue.dome ? 'rain' : 'game';
    return {
      park: venue.park, turf: 'parks/' + venue.look + '-turf.webp', stadium: 'parks/' + venue.look + '-' + weather + '.webp',
      field: kit(defense), bat: kit(offense), host: kit(home ? 0 : op), dome: !!venue.dome,
      cuts: [[kit(defense), 'eyes'], [kit(offense), runner ? 'run' : 'batter'], [kit(attacking ? offense : defense), shot]],
      stamp: fall ? '가을야구' : Days.short(Days.game(s, q.d)),
      away: city(home ? op : 0), home: city(home ? 0 : op), score, close, tense,
      byline: [e.inn && e.inn + '회' + (offense === (home ? 0 : op) ? '말' : '초'), city(hero), player].filter(Boolean).join(' '),
      result
    };
  }
  let current, timer, frame = 0;
  const manual = () => matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  function cut(index) {
    clearTimeout(timer);
    const tv = get('tv'), button = get('again');
    frame = index;
    tv.dataset.shot = ['park','plate','duel','result'][index];
    button.textContent = index === 3 ? '다시 보기' : manual() ? '다음 장면' : '건너뛰기';
    if (index < 3 && !manual()) {
      const times = current.tense ? [1250,2350,1200] : [950,1850,750];
      timer = setTimeout(() => cut(index + 1), times[index]);
    }
  }
  function replay() {
    if (!current) return;
    cut(frame === 3 ? 0 : manual() ? frame + 1 : 3);
  }
  const pic = src => {
    const img = new Image();
    img.alt = '';
    img.src = src;
    return img;
  };
  const game = (kit, view) => pic('photos/game/' + kit + '-' + view + '.webp');
  function show(s, page) {
    const m = match(s, page), tv = get('tv'), clip = get('clip'), board = get('score');
    tv.hidden = board.hidden = !m;
    if (!m) {
      clearTimeout(timer);
      current = null;
      get('camera')?.remove();
      clip.replaceChildren();
      return;
    }
    if (JSON.stringify(current) === JSON.stringify(m)) return;
    clearTimeout(timer);
    current = m;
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
    const shots = m.cuts.map(pair => game(...pair));
    clip.replaceChildren(...shots, call);
    get('camera')?.remove();
    const camera = document.createElement('div');
    camera.id = 'camera';
    const park = pic(m.stadium), plate = game(m.bat, m.dome ? 'indoor' : 'plate'), field = game(m.field, 'field'), sign = game(m.host, 'field');
    sign.className = 'sign';
    const venue = document.createElement('b');
    venue.textContent = m.park;
    const duel = document.createElement('b');
    duel.textContent = m.byline;
    const turf = pic(m.turf);
    camera.append(park, plate, turf, field, sign, venue, duel);
    tv.prepend(camera);
    get('again').hidden = false;
    cut(manual() ? 3 : 0);
    if (!manual()) {
      clearTimeout(timer);
      // Don't spend the first cut waiting for cold images. Skip failed cameras.
      Promise.all([park,plate,turf,field,sign,...shots].map(img => img.decode())).then(() => {
        if (current === m && frame === 0) cut(0);
      }).catch(() => { if (current === m && frame === 0) cut(3); });
    }
  }
  return {match, show, replay};
})();
