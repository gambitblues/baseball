// 시즌 엔진. 한 해 1,152경기를 타석마다 계산한다. 화면과 상관없고, 씨앗과 선택이 같으면 같은 시즌이 나온다.
// 능력은 리그 평균이 0, 1이면 리그에서 손꼽히는 수준. 타자 k 삼진 덜 당함 · b 볼넷 · p 장타 · h 타구질 · s 발 · d 수비, 투수 k 탈삼진 · b 제구 · p 피홈런 억제 · h 맞혀 잡기 · st 한 경기 아웃
const Sim = (({rng, D}) => {
const BASE = {k: .195, bb: .092, hbp: .012, hr: .0228, hit: .3105};   // 타석당. 리그 평균이 여기서 나온다(docs/SEASON.md)
const LG = () => typeof module !== 'undefined' ? require('./league.js') : globalThis.__lg, SOUL = () => typeof module !== 'undefined' ? require('./soul.js') : globalThis.__soul;
const logit = p => Math.log(p / (1 - p)), inv = x => 1 / (1 + Math.exp(-x)), LK = logit(BASE.k), LB = logit(BASE.bb), LH = logit(BASE.hr);
const B = 'G PA AB H D T HR RBI R BB K SB CS E GDP OA'.split(' '), P = 'G GS W L SV HD BS O H R ER HR BB K QS'.split(' ');
const zero = pit => Object.fromEntries((pit ? P : B).map(k => [k, 0]));
// 성은 실제로 많은 순서대로 자주, 이름은 태어난 때에 맞춰. 나이 든 코치와 열아홉 살 신인의 이름이 다르게 들린다
const SUR = Object.entries({김: 215, 이: 147, 박: 84, 최: 47, 정: 43, 강: 23, 조: 21, 윤: 20, 장: 20, 임: 17, 한: 15, 오: 15, 서: 15, 신: 15, 권: 14, 황: 14, 안: 14, 송: 14, 전: 11, 홍: 11, 류: 6, 유: 9, 고: 9, 문: 9, 양: 9, 손: 9, 배: 8, 백: 8, 허: 7, 남: 6, 심: 5, 노: 5, 하: 5, 곽: 4, 성: 4, 차: 4, 주: 4, 우: 4, 구: 4, 나: 3, 민: 3, 진: 3, 지: 3, 엄: 3, 채: 3, 원: 3, 천: 2, 방: 2, 공: 2, 현: 2, 함: 2, 변: 2, 염: 1, 여: 1, 추: 1, 도: 1, 석: 1, 선: 1, 설: 1, 마: 1, 길: 1, 연: 1, 위: 1, 표: 1, 명: 1, 기: 1, 반: 1, 왕: 1, 금: 1, 옥: 1, 육: 1, 맹: 1, 제갈: 1, 남궁: 1, 선우: 1, 황보: 1, 독고: .5}), SURN = SUR.reduce((a, x) => a + x[1], 0);
const BORN = [
 [1966, '영수 영호 영철 정수 성수 광수 병철 상철 종수 영식 정식 경호 성호 진호 재호 동호 기호 상호 종호 태호 용호 영길 만수 철수 순철 해영 인식 응용 재박 성근 영덕 용수 창호 덕수 병호 춘식 광호 종범 갑용 정태 태영 광석 명수 봉수 학수 흥식 한수 종철 기태 상군 인호'],
 [1976, '성호 정훈 상훈 재훈 동훈 영훈 지훈 상현 정현 재현 성훈 정호 준호 진우 정우 승호 재석 원석 형석 병규 태균 종국 민호 경수 상민 재민 성민 동민 영민 석민 태원 정민 종훈 진영 태훈 창민 승엽 경민 대현 용준 진욱 기훈 승환 재욱 종욱 상욱 동욱 민재 시진 한준 범석 호준 원상 강민'],
 [1986, '지훈 성민 현우 준호 민수 정훈 진우 상현 동현 재현 승현 성현 준영 민호 승우 민우 지환 태훈 정우 성우 재우 동우 영우 준혁 상혁 재혁 성혁 종혁 민혁 기혁 정환 주환 재환 승환 광현 종현 대호 현진 태양 건창 용규 근우 주찬 해민 경민 의지 재원 형우 현수 희섭 범호 석환 재균 치홍 원준 우람 성범 병헌 창용'],
 [1996, '민재 준영 성현 지훈 현수 동현 준혁 민혁 태현 승민 재민 영민 우진 민우 지원 상민 정민 준형 재형 태형 진형 건희 태희 동희 찬희 민성 지성 우성 재성 태성 진성 민규 준규 동규 현규 승규 하성 정후 백호 시환 혜성 영표 상수 태인 창모 원태 주원 도영 지강 재윤 해성 강현 의리 기중 석류 세웅 진혁 승원 상우 태경 준용 호연 범준 우준 경원'],
 [2009, '민준 서준 예준 준서 도현 현준 건우 우진 지호 민성 지훈 승현 준혁 시우 윤호 승우 태윤 민재 지환 은성 시후 준우 유찬 진우 지후 성민 현우 민규 동현 재민 태민 한결 도영 서진 주원 정우 재윤 태현 찬우 승민 성빈 은찬 재원 준호 연우 동하 태훈 상준 우현 시윤 건호 지완 민찬 성준 강민 영재 정현 승준 현서 원준 재혁 태양 한별 하늘 세현 도훈 규민 동윤 찬영 기범'],
 [2099, '도윤 하준 시우 서준 은우 이안 지호 선우 유준 로운 이준 도현 지안 준우 수호 하진 연우 윤우 시윤 은호 유찬 이든 우주 태오 라온 해온 지율 하율 도하 서진 태윤 주안 시온 이현 재이 건 율 온유 다온 승우 현우 지후 준서 예준 민준 우진 주원 지환 태민 은찬 정우 한결 로이 세온 이한 도율 시후 윤호 하람 찬유 리온 루한 서율']
].map(([y, t]) => [y, t.split(' ')]);
// 진짜 선수의 이름이 우연히 나오면 다시 뽑는다
const REAL = new Set('이정후 류현진 김하성 김광현 양현종 이대호 박병호 최정 최형우 김현수 강백호 이승엽 박찬호 추신수 오승환 손아섭 나성범 안우진 김도영 문동주 원태인 고영표 박건우 허경민 양의지 강민호 김재환 오지환 박해민 정수빈 구자욱 노시환 김혜성 이의리 김택연 정우주 박준현 정현우 김서현 윤석민 이종범 선동열 최동원 이순철 김기태 양준혁 이병규 박용택 김태균 정근우 이용규 이범호 최희섭 서재응 봉중근 김병현 홍성흔 이택근 박석민 황재균 전준우 안치홍 김선빈 박찬호 최원준 소형준 배정대 김민혁 송성문 이주형 최지훈 박성한 조병현 김건우 오원석 문승원 박종훈 노경은 고우석 정우영 문보경 홍창기 신민재 이재현 김영웅 김지찬 배찬승 윤동희 고승민 나승엽 황성빈 곽빈 이영하 박치국 김윤식 이민호 임찬규 손주영 최원태 이승현 김재윤 백정현 김주원 박민우 신민혁 구창모 류진욱 이용찬 손동현 박영현 이강철 김경문 염경엽 이숭용 박진만 이호준 홍원기 김태형 조성환 김원형 설종진 정민철 송진우 구대성 장종훈'.split(' '));
const kname = (r, born) => { for (;;) { const n = kn1(r, born); if (!REAL.has(n)) return n; } }, kn1 = (r, born) => { let u = r() * SURN, f = '김'; for (const [k, n] of SUR) if ((u -= n) < 0) { f = k; break; } const b = born + (r() - .5) * 7, a = (BORN.find(x => b <= x[0]) || BORN.at(-1))[1]; return f + a[r() * a.length | 0]; };
const POS = '포수 1루수 2루수 3루수 유격수 좌익수 중견수 우익수 지명타자'.split(' ');
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); }
// 선수의 결 z. 타자 [거포(+)와 교타자(-), 공을 고르는 정도, 쉬는 날], 투수 [구위, 거친 정도, 거르는 날]. 실력(lvl)은 그대로 두고 생김새만 가른다. 폭은 docs/DATA.md
const Z0 = [0, 0, .06], style = (r, pos, P) => [gauss(r) + (P ? 0 : {'1루수': .5, 지명타자: .6, 좌익수: .3, 우익수: .3, 유격수: -.5, '2루수': -.5, 중견수: -.4}[pos] || 0), gauss(r), r()];
// 해마다 공과 구장이 조금씩 달라진다. 평균으로 되돌아오려는 힘이 있어 멀리 가지 않는다
function weather(seed, y) { let hr = 0, hit = 0, k = 0; for (let i = -6; i <= y; i++) { const r = rng(seed * 7 + i * 6131 + 99 | 0), a = gauss(r); hr = hr * .55 + a * .12; hit = hit * .45 + a * .0022 + gauss(r) * .0028; k = k * .7 + gauss(r) * .03; } return {hr, hit, k}; }
const TOPHR = 1.45, ceil = x => x > 0 ? TOPHR * (1 - Math.exp(-x / TOPHR)) : x;       // 홈런은 못 치는 쪽으로는 끝이 없고 잘 치는 쪽에는 천장이 있다
const NO = {bat: 0, pit: 0, def: 0, run: 0, tac: 0};                 // 코치진의 몫(club.js crew)
const TC = {steal: 1, leash: 0};                                       // 감독의 야구(style.js)
const lvl = o => 'st' in o.r ? (o.r.k + o.r.b + o.r.p + o.r.h) / 4 : (o.r.k * .3 + o.r.b * .3 + o.r.p * .5 + o.r.h * .5) / 1.2 + o.r.d * ({포수: .3, 유격수: .3, 중견수: .25, '2루수': .22}[o.pos] || .12);
const order = T => { const a = POS.map(p => T.bat[p]); return a; };
const obp = o => o.r.k * .3 + o.r.b * .5 + o.r.h * .5 + o.r.s * .1, slg = o => o.r.p + o.r.h * .5 + o.r.k * .2;
const off = (p, pos) => Math.max(.02, Math.min(.6, (pos === '포수' ? .43 : .42) + ((p.z || Z0)[2] - .5) * .6 - lvl(p) * .07));
function lineup(G, T, r) {
  const sub = new Set(), L = POS.map(pos => { let id = T.bat[pos]; if (G.ps[id].sus > G.day || r() < off(G.ps[id], pos)) { const alt = T.bench.find(b => !G.ps[b].dl && !(G.ps[b].sus > G.day) && !sub.has(b) && (pos === '포수' ? G.ps[b].pos === '포수' : G.ps[b].pos !== '포수' && (G.ps[b].pos === '내야수') === ['1루수', '2루수', '3루수', '유격수'].includes(pos))); if (alt) { id = alt; sub.add(alt); } } return {id, pos, o: G.ps[id], pen: G.ps[id].np && !G.world ? (globalThis.__found ? globalThis.__found.cost(G.ps[id], pos) : 0) : 0}; });
  const s = [...L].sort((a, b) => slg(b.o) + obp(b.o) * .6 - slg(a.o) - obp(a.o) * .6), core = s.slice(0, 3), rest = s.slice(3).sort((a, b) => obp(b.o) - obp(a.o));
  return {all: L, seq: [rest[0], rest[1], core[1], core[0], core[2], ...rest.slice(2)], at: Object.fromEntries(L.map(x => [x.pos, x]))};
}
// 쉬는 사람이 없을 때의 타순. 경기에서 쓰는 것과 같은 규칙이다
const batting = (G, t) => lineup(G, G.teams[t], () => 1).seq.map(x => ({p: x.o, pos: x.pos}));
// 한 경기. h 홈, a 원정. 우리 경기면 기억할 만한 순간을 적는다
// 안타에 주자가 한 베이스 더 가는 비율: 단타에 1루에서 3루, 단타에 2루에서 홈, 2루타에 1루에서 홈. 2사면 공이 맞자마자 뛴다
const MORE = (n, i, out) => n === 1 ? i === 0 ? .27 : out === 2 ? .82 : .5 : out === 2 ? .53 : .34;
// ── 피로 ── 던진 공의 수가 쌓이고 날마다 풀린다. 0이면 쌩쌩하고 1이면 쉬어야 한다
const load = (p, day) => p && p.fl ? p.fl[0] * Math.pow(.6, Math.max(0, day - p.fl[1])) : 0, tired = (p, day) => Math.max(0, Math.min(1, (load(p, day) - 12 - 3.5 * stam(p)) / 22));
// 던지는 손과 치는 쪽: R 오른쪽, L 왼쪽, S 양쪽. 포수와 2루수, 3루수, 유격수는 반드시 오른손으로 던지고 1루수는 왼손도 된다(기획자). 한 번 정하면 그 사람에게 남는다
const INF_ = /포수|2루|3루|유격/, hands = p => { const must = INF_.test(p.np || '') || INF_.test(p.pos || ''), inn = must || /내야/.test(p.np || p.pos || ''); if (p.hd) return p.hd[0] === 'L' && must ? p.hd = 'RL' : p.hd; let h = 2166136261; for (const c of String(p.n) + 'hand') h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; const u = (h >>> 0) / 4294967296, v = (Math.imul(h, 0xc2b2ae35) >>> 0) / 4294967296; return p.hd = 'st' in (p.r || {}) || /투수/.test(p.pos || '') ? u < .27 ? 'LL' : v < .09 ? 'RL' : 'RR' : !inn && u < .27 ? 'LL' : v < .33 ? 'RL' : v < .345 ? 'RS' : 'RR'; };
const HAND = {RR: '우투우타', RL: '우투좌타', LL: '좌투좌타', RS: '우투양타'};
// 손만 보면 같은 손끼리는 투수가, 다른 손이면 타자가 조금 낫다. 하지만 던지는 공에 따라 뒤집히기도 한다(found.js의 split). 모두 더하면 0이다
const side = (o, p) => { const b = hands(o)[1], t = hands(p)[0], q = FND().split(p); return b === t ? (b === 'L' ? -.17 : -.06) + .003 - q[1] : (b === 'L' ? .09 : .1) + .003 - q[0]; };
// 스태미너: 사람마다 타고난다(평균 0, 대략 -2에서 2). 선발은 더 오래 던지고, 불펜은 이어 던져도 덜 지친다
const stams = new WeakMap(), stam = p => { if (!p || !p.r || p.r.st === undefined) return 0; let v = stams.get(p); if (v === undefined) { const u = k => { let h = k * 7919 + 17; for (const c of String(p.n)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); for (const z of p.z || []) h = Math.imul(h ^ Math.round(z * 50), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }; v = Math.round((u(1) + u(2) + u(3) - 1.5) * 200) / 100; stams.set(p, v); } return v; };
// ── WPA ── 타석 앞뒤로 이길 확률이 얼마나 바뀌었나. 타자가 얻은 만큼 투수가 잃는다. 실책이면 투수 대신 그 야수가 잃는다
const FND = () => typeof module !== 'undefined' ? require('./found.js') : globalThis.__found || Found;
const SHP = () => typeof module !== 'undefined' ? require('./shape.js') : globalThis.__shape;
const WE = () => typeof module !== 'undefined' ? require('./we.js') : globalThis.__we;
function credit(G, pb, end) {
  const W = WE(), fin = end[1] > end[0] ? 1 : end[1] < end[0] ? 0 : .5, last = pb.reduce((m, x, i) => x.length > 8 ? i : m, -1); let sa = 0, sh = 0;
  const add = (id, v) => { const x = G.ps[id] && G.ps[id].x; if (x) x.WPA = Math.round(((x.WPA || 0) + v) * 1e4) / 1e4; };
  pb.forEach((x, i) => { if (x.length < 12) return; const [k, inn, t, o0, b0, bat, pit, , o1, b1, na, nh] = x, was = W.at(inn, t, o0, b0, sh - sa), now = i === last ? fin : o1 === 3 ? W.half(inn, t, nh - na) : W.at(inn, t, o1, b1, nh - na), d = (t ? 1 : -1) * (now - was);
    x.push(Math.round(now * 1000) / 1000); x.push(x.f || 0, ...(x.n || [])); add(bat, d); add(k === 'e' ? x.f : pit, -d); sa = na; sh = nh; });
}
function game(G, h, a, r, opt = {}) {
  const T = [G.teams[a], G.teams[h]], L = [lineup(G, T[0], r), lineup(G, T[1], r)], day = G.day, us = G.world ? -1 : h === 0 ? 1 : a === 0 ? 0 : -1, SL = G.world ? null : SOUL(), ev = [], sc = [0, 0], line = [[], []], idx = [0, 0];
  // 바람이 센 구장은 그날 바람에 따라 타구가 더 뻗거나 덜 뻗는다. 1보다 크면 외야 쪽으로 분다
  const blow = G.world ? 0 : LG().of(G.names[h]).wind || 0, gust = blow ? 1 + blow * (r() * 2 - 1) : 1;
  // 선발은 네 경기를 쉬어야 다시 던진다
  const pick = t => { let s = G.ps[T[t].sp[(opt.sp ? opt.sp[t] : day) % T[t].sp.length]]; if (!opt.sp && !G.world && s.sd !== undefined && day - s.sd < 4) s = T[t].sp.map(i => G.ps[i]).filter(q => q && !q.dl && (q.sd === undefined || day - q.sd >= 4)).sort((a, b) => (a.sd ?? -9) - (b.sd ?? -9))[0] || T[t].rp.map(i => G.ps[i]).filter(q => q && !q.dl && !(q.u >= day - 1)).at(-1) || s; if (!opt.sp && r() < .03 + (s.z || Z0)[2] * .42) { const q = [5, 6, 4].map(i => G.ps[T[t].rp[i]]).find(q => q && !q.dl && !(q.u >= day - 2)); if (q) { q.u2 = q.u; q.u = day; return q; } } return s; };
  const now = [pick(0), pick(1)], usedP = [[now[0]], [now[1]]], pl = [0, 1].map(t => ({o: 0, r: 0, bf: 0, h: 0, k: 0, goal: (now[t].r.st < 8 ? 12 : now[t].r.st + 1.1 + 1.4 * stam(now[t]) + (T[t].tc || TC).leash) + gauss(r) * 3.2})), lead = {w: null, l: null}; let svOf = null;
  // 박스스코어: 우리 경기만, 경기 전 기록과 뒤의 기록을 빼서 만든다
  const bx = us < 0 ? null : {b: L.map(l => l.seq.map(q => [q.o, q.pos, {...q.o.x}])), p: now.map(p => [[p, {...p.x}]])};
  const first = [now[0], now[1]], start = [pl[0], pl[1]]; now.forEach(p => { p.x.G++; p.x.GS++; if (!opt.sp && !G.world) p.sd = day; });
  L.forEach(l => l.all.forEach(x => x.o.x.G++));
  // 타석마다 한 줄: [무엇, 이닝, 초·말, 전 아웃, 전 주자, 타자, 투수, 자리, 뒤 아웃, 뒤 주자, 원정 점수, 홈 점수, 홈이 이길 확률]. 문자중계와 WPA가 읽는다
  const pb = G.world ? null : [], who = base => base.map(b => b ? b.o.id : 0), work = [[pl[0]], [pl[1]]]; let row = null;
  const open = (k, inn, t, out, base, b, p, x = '') => { if (pb) pb.push(row = [k, inn, t, out, who(base), b, p, x]); }, shut = (base, out) => { if (row) { row.push(out, who(base), sc[0], sc[1]); row = null; } }, tag = (k, x) => { if (row) { row[0] = k; if (x !== undefined) row[7] = x; } };
  [0, 1].forEach(t => { pl[t].tw = G.world ? 0 : tired(now[t], day); });
  const note = o => { if (us >= 0) ev.push({d: day, op: us ? a : h, home: us, ...o, i: pb.length - 1, sc: [sc[us], sc[1 - us]]}); };
  const change = (t, inn) => {                                       // t가 수비. 점수 차를 보고 다음 투수를 고른다
    const d = sc[t] - sc[1 - t], R = T[t].rp, rest = i => R[i] && !usedP[t].includes(G.ps[R[i]]) && !(G.ps[R[i]].u >= day - 1 && G.ps[R[i]].u2 >= day - 2), tw = i => G.world ? 0 : tired(G.ps[R[i]], day), free = i => rest(i) && tw(i) < .45; let i = -1;
    if (inn >= 9 && (d > 0 && d <= 3 || d === 0) && free(0)) i = 0; else if (inn === 8 && d >= 0 && d <= 4 && free(1)) i = 1; else if (inn === 7 && d >= 0 && d <= 4 && free(2)) i = 2;
    if (i < 0) { let c = [3, 4, 5, 6, 7, 2, 1, 0].filter(free); if (!c.length) c = [3, 4, 5, 6, 7, 2, 1, 0].filter(rest); if (!c.length) return; c.sort((a, b) => (tw(a) * 4 | 0) - (tw(b) * 4 | 0)); i = d > -3 && d < 5 ? c[r() < .55 || c.length < 2 ? 0 : 1] : c[Math.min(c.length - 1, 1 + (r() * 2 | 0))]; }
    const p = G.ps[R[i]], old = now[t]; if (svOf && svOf.p === old && sc[t] > sc[1 - t] && svOf.t === t && old.x && pl[t].o > 0) old.x.HD++;
    if (bx) bx.p[t].push([p, {...p.x}]); now[t] = p; usedP[t].push(p); p.u2 = p.u; p.u = day; p.x.G++; pl[t] = {o: 0, r: 0, bf: 0, h: 0, k: 0, goal: i < 3 ? 3 : 4 + r() * 2, tw: tw(i)}; work[t].push(pl[t]); if (pb) pb.push(['pc', inn, t, 0, 0, p.id, old.id, +pl[t].tw.toFixed(2)]); svOf = d > 0 && d <= 3 ? {p, t, inn} : svOf && svOf.t !== t ? svOf : null;
  };
  let inn = 1; const last = opt.last || 11;
  for (; inn <= last; inn++) {
    for (let t = 0; t < 2; t++) {                                     // t 공격
      if (t === 1 && inn >= 9 && sc[1] > sc[0]) { line[1].push('x'); break; }
      const f = 1 - t, g = L[f], base = [null, null, null]; let out = 0, runs = 0, walkoff = false;
      const pit0 = pl[f]; if (pit0.o >= pit0.goal || pit0.bf >= 28 || pit0.r >= 5 && now[f].x && inn < 9 || inn >= 7 && usedP[f].length > 1 && pit0.o >= 3 || inn >= 9 && now[f] === first[f] && (pit0.o < pit0.goal - 2 ? false : pit0.r > 0)) change(f, inn);
      const score = (run, bat, rbi) => {
        const was = sc[t] - sc[f]; sc[t]++; runs++; run.o.x.R++; if (rbi) bat.o.x.RBI++; const q = run.p; q.x.R++; if (!run.e) q.x.ER++; if (q === now[f]) pl[f].r++;
        if (was <= 0 && sc[t] - sc[f] > 0) { lead.w = now[t]; lead.l = q; lead.t = t; }
        if (sc[t] === sc[f]) { if (svOf && svOf.t === f && svOf.p === now[f]) { now[f].x.BS++; note({t: 'bs', id: now[f].id, mine: f === us, inn}); svOf = null; } lead.w = lead.l = null; }
        if (t === 1 && inn >= 9 && sc[1] > sc[0]) walkoff = true;
      };
      while (out < 3 && !walkoff) {
        shut(base, out);
        const bt = L[t].seq[idx[t]++ % 9], o = bt.o, p = now[f], R = o.r, Q = p.r, x = o.x, full = base.every(Boolean), men = base.filter(Boolean).length, late = inn >= 7, before = [...sc];
        // 도루
        if (base[0] && !base[1] && r() < (.05 + Math.max(0, base[0].o.r.s) * .138) * ((T[t].tc || TC).steal)) {
          const run = base[0], C = g.at.포수.o; open('sb', inn, t, out, base, run.o.id, p.id); if (r() < .71 + (T[t].co || NO).run + run.o.r.s * .05 - C.r.d * .1) { run.o.x.SB++; base[1] = run; base[0] = null; note({t: 'sb', id: run.o.id, c: C.id, p: p.id, mine: t === us, inn, out, w: late ? 2 : .5}); }
          else { tag('cs'); run.o.x.CS++; C.x.cs = (C.x.cs || 0) + 1; base[0] = null; out++; pl[f].o++; p.x.O++; note({t: 'cs', id: run.o.id, c: C.id, p: p.id, mine: f === us, inn, out, end: out === 3, w: late ? 3 : 1}); if (out === 3) { idx[t]--; break; } }
          shut(base, out);
          if (base[1] === run) C.x.sba = (C.x.sba || 0) + 1; else C.x.sba = (C.x.sba || 0) + 1;
        }
        open('go', inn, t, out, base, o.id, p.id);
        // 지친 팔: 그날 오래 던졌거나, 며칠 사이에 많이 던졌거나
        x.PA++; pl[f].bf++; const tire = (pl[f].o > Math.max(Q.st, 9) ? -.25 : 0) - .42 * (pl[f].tw || 0), z = o.z || Z0, zc = z[0] < 0 ? z[0] * .62 - .1 : z[0], y = p.z || Z0, W = G.env || Z0, cb = T[t].co || NO, cp = T[1 - t].co || NO, cl = SL && (opt.big || late && Math.abs(sc[0] - sc[1]) <= 2), eb = cb.bat + side(o, p) + (cl ? SL.clutch(o) : 0), ep = cp.pit + (cl ? SL.clutch(p) : 0), u = r(), bb = inv(LB + .3 * R.b - .3 * (Q.b + tire) + .3 * (eb - ep) + .17 * z[1] + .26 * y[1] - .045 + (W.bb || 0)), k = inv(LK - .34 * R.k + .32 * (Q.k + tire) - .34 * eb + .32 * ep + .33 * zc + .16 * y[0] + .1 * y[1] + (W.k || 0) - .12), hr = inv(LH - .13 + ceil(.5 * R.p + .78 * z[0]) + .5 * eb - .34 * ep - .34 * (Q.p + tire) + (W.hr || 0)) * G.park[h] * gust;
        const adv = (i, j) => { base[j] = base[i]; base[i] = null; };
        if (u < bb + BASE.hbp) { tag(u < bb ? 'bb' : 'hb'); if (u < bb) { x.BB++; p.x.BB++; } if (full) { score(base[2], bt, 1); base[2] = base[1]; base[1] = base[0]; } else if (base[0] && base[1]) { adv(1, 2); adv(0, 1); } else if (base[0]) adv(0, 1); base[0] = {...bt, p}; if (walkoff) note({t: 'wb', id: o.id, mine: t === us, inn, w: 5}); continue; }
        x.AB++;
        if (u < bb + BASE.hbp + k) { tag('k'); x.K++; p.x.K++; pl[f].k++; p.x.O++; pl[f].o++; out++; if (SL && SL.of(o).ump > 60 && r() < (SL.of(o).ump - 57) * .00022) { o.sus = day + 3; (G.ej = G.ej || []).push([day, t ? h : a, o.id]); } if (out === 3 && men && (late || full)) note({t: full && f === us ? 'bk' : 'k', id: p.id, v: o.id, c: g.at.포수.o.id, mine: f === us, inn, out: 2, men, full, end: inn >= 9, w: (full ? 3 : 1) + (Math.abs(sc[0] - sc[1]) <= 2 ? 2 : 0) + (inn >= 9 ? 2 : 0)}); continue; }
        if (u < bb + BASE.hbp + k + hr) {
          tag('hr'); x.H++; x.HR++; p.x.H++; p.x.HR++; pl[f].h++; for (let i = 2; i >= 0; i--) if (base[i]) score(base[i], bt, 1); score({...bt, p}, bt, 1); base.fill(null);
          const d0 = before[t] - before[f], d1 = sc[t] - sc[f]; note({t: 'hr', id: o.id, v: p.id, mine: t === us, inn, out, n: men + 1, off: walkoff, turn: d0 <= 0 && d1 > 0, tie: d1 === 0, w: 1 + men * .8 + (d0 <= 0 && d1 >= 0 ? 2 : 0) + (late ? 1.5 : 0) + (walkoff ? 5 : 0)}); continue;
        }
        const spot = r(), gb = r() < .47, near = gb ? g.at[spot < .1 ? '1루수' : spot < .36 ? '2루수' : spot < .7 ? '유격수' : '3루수'] : g.at[spot < .32 ? '좌익수' : spot < .7 ? '중견수' : '우익수'], def = (near.o.r.d - near.pen) * (near.pos === '유격수' || near.pos === '중견수' ? 1.2 : 1);
        const hp = BASE.hit + .024 * eb - .012 * ep - .03 * cp.def + (W.hit || 0) - .011 * zc - .005 * z[1] - .006 * y[0] + .024 * R.h + (G.ph ? G.ph[h] : 0) + (G.world ? 0 : t ? .007 : -.007) + (gb ? .008 * R.s : 0) - .012 * Q.h - .03 * def;
        const e0 = hp + .03 * def, oa = v => near.o.x.OA += .017 * def + .24 * v;              // OAA: 평균 수비수보다 아웃을 얼마나 더 잡았나
        if (r() < hp) { oa(e0 - 1);
          x.H++; p.x.H++; pl[f].h++; const q2 = r(), two = q2 < .188 + R.p * .035, three = !two && q2 > .982 - R.s * .008, n = three ? 3 : two ? 2 : 1; tag('' + n + 'b', near.pos); if (two) x.D++; if (three) x.T++;
          for (let i = 2; i >= 0; i--) if (base[i] && !walkoff) { const to = i + n + (n < 3 && r() < MORE(n, i, out) + base[i].o.r.s * .07 + (base[i].o.sn || 0) * .03 && !(i + n + 1 < 3 && base[i + n + 1]) ? 1 : 0); if (to >= 3) score(base[i], bt, 1); else if (!base[to]) base[to] = base[i]; else base[to - 1 >= 0 ? to - 1 : 0] = base[i]; if (to !== i) base[i] = base[i] && to < 3 && base[to] !== base[i] ? base[i] : null; }
          base[n - 1] = {...bt, p}; if (walkoff) note({t: 'wh', id: o.id, v: p.id, mine: t === us, inn, out, w: 5.5}); else if (late && runs && sc[t] > sc[f] && before[t] <= before[f]) note({t: 'rh', id: o.id, v: p.id, mine: t === us, inn, out, n: sc[t] - before[t], w: 3}); continue;
        }
        oa(e0);
        if (r() < (gb ? .03 : .008) * Math.exp(-.32 * def) * (near.o.r.err || 1)) {
          tag('e', near.pos); if (row) row.f = near.o.id; near.o.x.E++; const sc0 = sc[t]; for (let i = 2; i >= 0; i--) if (base[i]) { base[i].e = base[i].e || out === 2; if (i === 2) { score(base[2], bt, 0); base[2] = null; } else if (!base[i + 1]) adv(i, i + 1); } if (!base[0]) base[0] = {...bt, p, e: true}; note({t: 'e', id: near.o.id, pos: near.pos, p: p.id, mine: f === us, inn, n: sc[t] - sc0, off: walkoff, w: (sc[t] > sc0 ? 2.5 : .6) + (late ? 1.5 : 0) + (walkoff ? 4 : 0), th: gb}); continue;
        }
        if (gb && base[0] && out < 2 && r() < .4 - R.s * .06 - cb.tac) { tag('dp', near.pos); x.GDP++; p.x.O += 2; pl[f].o += 2; out += 2; const sec = near.pos === '유격수' || near.pos === '3루수' ? '2루수' : '유격수'; base[0] = null; if (base[2] && out < 3) { score(base[2], bt, 0); base[2] = null; } if (base[1] && out < 3) adv(1, 2); note({t: 'dp', id: near.o.id, pos: near.pos, sec: g.at[sec].o.id, p: p.id, v: o.id, mine: f === us, inn, full, end: inn >= 9 && out === 3, w: (out === 3 ? 1 : .3) + (full ? 2 : 0) + (late && Math.abs(sc[0] - sc[1]) <= 2 ? 2 : 0) + (inn >= 9 && out === 3 ? 2 : 0)}); continue; }
        tag(gb ? 'go' : 'fo', near.pos); out++; p.x.O++; pl[f].o++;
        if (out < 3) { if (!gb && base[2] && r() < .5) { x.AB--; score(base[2], bt, 1); base[2] = null; } else if (gb) { if (base[2] && r() < .42) { score(base[2], bt, 1); base[2] = null; } if (base[1] && !base[2] && r() < .6) adv(1, 2); if (base[0] && !base[1] && r() < .5) adv(0, 1); } }
        else if (late && men && gb && Math.abs(sc[0] - sc[1]) <= 2) note({t: 'go', id: near.o.id, pos: near.pos, p: p.id, v: o.id, mine: f === us, inn, end: inn >= 9, w: 2 + def + (inn >= 9 ? 1.5 : 0)});
        const c = pl[f]; if ((c.r >= 6 || c.bf >= 33) && out < 3) change(f, inn);
      }
      shut(base, out); line[t].push(runs);
    }
    if (inn >= 9 && sc[0] !== sc[1]) break;
  }
  // 팔에 쌓인 짐. 하루 지날 때마다 6할이 남는다
  if (!G.world) { const H = SHP(), cast = {}; pb.forEach((x, i) => { if (x.length < 12 || x[0] === 'sb' || x[0] === 'cs') return; x.n = H.pa(x[0], day * 131 + h, i); cast[x[6]] = (cast[x[6]] || 0) + x.n[2]; });
    usedP.flat().forEach(p => { p.fl = [Math.round((load(p, day) + (cast[p.id] || 0)) * 10) / 10, day]; }); }
  if (pb) credit(G, pb, sc);
  // 승패와 세이브
  const wT = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1;
  [0, 1].forEach(t => { const st = start[t], p = first[t], oo = now[t] === p ? pl[t] : st; if (oo.o >= 18 && oo.r <= 3) p.x.QS++; if (!G.world && now[t] === p && oo.o >= 27 && oo.h === 0 && oo.r === 0) (G.nh = G.nh || []).push([day, t ? h : a, p.id, t ? a : h]); if (t === us || us >= 0) { const g9 = oo.o >= 27 - (inn > 9 ? 0 : 3); if (oo.o >= 18 && oo.r <= 1 || oo.k >= 10) note({t: 'sp', id: p.id, mine: t === us, ip: oo.o, h: oo.h, r: oo.r, k: oo.k, cg: now[t] === p && g9, won: wT === t, w: (oo.o - 15) / 3 + oo.k / 4 - oo.r - oo.h / 4}); } });
  let wId = '', lId = '', sId = ''; if (wT >= 0) {
    T[wT].w++; T[1 - wT].l++; T[wT].f = ((T[wT].f || '') + 'W').slice(-10); T[1 - wT].f = ((T[1 - wT].f || '') + 'L').slice(-10); let W = lead.w || first[wT], Lo = lead.l || first[1 - wT]; if (W === first[wT] && start[wT].o < 15 && usedP[wT].length > 1) W = usedP[wT][1]; W.x.W++; Lo.x.L++; wId = W.id; lId = Lo.id;
    const c = now[wT]; if (c !== W && c !== first[wT] && (svOf && svOf.p === c)) { c.x.SV++; sId = c.id; note({t: 'sv', id: c.id, mine: wT === us, inn, k: pl[wT].k, n: Math.abs(sc[0] - sc[1]), w: 1 + (Math.abs(sc[0] - sc[1]) === 1 ? 1 : 0) + pl[wT].k * .5}); }
  } else { T[0].d++; T[1].d++; T.forEach(t => { t.f = ((t.f || '') + 'D').slice(-10); }); }
  const res = {h, a, sc, line, gust: blow ? +gust.toFixed(2) : 0, inn: Math.min(inn, last), sp: [first[0].id, first[1].id], W: wId, L: lId, SV: sId}; if (bx) { const dif = (a, b, K) => K.map(k => (a[k] || 0) - (b[k] || 0)); res.box = {b: bx.b.map(a => a.map(([p, pos, o]) => [p.n, pos, ...dif(p.x, o, ['AB', 'R', 'H', 'RBI', 'BB', 'K', 'HR', 'SB']), opt.big ? '' : p.x.AB ? f3(avg(p.x)) : '-', p.x.HR, p.id])), p: bx.p.map(a => a.map(([p, o]) => [p.n, p.id === wId ? '승' : p.id === lId ? '패' : p.id === sId ? '세' : p.x.HD > o.HD ? '홀' : '', ...dif(p.x, o, ['O', 'H', 'R', 'ER', 'BB', 'K']), opt.big ? '' : p.x.O ? era(p.x).toFixed(2) : '-', p.id]))}; } if (us >= 0) { const s = [sc[us], sc[1 - us]]; T[us].log.push([day, us ? a : h, us, s[0], s[1]]); ev.forEach(e => { e.fin = s; if (e.mine === (s[0] > s[1])) e.w += .6; }); res.ev = ev; res.pb = pb; }
  return res;
}
// 하루에 여덟 경기. 일정은 봄에 한 번 짠다(league.js)
function day(G) {
  const d = G.day, r = rng(G.seed * 31 + d * 7919 + 17 ^ (G.salt || 0)); if (!G.cal) G.cal = LG().plan(G.names, G.ord, G.seed * 7 + (G.salt || 0) | 0); let us; for (const [h, a] of LG().today(G.cal, d)) { const q = game(G, h, a, r); if (q.ev) us = q; }
  G.day++; G.path = G.path || []; G.path.push(rank(G)); return us;
}
// ── 팀을 옮긴 선수의 기록 나누기 ── 팀 기록은 그 팀에서 뛴 만큼만 센다. tx: 떠난 팀에서 남긴 기록, gone: 리그를 떠난 선수가 남긴 기록
function part(G, p, t, out) { if (!G.day || !(p.x.PA || p.x.O)) return; const P = 'O' in p.x, tx = p.tx || {}, o = {...(tx[t] || {})}; for (const k in p.x) { let v = p.x[k]; for (const q in tx) v -= tx[q][k] || 0; if (v) o[k] = (o[k] || 0) + v; } p.tx = {...tx, [t]: o}; if (out) { const g = G.gone = G.gone || {}; for (const q in p.tx) { const d = (g[q] = g[q] || {b: {}, p: {}})[P ? 'p' : 'b']; for (const k in p.tx[q]) d[k] = (d[k] || 0) + p.tx[q][k]; } } }
function club(G, t) { const o = {b: {...zero(0)}, p: {...zero(1)}}, add = (d, x, m = 1) => { for (const k in x) d[k] = (d[k] || 0) + x[k] * m; }; for (const p of Object.values(G.ps)) { if (p.t !== t && !(p.tx && p.tx[t])) continue; if (p.t < 0) continue; const d = o['O' in p.x ? 'p' : 'b']; if (p.t === t) { add(d, p.x); if (p.tx) for (const q in p.tx) add(d, p.tx[q], -1); } if (p.tx && p.tx[t]) add(d, p.tx[t]); } const g = G.gone && G.gone[t]; if (g) { add(o.b, g.b); add(o.p, g.p); } return o; }
const pct = T => T.w / (T.w + T.l || 1);
const table = G => G.teams.map((T, i) => ({i, w: T.w, l: T.l, d: T.d, p: pct(T)})).sort((a, b) => b.p - a.p || b.w - a.w || a.i - b.i);
const div = (G, t = 0) => { const k = LG().lg(G.names[t]); return table(G).filter(x => LG().lg(G.names[x.i]) === k); };            // 그 팀이 속한 리그의 순위표
const rank = (G, t = 0) => 1 + div(G, t).findIndex(x => x.i === t);
// 기록
const f3 = v => isFinite(v) ? v.toFixed(3).replace(/^0/, '') : '-', ip = o => `${Math.floor(o / 3)}${o % 3 ? '.' + o % 3 : ''}`;
const avg = x => x.H / x.AB, obpOf = x => (x.H + x.BB) / (x.AB + x.BB || 1), slgOf = x => (x.H + x.D + 2 * x.T + 3 * x.HR) / x.AB, ops = x => obpOf(x) + slgOf(x), era = x => x.ER * 27 / x.O, whip = x => (x.H + x.BB) * 3 / x.O;
return {batting, hands, HAND, side, stam, load, tired, part, club, weather, style, game, day, table, div, rank, pct, POS, B, P, zero, f3, ip, avg, ops, obpOf, slgOf, era, whip, gauss, lvl, kname, BORN};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, D});
if (typeof module !== 'undefined') module.exports = Sim;
