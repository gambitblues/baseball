// 리그: 열여섯 팀과 두 리그, 구장, 라이벌, 해마다 새로 짜는 일정, 가을야구 대진(docs/LEAGUE.md)
const Lg = (({rng, D}) => {
const C = D.CLUBS, clean = n => String(n).replace(/\u00a0/g, ' '), city = n => clean(n).split(' ')[0], NAME = {C: '중부리그', S: '남부리그'};
// wind 바람이 센 구장. 날마다 홈런이 나오는 정도가 이만큼 위아래로 흔들린다(평균은 그대로)
// at 위도·경도(이동 거리), m 시장, pop 인기(20~80), d 담장까지의 거리 [좌, 좌중, 중, 우중, 우], w 담장 높이, hr 홈런이 나오는 정도, hit 인플레이 타구가 안타가 되는 정도
// 거리와 그림은 art/parks.json과 같아야 한다
const T = {
  강남: {lg: 'C', at: [37.50, 127.05], m: 'big', pop: 80, seat: 25000, park: '강남 스카이돔', look: 'tower', dome: 1, d: [99, 116, 122, 116, 99], w: 3.6, hr: .97, hit: 0},
  잠실: {lg: 'C', at: [37.51, 127.07], m: 'big', pop: 75, seat: 25500, park: '잠실 리버파크', look: 'river', d: [101, 120, 126, 120, 101], w: 4, hr: .68, hit: -.012},
  용산: {lg: 'C', at: [37.53, 126.96], m: 'mid', pop: 60, seat: 21000, park: '용산 레일돔', look: 'rail', dome: 1, d: [98, 114, 121, 115, 100], w: 3.2, hr: 1.02, hit: .001},
  동대문: {lg: 'C', at: [37.57, 127.01], m: 'small', pop: 50, seat: 17500, park: '동대문 게이트파크', look: 'gate', d: [96, 113, 119, 114, 97], w: 4.8, hr: 1.08, hit: .003},
  인천: {lg: 'C', at: [37.44, 126.69], m: 'mid', pop: 60, seat: 23000, park: '인천 하버돔', look: 'harbor', dome: 1, d: [97, 113, 120, 113, 97], w: 3, hr: 1.12, hit: .001},
  수원: {lg: 'C', at: [37.30, 127.01], m: 'mid', pop: 50, seat: 20000, park: '수원 성곽파크', look: 'castle', d: [98, 115, 120, 115, 98], w: 4, hr: 1, hit: 0},
  원주: {lg: 'C', at: [37.34, 127.95], m: 'small', pop: 45, seat: 16000, park: '원주 마운틴돔', look: 'peak', dome: 1, d: [98, 115, 122, 115, 98], w: 3.8, hr: .97, hit: .002},
  대전: {lg: 'C', at: [36.32, 127.43], m: 'big', pop: 80, seat: 22000, park: '대전 사이언스파크', look: 'science', d: [98, 115, 122, 112, 96], w: 3.4, hr: 1.03, hit: .001},
  광주: {lg: 'S', at: [35.17, 126.89], m: 'big', pop: 80, seat: 22500, park: '광주 무등파크', look: 'ridge', d: [99, 116, 121, 116, 99], w: 2.6, hr: 1.01, hit: .002},
  전주: {lg: 'S', at: [35.84, 127.12], m: 'small', pop: 50, seat: 16500, park: '전주 한옥파크', look: 'hanok', d: [97, 112, 117, 112, 97], w: 2.4, hr: 1.38, hit: .01},
  대구: {lg: 'S', at: [35.84, 128.68], m: 'big', pop: 75, seat: 24000, park: '대구 팔공파크', look: 'sun', d: [98, 111, 121, 111, 98], w: 3.2, hr: 1.3, hit: .008},
  부산: {lg: 'S', at: [35.19, 129.06], m: 'big', pop: 80, seat: 24500, park: '부산 오션돔', look: 'bridge', dome: 1, d: [96, 114, 121, 114, 96], w: 4.6, hr: 1, hit: .002},
  울산: {lg: 'S', at: [35.53, 129.27], m: 'mid', pop: 50, seat: 18500, park: '울산 웨일파크', look: 'whale', d: [100, 117, 122, 117, 100], w: 3.4, hr: .9, hit: -.003},
  창원: {lg: 'S', at: [35.22, 128.58], m: 'mid', pop: 55, seat: 20500, park: '창원 윈드파크', look: 'crane', d: [101, 118, 122, 118, 101], w: 3.3, hr: .72, hit: -.009},
  나주: {lg: 'S', at: [35.02, 126.71], m: 'small', pop: 40, seat: 15000, park: '나주 배꽃파크', look: 'pear', d: [100, 118, 124, 118, 100], w: 3, hr: .88, hit: -.002},
  제주: {lg: 'S', at: [33.50, 126.53], m: 'small', pop: 45, seat: 15500, park: '제주 선셋파크', look: 'islands', d: [98, 114, 119, 115, 99], w: 3, hr: 1.08, hit: .001, wind: .3}
};
// ── 화면에 보이는 이름 ── 서울 네 팀은 모두 '서울 ○○'다. 안에서는 연고(강남, 잠실, 용산, 동대문)를 열쇠로 쓰고, 화면에 쓰기 직전에 show를 한 번 거친다
// 도시만 부를 때는 '서울'로는 누구인지 모르니 별명을 쓴다. 네 연고는 모두 받침으로 끝나고 네 별명은 모두 받침이 없어서 조사도 여기서 맞춘다
const SEOUL = {강남: ['타이거즈', '강남구'], 잠실: ['스왈로즈', '송파구'], 용산: ['팔콘스', '용산구'], 동대문: ['팬서스', '동대문구']}, KS_ = Object.keys(SEOUL).join('|'), JO = {은: '는', 이: '가', 을: '를', 과: '와', 으로: '로', 이랑: '랑', 이에요: '예요', 이었다: '였다', 이었어요: '였어요', 이다: '다', 이라: '라', 이라서: '라서', 이라도: '라도', 이고: '고'};
const FULL = new RegExp(`(?:${KS_})([ \\u00a0]|&nbsp;)(타이거즈|스왈로즈|팔콘스|팬서스)`, 'g'), ONLY = new RegExp(`(^|[^가-힣])(${KS_})(?![ \\u00a0](?:스카이돔|리버파크|레일돔|게이트파크))(?:([전행])([가-힣]{0,2})|(이었어요|이었다|이에요|으로|이랑|이다|이라서|이라|이라도|이고|은|이|을|과|의|에서|에게|에는|에도|에|한테는|한테도|한테|한텐|라서|도|만|로|까지|부터|보다|처럼|하고)?)(?![가-힣])`, 'g');
const words = t => t.replace(FULL, '서울$1$2').replace(ONLY, (m, a, k, j, r, p, at, all) => /^ 시내/.test(all.slice(at + m.length)) ? `${a}서울` : a + SEOUL[k][0] + (j ? j + r : p ? JO[p] || p : ''));
const show = h => String(h).replace(/<[^>]*>|[^<]+/g, x => x[0] === '<' ? x.replace(/(aria-label|alt|title)="([^"]*)"/g, (_, k, v) => `${k}="${words(v)}"`) : words(x)), home = n => SEOUL[city(n)] ? '서울 ' + SEOUL[city(n)][1] : city(n);
const of = n => T[city(n)] || T[city(C[0])], lg = n => of(n).lg, idx = (names, k) => names.map((n, i) => [n, i]).filter(x => lg(x[0]) === k).map(x => x[1]);
const KIND = p => p.hr > 1.25 ? '홈런이 아주 많이 나와요' : p.hr > 1.06 ? '타자가 조금 편해요' : p.hr < .76 ? '투수가 아주 편해요' : p.hr < .93 ? '투수가 조금 편해요' : '한쪽으로 기울지 않아요';
// ── 라이벌 ── 3은 온 나라가 보는 경기, 2는 지역 맞수, 1은 이웃
const N1 = ['용산', '동대문'], N2 = ['강남', '잠실'], JL = ['광주', '전주', '나주'], GS = ['대구', '부산', '울산', '창원'];
const RIV = [['한강 더비', 2, N1, N2], ['경인 더비', 2, ['인천'], ['수원']], ['치악 계룡전', 2, ['원주'], ['대전']], ['호남 더비', 2, ['전주'], ['광주']], ['영남 더비', 2, ['대구'], ['부산']], ['영호남전', 3, JL, GS], ['바다 더비', 3, ['제주'], ['부산', '울산']], ['남쪽 뱃길전', 1, ['나주'], ['제주']], ['울산 창원전', 1, ['울산'], ['창원']]];
const rival = (a, b) => { const x = city(a), y = city(b); for (const [n, v, p, q] of RIV) if (p.includes(x) && q.includes(y) || p.includes(y) && q.includes(x)) return {n, v}; return null; };
const rivals = n => C.filter(m => m !== clean(n) && rival(n, m)).map(m => ({m, ...rival(n, m)})).sort((a, b) => b.v - a.v);
// ── 일정 ── 팀마다 144경기. 같은 리그 115경기, 다른 리그 29경기(20.1%). 세 경기씩 마흔여섯 번, 두 경기씩 세 번
const km = (() => { const m = {}; return (a, b) => { const k = a + b; if (k in m) return m[k]; const [p, q] = T[a].at, [r, s] = T[b].at, t = Math.PI / 180, x = (s - q) * t * Math.cos((p + r) / 2 * t), y = (r - p) * t; return m[k] = m[b + a] = Math.hypot(x, y) * 6371 * 1.25; }; })();
const PAIR = a => a.map(p => p.split('-'));
const EXTRA = {C: [PAIR(['용산-강남', '동대문-잠실', '인천-수원', '원주-대전']), PAIR(['용산-잠실', '동대문-강남', '인천-수원', '원주-대전']), PAIR(['용산-강남', '동대문-잠실', '인천-대전', '수원-원주']), PAIR(['용산-잠실', '동대문-강남', '인천-수원', '원주-대전'])],
  S: [PAIR(['전주-광주', '대구-부산', '나주-제주', '울산-창원']), PAIR(['광주-대구', '전주-부산', '나주-울산', '제주-창원']), PAIR(['전주-광주', '대구-부산', '나주-창원', '제주-울산']), PAIR(['광주-부산', '전주-대구', '나주-제주', '울산-창원'])]};
function plan(names, ord, seed) {
  const r = rng(seed ^ 0x3ca1), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, cs = names.map(city), at = c => cs.indexOf(c), L = {C: idx(names, 'C'), S: idx(names, 'S')}, rank = i => { const k = (ord || names).map(clean).indexOf(clean(names[i])); return k < 0 ? 99 : k; };
  const robin = o => Array.from({length: 7}, (_, k) => { const q = [o[0], ...Array.from({length: 7}, (_, i) => o[1 + (i + k) % 7])]; return [0, 1, 2, 3].map(i => [q[i], q[7 - i]]); });
  const league = k => { const s = [...L[k]].sort((a, b) => rank(a) - rank(b)), R = []; for (let c = 0; c < 5; c++) R.push(...robin(c ? mix(L[k]) : [...mix(s.slice(0, 4)), ...mix(s.slice(4))])); const open = R.shift(); return [open, ...mix(R.concat(EXTRA[k].map(a => a.map(([x, y]) => [at(x), at(y)]))))]; };
  const A = league('C'), B = league('S'), P = mix(L.C), Q = mix(L.S), sh = mix([0, 1, 2, 3, 4, 5, 6, 7]), inter = sh.concat(sh.slice(0, 2)).map(k => P.map((p, i) => [p, Q[(i + k) % 8]])), same = A.map((a, i) => a.concat(B[i]));
  // 첫 주는 같은 리그끼리, 상위 네 팀이 홈. 나머지는 섞은 다음 이동 거리와 홈·원정이 몰리는 것을 줄인다
  const rest = mix([...same.slice(1).map((m, i) => ({n: i < 2 ? 2 : 3, m, x: 0})), ...inter.map((m, i) => ({n: i ? 3 : 2, m, x: 1}))]), W = [{n: 3, m: same[0], x: 0}, ...rest]; W.forEach((w, i) => w.m = w.m.map(([h, a]) => i && r() < .5 ? [a, h] : [h, a]));
  const n = W.length, V = W.map(w => { const v = []; w.m.forEach(([h, a]) => { v[h] = [h, a]; v[a] = [h, h]; }); return v; });        // V[주][팀] = [경기하는 곳, 상대]. 홈이면 곳이 자기
  const M = cs.map(a => cs.map(b => km(a, b))), vs = new Int8Array(cs.length);
  const cost = t => { let c = 0, run = 0, was = -1, home = 0, p = t; vs.fill(0); for (let i = 0; i < n; i++) { const v = V[i][t][0], o = V[i][t][1], hm = v === t; c += M[p][v]; p = v; if (i && V[i - 1][t][1] === o) c += 900; run = hm === was ? run + 1 : 1; was = hm; if (run > 3) c += 260 * (run - 3) + (run > 5 ? 6000 : 0); if (hm) { home += W[i].n; vs[o]++; } else vs[o]--; if (i && i < n && W[i].x && W[i - 1].x) c += 60; } for (let k = 0; k < vs.length; k++) c += Math.max(0, Math.abs(vs[k]) - 1) * 300; return c + Math.max(0, Math.abs(home - 72) - 1) * 420; };
  const now = cs.map((_, t) => cost(t)); let heat = 260; const ok = d => d <= 0 || r() < Math.exp(-d / heat);
  for (let k = 0; k < 16000; k++) { heat *= .9996; if (k % 9) { const i = 1 + (r() * (n - 1) | 0), j = r() * 8 | 0, m = W[i].m[j], [h, a] = m, s0 = V[i][h], s1 = V[i][a]; V[i][h] = [a, a]; V[i][a] = [a, h]; const x = cost(h), y = cost(a); if (ok(x + y - now[h] - now[a])) { now[h] = x; now[a] = y; W[i].m[j] = [a, h]; } else { V[i][h] = s0; V[i][a] = s1; } }
    else { const i = 1 + (r() * (n - 1) | 0), j = 1 + (r() * (n - 1) | 0), sw = () => { [W[i], W[j]] = [W[j], W[i]]; [V[i], V[j]] = [V[j], V[i]]; }; if (i === j) continue; sw(); const q = cs.map((_, t) => cost(t)), d = q.reduce((a, b) => a + b, 0) - now.reduce((a, b) => a + b, 0); if (ok(d)) q.forEach((v, t) => now[t] = v); else sw(); } }
  return W.map(w => [w.n, w.m.map(([h, a]) => h.toString(36) + a.toString(36)).join(''), w.x]);
}
// 그날의 여덟 경기 [홈, 원정]
function today(cal, d) { for (const [n, s] of cal) { if (d < n) return Array.from({length: s.length / 2}, (_, i) => [parseInt(s[i * 2], 36), parseInt(s[i * 2 + 1], 36)]); d -= n; } return []; }
function travel(cal, names) { const cs = names.map(city), p = [...cs], out = names.map(() => 0); for (const [, s] of cal) for (let i = 0; i < s.length; i += 2) { const h = parseInt(s[i], 36), a = parseInt(s[i + 1], 36); for (const t of [h, a]) { out[t] += km(p[t], cs[h]); p[t] = cs[h]; } } return out.map(Math.round); }
// 우리 팀의 경기 묶음: 며칠째부터, 몇 경기, 홈인지, 상대
function mine(cal, t = 0) { const out = []; let d = 0; for (const [n, s, x] of cal) { for (let i = 0; i < s.length; i += 2) { const h = parseInt(s[i], 36), a = parseInt(s[i + 1], 36); if (h === t || a === t) out.push({d, n, home: h === t, op: h === t ? a : h, x}); } d += n; } return out; }
// ── 관중 ── 인기, 성적, 상대. 한 경기 평균
const crowd = (n, pct, riv = 0) => { const q = of(n); return Math.round(q.seat * Math.max(.2, Math.min(.99, .5 + (q.pop - 50) * .0085 + (pct - .5) * .9 + riv - .06)) * .84 / 100) * 100; };
return {show, home, T, NAME, of, lg, idx, city, KIND, RIV, rival, rivals, plan, today, mine, travel, km, crowd, FALL: 3, SIZE: 8};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, D});
globalThis.__lg = Lg;
if (typeof module !== 'undefined') module.exports = Lg;
