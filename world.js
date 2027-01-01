// 세계의 리그들. 고교 200팀, NPB 12팀, AAA 30팀, MLB 30팀이 우리 리그와 같은 엔진으로 경기를 치르고 같은 칸에 기록을 남긴다.
// 선수는 (씨앗, 리그, 팀, 자리)로 언제든 다시 만들어진다. 그래서 세이브에는 아무것도 넣지 않는다. 리그를 옮긴 선수만 x로 알려 준다.
// 선수의 능력은 자기 리그 평균이 0이다. 우리 리그에 오면 pro만큼 더한다(docs/WORLD.md)
const World = (({rng, D}, Sim) => {
const g = Sim.gauss, H = (...a) => { let h = 0x811c9dc5; for (const v of a) { h = Math.imul(h ^ v + 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; } return h | 0; }, pick = (r, a) => a[r() * a.length | 0], W = t => t.split(' ');
const LG = {
  HS: {n: '고교', no: 1, teams: 200, env: {hr: -1.25, hit: .012, k: -.06, bb: .2}},
  FUT: {n: '2군', no: 5, teams: NT, games: 102, pro: -.95, env: {hr: -.05, hit: .01, k: .03, bb: .12}},
  NPB: {n: 'NPB', no: 2, teams: 12, games: 143, pro: .3, env: {hr: -.2, hit: -.022, k: .02, bb: -.24}},
  AAA: {n: 'AAA', no: 3, teams: 30, games: 150, pro: .25, env: {hr: .22, hit: .002, k: .17, bb: .12}},
  MLB: {n: 'MLB', no: 4, teams: 30, games: 162, pro: .95, env: {hr: .25, hit: -.02, k: .17, bb: -.1}}
};
// 고교 200팀. 큰 도시는 '서울 명덕고', 작은 도시는 '속초중앙고'처럼. 진짜 야구부가 있는 학교 이름은 피한다
const HSN = (() => {
  const big = {서울: 34, 인천: 11, 부산: 16, 대구: 12, 광주: 9, 대전: 8, 울산: 6, 수원: 7, 고양: 4, 용인: 5, 성남: 4, 안양: 3, 부천: 4, 창원: 5}, small = W('평택 화성 의정부 남양주 안산 이천 여주 포천 원주 춘천 강릉 속초 동해 청주 충주 제천 천안 아산 서산 공주 논산 당진 전주 익산 군산 정읍 남원 목포 여수 순천 나주 포항 구미 경주 안동 김천 영주 진주 김해 양산 거제 통영 밀양 제주 서귀포'),
    a = W('명덕 한영 대명 성일 문일 청산 동명 신명 영일 광명 경신 창명 보문 은성 세광 태성 금산 송림 화성 진명 숭문 동산 명성 대성 문성 경원 광덕 덕원 성덕 한성 신성 인덕 정명 영신 수성 해성 삼성 동원 대원 상문 양정 중산 남산 용문 청구 백운 금강 한강 오성 동화'), type = ['고', '고', '고', '고', '고', '공고', '고', '고', '상고', '고', '과학기술고', '고', '고'], sm = W('중앙 제일 공업 상업 동 서 남 북 명륜 영광'),
    real = new Set(W('한성 서울 성남 세광 동산 대성 광명 배명 경원 한영 숭문 동원 대원'));
  const out = [], good = a.filter(x => !real.has(x)); let i = 0; for (const [c, n] of Object.entries(big)) for (let k = 0; k < n; k++, i++) out.push([c, `${c} ${good[(i * 7 + (i / good.length | 0) * 3) % good.length]}${type[i * 5 % type.length]}`]);
  const ban = new Set(W('강릉고 원주고 청주고 군산상고 군산상업고 전주고 순천고 마산고 김해고 포항고 경주고 안동고 공주고 천안북일고 전주제일고 제주고 목포고 나주고 진주고 밀양고 용마고 춘천고 충주상업고 여주고 순천북고')); for (let k = 0; out.length < 200; k++) { const c = small[k % small.length], w = sm[(k % small.length * 3 + (k / small.length | 0)) % sm.length], n = `${c}${w}고`; if (!ban.has(n) && !out.some(o => o[1] === n)) out.push([c, n]); } const seen = new Set(); out.forEach((o, i) => { let j = i; while (seen.has(o[1])) o[1] = `${o[0]} ${good[j++ % good.length]}고`; seen.add(o[1]); });
  const order = [...Object.keys(big), ...small]; return out.slice(0, 200).sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0])).map(o => o[1]);
})();
const TEAMS = {
  NPB: '도쿄 유성,오사카 북소리,나고야 은어,요코하마 등불,히로시마 단풍,고베 물안개,후쿠오카 별똥별,삿포로 눈토끼,센다이 반딧불,지바 갈매기떼,사이타마 바람개비,교토 여우비'.split(','),
  MLB: '뉴욕 나이트트레인,보스턴 랜턴스,토론토 노스윈즈,볼티모어 하버라이츠,탬파 선더클라우즈,클리블랜드 아이언브리지스,디트로이트 피스톤핸즈,시카고 스카이라인스,캔자스시티 휘트필즈,미니애폴리스 아이스피셔스,휴스턴 로켓피시,시애틀 포그혼스,오클랜드 레드우즈,애너하임 오렌지그로브스,댈러스 론스타즈,애틀랜타 피치트리스,마이애미 허리케인스,필라델피아 벨링어스,워싱턴 모뉴먼츠,뉴저지 터널스,밀워키 배럴메이커스,세인트루이스 리버보츠,신시내티 스팀보츠,피츠버그 스틸워커스,내슈빌 기타스트링스,로스앤젤레스 스턴트맨,샌디에이고 펠리컨스,샌프란시스코 케이블카스,덴버 마일하이스,피닉스 선인장스'.split(','),
  AAA: '버펄로 스노플로스,우스터 등산객들,시러큐스 솔트마인스,노퍽 앵커스,더럼 토바코리브스,콜럼버스 크로니클스,톨레도 글라스블로어스,아이오와 콘메이즈,오마하 스토크야드스,로체스터 플라워시티스,슈거랜드 사탕수수스,터코마 레이니데이스,라스베이거스 네온사인스,솔트레이크시티 소금쟁이들,라운드록 석공들,그위넷 스트라이프드배스,잭슨빌 점보피시,앨런타운 아이언콜스,리치먼드 페리맨,스크랜턴 레일로더즈,그린빌 그린라이츠,멤피스 블루노츠,루이빌 배트메이커스,인디애나폴리스 레이스카스,샬럿 나이트가운스,오클라호마시티 더스트볼스,엘패소 치와와떼,새크라멘토 리버캐츠,앨버커키 열기구들,리노 에이스카즈'.split(',')
};
// 실제 구단 이름과 겹치는 것은 쓰지 않는다
Object.assign(TEAMS.AAA, {16: '잭슨빌 모래언덕들', 15: '그위넷 송어낚시꾼들', 19: '스크랜턴 탄광촌', 26: '엘패소 국경열차', 27: '새크라멘토 강둑길', 29: '리노 은광촌'});
Object.assign(TEAMS.MLB, {20: '밀워키 통장이들', 16: '마이애미 야자수들', 28: '덴버 구름다리', 23: '피츠버그 용접공들'}); Object.assign(TEAMS.NPB, {9: '지바 모래톱'});
const name = (lg, t) => lg === 'FUT' ? D.CLUBS[t] : lg === 'HS' ? HSN[t] : TEAMS[lg][t], short = (lg, t) => lg === 'HS' ? HSN[t].replace(/고$/, '') : name(lg, t).split(' ')[0];
const US1 = W('코디 브랜든 타일러 제이크 콜 헌터 오스틴 딜런 체이스 루크 메이슨 로건 개럿 트래비스 웨스 닉 에반 그레이슨 카슨 이선 블레인 데릭 커티스 더스틴 숀 브룩스 재러드 토비 그랜트 잭슨'), US2 = W('할러웨이 스토너 벡위드 램지어 코크런 펜들리 애쉬포드 로드웰 킨케이드 맥래넌 브레이든 해머슬리 클레이번 휘트콤 오스번 델란시 새비지 그리핀스 콜드웰 바넷슨 홀브룩 레딩거 팩스턴리 노우드 헤이스팅 먼슨 트렌트햄 웨이크필 스팅거 로즈웰 캘러웨이 버치필 하몬드 페어차일 섬머스 웹스턴 윈슬로 크로퍼드슨 델마스 퀸랜드');
const LA1 = W('후안 루이스 카를로스 호세 미겔 라파엘 에두아르도 안데르손 요르단 윌머 프란시스코 헤수스 다리엘 로베르토 알레한드로 세사르 엔리케 마리오 요엘 이스마엘'), LA2 = W('세데뇨 몬티엘 바르가스타 팔라시오 키뇨네스 루세나 오르테곤 비야레알 솔라노스 만사나레 카브랄레스 페랄타노 살세도 이바라 레이노사 몬테네그 과르디올 벨트레스 마르티넨 카스티요사 로살레다 아세베다 티헤리나 우르비나스');
const JP1 = W('사토자와 기타무라 미즈하라 오노데라 하야세 구로다이 나카조노 시라카와 도미오카 아사쿠라 이와타니 모리시타니 가와이시 하시구치 다카나시 유키무라 오가타니 사쿠마 이즈미다 노무라이 쓰키노 무라이시 가네시로 아마노 히라누마'), JP2 = W('하루토 유마 소타 렌 다이치 가이토 쇼마 료타 도모야 겐신 히로키 나오토 슌 이쓰키 고세이 마사토 류노스케 다쿠미 신고 유세이');
const TW = W('린위천 천쥔하오 황즈웨이 장청언 우젠밍 쉬자하오 차이웨이판 셰밍쉔 랴오위청 저우카이원 정하오팅 궈청루이'), AU = W('리엄 호손 잭 윌러비 쿠퍼 머리슨 미치 탤벗리 앵거스 피트먼 라클런 버크셔');
const POS = Sim.POS, IF = ['1루수', '2루수', '3루수', '유격수'], off = {포수: -.2, '1루수': .4, 유격수: -.3, '2루수': -.3, 지명타자: .4};
// 프로는 팀마다 25명. 자리마다 사람이 오고, 나이 들고, 떠난다
const SLOT = [...POS.map(p => [p, 0]), ['포수', -.55], ['내야수', -.5], ['외야수', -.5], ['내야수', -.6], ...[.5, .3, .1, -.1, -.35].map(q => ['선발투수', q]), ...[.5, .3, .15, 0, -.15, -.3, -.45].map((q, i) => [i ? '불펜투수' : '마무리투수', q])];
const body = (r, P, pos, q, sd) => P ? {k: q + g(r) * sd, b: q + g(r) * sd, p: q + g(r) * sd * .9, h: q * .7 + g(r) * sd * .8, st: pos === '선발투수' ? 15.2 + g(r) * .7 : 3} : {k: q + g(r) * sd, b: q + g(r) * sd, p: q + g(r) * sd * 1.1 + (off[pos] || 0), h: q * .8 + g(r) * sd * .9, s: g(r) * .7 + (['유격수', '중견수', '2루수'].includes(pos) ? .5 : pos === '포수' ? -.8 : 0), d: q * .5 + g(r) * sd};
const bend = a => a < 27 ? -(27 - a) * .07 : a > 31 ? -(a - 31) * .1 : 0;             // 나이에 따라 오르내린다
function who(r, lg, y) {
  if (lg === 'FUT') return [Sim.kname(r, y - 23), '한국']; const u = r(); if (lg === 'NPB') return u < .05 ? [pick(r, TW), '대만'] : u < .17 ? [`${pick(r, US1)} ${pick(r, US2)}`, '미국'] : [`${pick(r, JP1)} ${pick(r, JP2)}`, '일본'];
  if (u < .62) return [`${pick(r, US1)} ${pick(r, US2)}`, r() < .93 ? '미국' : '캐나다']; if (u < .64) { const i = (r() * 6 | 0) * 2; return [`${AU[i]} ${AU[i + 1]}`, '호주']; } if (u < .655) return [pick(r, TW), '대만']; if (u < .67) return [`${pick(r, JP1)} ${pick(r, JP2)}`, '일본'];
  return [`${pick(r, LA1)} ${pick(r, LA2)}`, pick(r, ['도미니카', '도미니카', '도미니카', '베네수엘라', '베네수엘라', '쿠바', '푸에르토리코', '멕시코'])];
}
function man(seed, lg, t, i, y, x) {
  const L = LG[lg], r0 = rng(H(seed, L.no, t, i)), [pos, dq] = SLOT[i], P = i > 12; let from = Y0 - 15 + (r0() * 5 | 0), gen = 0, span = 0;
  for (; ; gen++) { span = 2 + (r0() * (lg === 'AAA' ? 4 : lg === 'FUT' ? 3 : 7) | 0); if (y < from + span) break; from += span; }
  let id = `${lg}${t}-${i}-${gen}`, salt = 0; while (x && x.out && x.out[id] <= y) { salt++; id = `${lg}${t}-${i}-${gen}s${salt}`; }
  const r = rng(H(seed, L.no, t, i, gen, salt, 77)), a0 = (lg === 'NPB' || lg === 'FUT' ? 20 : lg === 'AAA' ? 23 : 24) + (r() * 6 | 0), [n, nat] = who(r, lg, from), q = dq * .9 + g(r) * .42 + (lg === 'NPB' && nat === '미국' ? .35 : 0) + (rng(H(seed, L.no, t, y))() - .5) * .3, age = a0 + y - from, b = body(r, P, pos, q, .42), ry = rng(H(seed, L.no, t, i, gen, salt, y)), d = bend(age) + .12 + g(ry) * .14;
  for (const k of ['k', 'b', 'p', 'h']) b[k] += d; return {id, n, nat, pos, age, t, lg, r: b, x: Sim.zero(P), z: Sim.style(r, pos, P)};
}
// 고교는 팀마다 열여덟 명. 한 학년에 여섯. 재능은 대부분 비슷하고 아주 드물게 튀어나온 아이가 있다
const HPOS = ['선발투수', '유격수', '중견수', '불펜투수', '포수', '1루수', '선발투수', '3루수', '우익수', '불펜투수', '내야수', '지명타자', '선발투수', '2루수', '좌익수', '불펜투수', '외야수', '포수'];
function kid(seed, t, i, y) {
  const c = y - ((y + 300 - (i + (i / 3 | 0)) % 3) % 3), pos0 = HPOS[i % 18], r = rng(H(seed, 1, t, i, c)), gr = y - c + 1, P = /투수/.test(pos0), u = r(), fame = rng(H(seed, 1, t, 5))(), gift = -.35 + g(r) * .5 + (fame ** 3) * .8 + (u < .05 ? .6 + r() * 1.5 : 0), b = body(r, P, pos0, 0, .3), grown = (gr - 3) * .4 + g(rng(H(seed, 1, t, i, y))) * .1;
  for (const k of ['k', 'b', 'p', 'h']) b[k] = (b[k] + gift + grown) * (P ? 1.05 : 1.75); if (!P) { b.d = gift * .5 + g(r) * .4; b.s += gift * .2; } else b.st = pos0 === '선발투수' ? 15 : 7;
  // gift는 지금 잘하는 정도, pt는 프로에서 어디까지 클지. 둘은 닮았지만 같지 않다
  return {id: `HS${t}-${i}-${c}`, n: Sim.kname(r, y - 15 - gr), nat: '한국', pos: pos0 === '내야수' ? '2루수' : pos0 === '외야수' ? '좌익수' : pos0, slot: pos0, age: 16 + gr, gr, t, lg: 'HS', r: b, gift, pt: -1.05 + gift * .72 + g(r) * .62, x: Sim.zero(P), z: Sim.style(r, pos0, P)};
}
function build(seed, lg, y, x) {
  const L = LG[lg], ps = {}, teams = [], wx = Sim.weather(H(seed, L.no), y - Y0 + 1), rp = rng(H(seed, L.no, 9)), park = Array.from({length: L.teams}, () => lg === 'HS' ? 1 : .85 + rp() * .3);
  for (let t = 0; t < L.teams; t++) {
    const T = {bat: {}, bench: [], sp: [], rp: [], w: 0, l: 0, d: 0, log: []};
    if (lg === 'HS') {
      const a = HPOS.map((_, i) => kid(seed, t, i, y)), lv = p => Sim.lvl(p), left = new Set(a.filter(p => !/투수/.test(p.pos))), arms = a.filter(p => /투수/.test(p.pos)).sort((p, q) => lv(q) - lv(p)); a.forEach(p => ps[p.id] = p);
      for (const pos of ['포수', '유격수', '중견수', '3루수', '2루수', '1루수', '우익수', '좌익수', '지명타자']) { const c = [...left].filter(p => p.pos === pos || p.slot === '내야수' && IF.includes(pos) || p.slot === '외야수' && /익수|견수/.test(pos)).sort((p, q) => lv(q) - lv(p))[0] || [...left].sort((p, q) => lv(q) - lv(p))[0]; left.delete(c); T.bat[pos] = c.id; }
      T.bench = [...left].map(p => { if (p.pos !== '포수') p.pos = /익수|견수/.test(p.pos) ? '외야수' : '내야수'; return p.id; }); T.sp = arms.slice(0, 3).map(p => (p.pos = '선발투수', p.r.st = 16, p.id)); T.rp = arms.slice(3).map(p => (p.pos = '불펜투수', p.r.st = 7, p.id));
    } else if (x && x.farm && x.farm.some(q => q.t === t)) {                                  // 2군은 진짜 명단이 먼저 들어가고 빈자리만 채운다
      const a = x.farm.filter(q => q.t === t).map(q => { const r = {...q.r}; for (const k of ['k', 'b', 'p', 'h']) r[k] -= L.pro; return {...q, r, lg, real: 1, x: Sim.zero('st' in r)}; }), P = p => 'st' in p.r, lv = (p, q) => Sim.lvl(q) - Sim.lvl(p), use = new Set(), fit = (p, pos) => p.pos === pos || pos === '지명타자' && p.pos !== '포수' || IF.includes(pos) && (IF.includes(p.pos) || p.pos === '내야수') || /익수|견수/.test(pos) && /익수|견수|외야/.test(p.pos);
      const get = (i, ok) => { const p = a.filter(p => !use.has(p) && ok(p)).sort(lv)[0]; if (p) { use.add(p); ps[p.id] = p; return p.id; } const m = man(seed, lg, t, i, y, x); ps[m.id] = m; return m.id; };
      for (const pos of ['포수', '유격수', '중견수', '3루수', '2루수', '1루수', '우익수', '좌익수', '지명타자']) T.bat[pos] = get(POS.indexOf(pos), p => !P(p) && fit(p, pos));
      for (let i = 9; i < 13; i++) T.bench.push(get(i, p => !P(p) && (i === 9 ? p.pos === '포수' : p.pos !== '포수'))); T.bench.forEach(id => { const p = ps[id]; p.slot = p.pos; if (p.pos !== '포수') p.pos = /익수|견수|외야/.test(p.pos) ? '외야수' : '내야수'; });
      for (let i = 13; i < 18; i++) { const id = get(i, p => P(p) && p.pos === '선발투수'); ps[id].r.st = Math.max(ps[id].r.st, 13); T.sp.push(id); } for (let i = 18; i < 25; i++) { const id = get(i, P); ps[id].r.st = Math.min(ps[id].r.st, 4); T.rp.push(id); } a.forEach(p => { if (ps[p.id]) return; ps[p.id] = p; if (P(p)) { p.r.st = Math.min(p.r.st, 6); T.rp.push(p.id); } else { p.slot = p.pos; if (p.pos !== '포수') p.pos = /익수|견수|외야/.test(p.pos) ? '외야수' : '내야수'; T.bench.push(p.id); } });
    } else SLOT.forEach(([pos], i) => { let p = x && x.in && x.in.find(q => q.ab.lg === lg && q.ab.t === t && q.ab.i === i); if (p) { const d = L.pro, r = {...p.r}; for (const k of ['k', 'b', 'p', 'h']) r[k] -= d; p = {...p, r, t, lg, nat: '한국', x: Sim.zero('st' in p.r)}; } else p = man(seed, lg, t, i, y, x); ps[p.id] = p; i < 9 ? T.bat[pos] = p.id : i < 13 ? T.bench.push(p.id) : i < 18 ? T.sp.push(p.id) : T.rp.push(p.id); });
    teams.push(T);
  }
  const e = L.env; return {world: 1, lg, y, ps, teams, park, day: 0, seed: H(seed, L.no, y), env: {hr: wx.hr + e.hr, hit: wx.hit + e.hit, k: wx.k + e.k, bb: e.bb}, names: teams.map((_, t) => name(lg, t)), cups: []};
}
// 원형으로 돌려 짝을 짓는다
function pairs(n, k) { const o = [0, ...Array.from({length: n - 1}, (_, i) => (i + k) % (n - 1) + 1)], a = []; for (let i = 0; i < n / 2; i++) a.push(k % 2 ? [o[i], o[n - 1 - i]] : [o[n - 1 - i], o[i]]); return a; }
const CUP = ['무궁화기', '소나무기', '한가람기', '가을볕기'];
function play(G, to) {
  const n = G.teams.length;
  if (G.lg !== 'HS') { const N = Math.min(to ?? 999, LG[G.lg].games); for (; G.day < N; G.day++) { const k = G.day / 3 | 0, fl = (k / (n - 1) | 0) % 2; const r = rng(H(G.seed, G.day)); if (G.lg === 'FUT') G.teams.forEach(T => { T.bench.push(T.bench.shift()); T.rp.push(T.rp.shift()); }); for (const [a, b] of pairs(n, k % (n - 1))) Sim.game(G, fl ? b : a, fl ? a : b, r, {last: G.lg === 'NPB' ? 12 : G.lg === 'FUT' ? 10 : 40}); } return G; }
  const r = rng(G.seed);
  // 고교: 권역 열 팀씩 주말리그 18경기, 그다음 64팀이 나가는 전국대회 네 번. 많이 이긴 팀은 40경기쯤 한다
  for (let d = 0; d < 18; d++, G.day += 3) for (let z = 0; z < 20; z++) for (const [a, b] of pairs(10, d % 9)) Sim.game(G, z * 10 + (d > 8 ? b : a), z * 10 + (d > 8 ? a : b), r, {sp: [d, d]});
  G.teams.forEach(T => T.lg = [T.w, T.l, T.d]); const pct = t => { const T = G.teams[t]; return (T.lg[0] + T.lg[2] / 2) / 18; };
  for (let c = 0; c < 4; c++) {
    const reg = Array.from({length: 20}, (_, z) => Array.from({length: 10}, (_, i) => z * 10 + i).sort((a, b) => pct(b) - pct(a))), rest = reg.flatMap(a => a.slice(3)), extra = rest.map(t => [pct(t) + r() * .6, t]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(a => a[1]); let rd = 0, on = [...reg.flatMap(a => a.slice(0, 3)), ...extra].map(t => [r(), t]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    while (on.length > 1) { const nx = []; for (let i = 0; i < on.length; i += 2) { const q = Sim.game(G, on[i], on[i + 1], r, {last: 15, sp: [rd, rd]}); nx.push(q.sc[1] === q.sc[0] ? on[i + (r() < .5 ? 0 : 1)] : q.sc[1] > q.sc[0] ? on[i] : on[i + 1]); } on = nx; G.day += 2; rd++; } G.cups.push([CUP[c], on[0]]); G.day += 4;
  }
  return G;
}
const keep = new Map();
function season(seed, lg, y, x) {
  if (x) x = {out: Object.fromEntries(Object.entries(x.out || {}).filter(([k, v]) => v <= y && k.startsWith(lg))), in: (x.in || []).filter(p => p.ab.lg === lg && p.ab.y <= y)};       // 그해, 그 리그에 상관있는 것만
  const key = [seed, lg, y, x ? Object.keys(x.out).join() + x.in.map(p => p.id + p.ab.t).join() : ''].join('|'); if (!keep.has(key)) { if (keep.size > 9) keep.delete(keep.keys().next().value); keep.set(key, play(build(seed, lg, y, x))); } return keep.get(key);
}
// 지명을 기다리는 3학년. 스카우트의 순위표는 성적과 몸을 함께 보지만 늘 맞지는 않는다
function board(seed, y) { const G = season(seed, 'HS', y); return Object.values(G.ps).filter(p => p.gr === 3 && ('O' in p.x ? p.x.O >= 54 : p.x.PA >= 45)).map(p => { const r = rng(H(seed, y, p.t, p.id.length, +p.id.split('-')[1])), P = 'O' in p.x; return {p, v: p.gift * .5 + p.pt * .5 + g(r) * .25 + Math.max(-.6, Math.min(.6, P ? (2.6 - Sim.era(p.x)) * .3 : (Sim.ops(p.x) - .95) * 1.9))}; }).sort((a, b) => b.v - a.v).slice(0, 260).map(a => Object.assign(a.p, {v: a.v})); }
// 야구부 서른 명. 경기에는 열여덟 명이 나온다
function school(seed, t, y) { return Array.from({length: 30}, (_, i) => { const p = kid(seed, t, i, y); return i < 18 ? p : {...p, sub: 1}; }); }
return {school, LG, season, board, build, play, man, kid, name, short, H};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, D}, typeof module !== 'undefined' ? require('./sim.js') : Sim);
if (typeof module !== 'undefined') module.exports = World;
