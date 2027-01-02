// 리그가 출범하는 해. 스무 살부터 서른다섯까지 프로 선수 960명을 열여섯 구단이 28라운드로 지명하고, 남은 512명은 추첨으로 나뉜다(docs/FOUND.md)
// 선수를 보는 눈도 여기 있다: 다섯 가지 능력, 예상 기록, 백분위, 포지션 바꾸기
const Found = (({rng, D}, Sim, World, Club, Style, Career, Squad, Abroad, Year) => {
const g = Sim.gauss, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pit = p => 'st' in p.r, H = World.H, R = (s, k) => rng(H(s.seed, k, 9191)), hx = (s, p, k) => rng(H(s.seed, k, ...[...String(p.pid || p.id)].map(c => c.charCodeAt(0)))), g20 = v => clamp(Math.round(v / 5) * 5, 20, 80), mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), r2 = v => Math.round(v * 100) / 100, HK = ['k', 'b', 'p', 'h'];
const ROUNDS = 28, CLUB = 60, SO = () => typeof module !== 'undefined' ? require('./soul.js') : globalThis.__soul, LGE = () => typeof module !== 'undefined' ? require('./league.js') : globalThis.__lg, MIX = {선발투수: 11, 불펜투수: 12, 포수: 5, '1루수': 4, '2루수': 5, 유격수: 5, '3루수': 5, 좌익수: 4, 중견수: 5, 우익수: 4};
const GROUP = {all: ['전체', () => 1], sp: ['선발', p => p.pos === '선발투수'], rp: ['불펜', p => p.pos === '불펜투수' || p.pos === '마무리투수'], c: ['포수', p => p.pos === '포수'], mid: ['센터내야', p => p.pos === '유격수' || p.pos === '2루수'], cor: ['코너내야', p => p.pos === '1루수' || p.pos === '3루수'], of: ['외야', p => /익수|견수/.test(p.pos)]};
// ── 다섯 가지 능력 ── 50이 1군 평균. 능력 자체는 엔진의 값에서 읽어 낸다
const trait = (p, k) => { const r = rng(H(41, k, p.n.charCodeAt(0), p.n.charCodeAt(1), p.n.charCodeAt(2) || 7, Math.round((p.z || [0])[0] * 50))); return g(r); };
// 카드에 적는 최고 구속. 중계 화면의 구속도 이것을 넘지 않는다(broadcast.js)
const topVelo = p => Math.round(velo(p) + 3.5);
// ── 구종 ── 투수마다 서너 개. 처음 볼 때 정해서 선수에 적어 두고(p.pk) 평생 간다. [열쇠, 비중%]
// 열쇠와 속도 차이(직구 150km 기준)는 중계의 parks/ReplayPhysics.js와 같아야 한다(tests/pitch.cjs)
const PITCH = {fourSeam: ['포심', 0], twoSeam: ['투심', -4], sinker: ['싱커', -6], cutter: ['커터', -7], slider: ['슬라이더', -15], sweeper: ['스위퍼', -22], curve: ['커브', -31], change: ['체인지업', -19], splitter: ['스플리터', -11], fork: ['포크', -16], knuckle: ['너클', -40]};
const arsenal = (p, year) => {
  if (!pit(p)) return []; if (p.pk) return p.pk;
  const r = rng(H(77, p.n.charCodeAt(0), p.n.charCodeAt(1), p.n.charCodeAt(2) || 7, Math.round((p.z || [0])[0] * 50), Math.round((p.z || [0, 0])[1] * 50))), pick = a => { let x = r() * a.reduce((t, q) => t + q[1], 0); for (const [k, w] of a) if ((x -= w) < 0) return k; return a[0][0]; };
  const TWIN = [['twoSeam', 'sinker'], ['splitter', 'fork'], ['slider', 'sweeper']], n = r() < (p.pos === '선발투수' ? .75 : .25) ? 4 : 3, out = [], can = k => !out.includes(k) && !TWIN.some(t => t.includes(k) && t.some(q => out.includes(q))), add = a => { a = a.filter(q => q[1] && can(q[0])); if (a.length) out.push(pick(a)); };
  // 스위퍼는 그 공을 배우며 자란 세대부터
  const young = (year || 2010) - (p.age || 25) >= 1998, bend = [['slider', 48], ['curve', 27], ['cutter', 10], ['sweeper', young ? 15 : 0]], off = [['change', 46], ['splitter', 26], ['fork', 22], ['knuckle', .4]], fast = [['twoSeam', 30], ['sinker', 22], ['cutter', 20]];
  out.push(pick([['fourSeam', 84], ['twoSeam', 9], ['sinker', 7]])); add(bend); add(off); if (n > 3) add([...fast, ...bend, ...off.slice(0, 1)]);
  // 직구를 가장 많이, 나머지는 뒤로 갈수록 적게. 둘째와 셋째는 사람마다 순서가 다르다
  if (r() < .45) [out[1], out[2]] = [out[2], out[1]];
  const w = out.map((k, i) => i ? Math.round(([0, 22, 13, 6][i] + r() * 6) * (k === 'knuckle' ? .3 : 1)) : 0); w[0] = 100 - w.reduce((a, b) => a + b, 0); return p.pk = out.map((k, i) => [k, w[i]]);
};
// 카드에 적는 표: 이름, 비중, 평균 구속
const pitches = (p, year) => arsenal(p, year).map(([k, w]) => ({k, n: PITCH[k][0], w, v: Math.round(topVelo(p) - 3.5 + PITCH[k][1])}));
// 중계에서 던지는 공. 비중대로 고르되 삼진을 잡는 공은 변화구가 더 많다. 같은 장면은 늘 같은 공이다
const thrown = (p, year, key, strike) => { const a = arsenal(p, year).map(([k, w]) => [k, strike && PITCH[k][1] < -6 ? w * 2 : w]); if (!a.length) return; let x = rng(H(78, ...[...(p.n + key)].map(c => c.charCodeAt(0))))() * a.reduce((t, q) => t + q[1], 0); for (const [k, w] of a) if ((x -= w) < 0) return k; return a[0][0]; };
// 좌우 유불리는 던지는 공이 정한다. [다른 손 타자, 같은 손 타자]에게 얼마나 강한가. 리그를 더하면 0이다
// 체인지업, 스플리터, 포크는 다른 손 타자에게서 달아나고, 커터와 슬라이더는 제구가 되면 다른 손 타자의 몸쪽을 판다. 스위퍼와 슬라이더, 투심과 싱커는 같은 손 타자에게 강하다
const splits = new WeakMap(), MID = [.21, .066];
const split = p => { const k = p.r.k + p.r.b * 7 + p.r.p * 31 + p.r.h * 101, o = splits.get(p); if (o && o[2] === k) return o; const w = Object.fromEntries(arsenal(p)), s = (...a) => a.reduce((t, q) => t + (w[q] || 0), 0) / 100, lim = v => clamp(v, .1, 1.5), bite = lim(.65 + .45 * (p.r.h * .5 + p.r.k * .35 + trait(p, 6) * .5)), spot = lim(.6 + .6 * (p.r.p * .5 + p.r.b * .5) + trait(p, 8) * .3), off = s('change', 'splitter', 'fork', 'knuckle'), cut = s('cutter') + s('slider') * .7, away = s('slider', 'sweeper', 'curve') * bite, run = s('twoSeam', 'sinker'), out = [(off * bite + .75 * cut * spot - MID[0]) * 1.8, (.45 * away + .35 * run - .15 * off - MID[1]) * 1.3, k]; splits.set(p, out); return out; };
const sense = p => p.sn ?? (p.sn = r2(trait(p, 1) * .6 + p.r.b * .35)), velo = p => Math.round((146.5 + p.r.k * 2.6 + (p.z || [0])[0] * 1.5 + trait(p, 2) * 1.6 - Math.max(0, (p.age || 25) - 31) * .35) * 10) / 10;
const range = p => p.r.s * .45 + p.r.d * .5 + trait(p, 3) * .3, arm = p => p.r.d * .35 + trait(p, 4) * .75 + (p.pos === '우익수' || p.pos === '3루수' || p.pos === '포수' ? .3 : 0), hands = p => p.r.d * .6 + trait(p, 5) * .45;
function raw(p) { const z = p.z || [0, 0, 0]; return pit(p) ? [['컨트롤', p.r.b - .5 * z[1]], ['커맨드', p.r.p * .55 + p.r.b * .35 + p.r.h * .3], ['구위', p.r.k + .4 * z[0]], ['구속', (velo(p) - 146) / 3.2], ['변화구', p.r.h * .5 + p.r.k * .35 + trait(p, 6) * .5]] : [['컨택', p.r.h * .55 + p.r.k * .6 - .45 * z[0]], ['파워', p.r.p * .7 + z[0] * .75], ['주루', p.r.s], ['수비', p.r.d * 1.25], ['야구센스', sense(p)]]; }
const seen = (s, p, err, m = 11, b = 50) => raw(p).map(([k, v], i) => [k, g20(b + v * m + g(hx(s, p, 20 + i)) * err)]);
// 어떤 선수인지 한 줄. 코치진이 매긴 점수에서 눈에 띄는 것만 말한다
const STYLE = {
  구속: ['빠른 공으로 밀어붙이는 파워피처', '공이 빠르지 않아요'], 구위: ['힘으로 헛스윙을 끌어내는 삼진형', '삼진을 많이 잡지는 못해요'], 컨트롤: ['볼넷이 적고 빠르게 승부하는 제구형', '볼넷이 많은 편이에요'], 커맨드: ['구석을 찔러서 맞혀 잡는 기교파', '공이 가운데로 몰릴 때가 있어요'], 변화구: ['', '직구에 많이 기대요'],
  컨택: ['삼진이 적고 정확하게 맞히는 교타자', '헛스윙이 많아요'], 파워: ['한 방으로 점수를 내는 장타자', '장타는 많지 않아요'], 주루: ['빠른 발로 상대를 흔드는 주자', '발은 느려요'], 수비: ['수비로 점수를 막는 선수', '수비는 불안해요'], 야구센스: ['공을 잘 고르고 한 베이스를 더 가는 선수', '주루와 수비에서 판단이 아쉬워요']};
// rel이면 그 선수 안에서의 장단점(고교생)
const style = (s, p, err, rel) => {
  const a0 = seen(s, p, err), m = rel ? Math.round((mean(a0.map(x => x[1])) - 50) / 5) * 5 : 0, a = a0.map(([k, v]) => [k, v - m]), by = [...a].sort((x, y) => y[1] - x[1]), v = Object.fromEntries(a), top = by[0], low = by.at(-1), ball = pit(p) && (arsenal(p, Y0 + s.y).find(x => PITCH[x[0]][1] < -6) || [])[0];
  const say = k => k === '변화구' ? `${ball ? PITCH[ball][0] : '변화구'}${ball && /[가-힣]$/.test(PITCH[ball][0]) && (PITCH[ball][0].charCodeAt(PITCH[ball][0].length - 1) - 44032) % 28 > 0 && (PITCH[ball][0].charCodeAt(PITCH[ball][0].length - 1) - 44032) % 28 !== 8 ? '으로' : '로'} 타이밍을 빼앗는 투수` : STYLE[k][0];
  const two = pit(p) ? v.구속 >= 60 && v.컨트롤 >= 60 ? '빠른 공을 원하는 곳에 던지는 투수' : v.구속 <= 45 && v.커맨드 >= 55 ? '느린 공으로도 타자를 속이는 기교파' : '' : v.파워 >= 60 && v.주루 >= 60 ? '치고 달리는 호타준족' : v.파워 >= 60 && v.컨택 >= 60 ? '정확하게 치면서 담장도 넘기는 중심타자' : v.파워 >= 60 && v.컨택 <= 45 ? '맞으면 넘어가지만 삼진도 많은 거포' : v.컨택 >= 55 && v.주루 >= 60 ? '출루해서 뛰는 1번 타자감' : v.수비 >= 60 && v.파워 <= 45 && v.컨택 <= 50 ? '방망이보다 글러브로 뛰는 선수' : '';
  const main = two || (top[1] >= 55 ? say(top[0]) : low[1] >= 45 ? '두드러진 장점도 약점도 없이 고른 선수' : '아직 다듬을 게 많은 선수'), cons = low[1] <= 40 && !/삼진도 많은|방망이보다|느린 공/.test(main) ? ' ' + STYLE[low[0]][1] + '.' : '';
  const sp = pit(p) ? split(p)[0] : 0, lr = Sim.hands(p)[0] === 'L' ? '우타자' : '좌타자'; return `${main}${(main.charCodeAt(main.length - 1) - 44032) % 28 ? '이에요' : '예요'}.${cons}${sp > .22 ? ` ${lr}도 잘 잡아요.` : sp < -.28 ? ` ${lr}에게 약해요.` : ''}`; };
// 종합: 코치진이 매긴 한 숫자. 50이 1군 평균쯤
const total = (s, p) => Math.round(clamp(50 + Sim.lvl(p) * 15 + g(hx(s, p, 15)) * err(s) * .4, 20, 80));
const glove = (s, p, err) => [['레인지', range(p)], ['송구', arm(p)], ['포구', hands(p)]].map(([k, v], i) => [k, g20(50 + v * 12 + g(hx(s, p, 30 + i)) * err)]);
// ── 예상 기록 ── 맞을 때도 틀릴 때도 있다. 오차가 크면 정렬했을 때 맨 위가 모두 헛것이 된다(tests/draft.cjs)
function project(s, p, err = 6) {
  const e = err / 11, z = p.z || [0, 0, 0], n = i => g(hx(s, p, 50 + i)) * e * .25, r = p.r;
  if (pit(p)) { const l = (r.k * .9 + r.b * .9 + r.p * .7 + r.h * .35) / 2.85 + n(1), sp = p.pos === '선발투수', mid = 4.62 - l * 1.28 - (sp ? 0 : .35), k9 = clamp(7.7 + r.k * 2.1 + z[0] * .9 + n(2), 3.5, 14), bb = clamp(3.6 - r.b * .95 + z[1] * .75 + n(3) * .5, 1, 8), wh = clamp(1.44 - l * .2, .9, 2), hr = 1.04 * Math.exp(-.3 * r.p), fip = (13 * hr + 3 * bb - 2 * k9) / 9 + 3.4, H9 = Math.max(4, wh * 9 - bb), ops = (H9 + bb + .45) / (27 + H9 + bb + .45) + ((H9 - hr) * 1.24 + hr * 4) / (26.6 + H9); return {line: [['평균자책', clamp(mid, 1.6, 9).toFixed(2)], ['FIP', clamp(fip, 1.5, 9).toFixed(2)], ['피OPS', Sim.f3(ops)], ['9이닝 삼진', k9.toFixed(1)], ['9이닝 볼넷', bb.toFixed(1)], ['WHIP', wh.toFixed(2)]], main: ['평균자책', clamp(mid, 1.6, 9).toFixed(2)]}; }
  const k = 1 / (1 + Math.exp(-(-1.54 - .34 * r.k + .33 * z[0] + n(1)))), bb = 1 / (1 + Math.exp(-(-2.33 + .3 * r.b + .17 * z[1] + n(2) * .6))), x = .5 * r.p + .78 * z[0], hr = 1 / (1 + Math.exp(-(-3.86 + (x > 0 ? 1.45 * (1 - Math.exp(-x / 1.45)) : x) + n(3)))), bip = 1 - bb - .012 - k - hr, h = hr + bip * (.313 + .024 * r.h - .011 * z[0] + n(4) * .012), ab = 1 - bb - .012, avg = h / ab, slg = (h + bip * .061 + bip * .012 + hr * 3) / ab, obp = h + bb + .012;
  return {main: ['OPS', Sim.f3(obp + slg)], line: [['타율', Sim.f3(avg)], ['출루율', Sim.f3(obp)], ['장타율', Sim.f3(slg)], ['OPS', Sim.f3(obp + slg)], ['홈런', Math.round(hr * 560)], ['도루', Math.round(Math.max(0, 6 + r.s * 11))]]};
}
// ── 몸값 ── 센터라인을 보면서 치기까지 하는 선수가 제일 비싸다. 수비보다 방망이, 불펜보다 선발
const POSV = {포수: .14, 유격수: .24, 중견수: .16, '2루수': .11, '3루수': .05, 우익수: -.02, 좌익수: -.05, '1루수': -.08, 지명타자: -.2, 선발투수: .2, 마무리투수: -.25, 불펜투수: -.55};
const bat = p => { const z = p.z || [0, 0, 0]; return p.r.k * .28 + p.r.b * .3 + p.r.p * .42 + p.r.h * .36 + z[0] * .1; };
const worth = p => (pit(p) ? Sim.lvl(p) * 1.05 : bat(p) * .95 + p.r.d * (/유격|중견|포수|2루/.test(p.pos) ? .17 : .09) + p.r.s * .06) + POSV[p.pos] + (!pit(p) && POSV[p.pos] > .1 && bat(p) > .25 ? .25 : 0);
// ── 960명 ──
function pool(s) {
  const r = R(s, 1), a = [], used = new Set(); for (const pos in MIX) for (let i = 0; i < MIX[pos] * NT; i++) { const P = /투수/.test(pos), age = clamp(Math.round(27.9 + g(r) * 4), 20, 35), q = -.78 + g(r) * .5 + (age < 23 ? -.25 : age > 33 ? -.1 : .04), off = {포수: -.25, '1루수': .38, 유격수: -.3, '2루수': -.22, '3루수': .08, 좌익수: .12, 우익수: .12, 중견수: -.1}[pos] || 0; let n; do n = Sim.kname(r, Y0 - age); while (used.has(n)); used.add(n);
    const o = {id: 'f' + a.length, n, pos, np: pos, age, t: -9, c: 1 + (r() * 4 | 0), r: P ? {k: q + g(r) * .44, b: q + g(r) * .44, p: q + g(r) * .5, h: q * .7 + g(r) * .34, st: pos === '선발투수' ? 14.6 + g(r) * .9 : 3} : {k: q + g(r) * .46, b: q + g(r) * .46, p: q + g(r) * .58 + off, h: q * .85 + g(r) * .42, s: g(r) * .7 + ({유격수: .5, 중견수: .6, '2루수': .4, 포수: -.8, '1루수': -.5}[pos] || 0), d: q * .45 + g(r) * .46 + ({유격수: .3, 중견수: .25, 포수: .2, '1루수': -.2, 좌익수: -.15}[pos] || 0)}, x: Sim.zero(P), z: Sim.style(r, pos, P), cw: 0, sv: clamp(age - 22 - (r() * 3 | 0), 0, 14)}; for (const k in o.r) o.r[k] = r2(o.r[k]); o.z = o.z.map(r2); o.pt = r2(age < 27 ? Sim.lvl(o) + Math.abs(g(r)) * .07 * (29 - age) : Sim.lvl(o)); a.push(o); }
  for (const P of [0, 1]) { const top = a.filter(p => pit(p) === !!P).sort((x, y) => Sim.lvl(y) - Sim.lvl(x)).slice(0, P ? 11 * NT : 10 * NT), m = mean(top.map(Sim.lvl)) - (P ? .1 : .12); a.forEach(p => { if (pit(p) === !!P) { HK.forEach(k => p.r[k] = r2(p.r[k] - m)); p.pt = r2(p.pt - m); } }); } return a;
}
// ── 출범 ──
const air = (s, y) => { const w = Sim.weather(s.seed, y); return {...w, hit: w.hit - .008}; };      // 우리 리그의 공기
function create(s, t) {
  const D0 = [...D.CLUBS]; if (t) [D0[0], D0[t]] = [D0[t], D0[0]]; const r = R(s, 2); const ps = {}; pool(s).forEach(p => ps[p.id] = p);
  s.G = {ps, teams: D0.map(() => ({bat: {}, bench: [], sp: [], rp: [], w: 0, l: 0, d: 0, log: []})), day: 0, seed: s.seed, env: air(s, 0), park: D0.map(n => LGE().of(n).hr), ph: D0.map(n => LGE().of(n).hit), names: D0, ids: {}, path: []};
  const ord = D0.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); s.fd = {ord, n: 0, pk: [], f: 'all', rk: null}; s.G.ord = [...ord].reverse().map(i => D0[i]); s.ord = ord.map(i => D0[i]);                                          // 지명 순서는 추첨, 라운드마다 거꾸로 돈다. 첫해 6월 신인 지명은 추첨의 반대 순서
}
const turnOf = (s, n) => { const rd = n / NT | 0, i = n % NT; return s.fd.ord[rd % 2 ? NT - 1 - i : i]; }, left = s => Object.values(s.G.ps).filter(p => p.t === -9), mine = s => s.fd.pk.map(i => s.G.ps[i]), over = s => s.fd.n >= ROUNDS * NT;
const err = s => s.org ? clamp(7 - Club().z(s, 'ana') * 2.2 - Club().z(s, 'sct') * 1.2 - Club().fac(s, 'vid') * .3, 2, 13) : 7;
// 우리 전력분석팀이 매긴 순위. 본 값이라 틀린 데가 있다
const look = (s, p) => worth(p) + Math.max(0, 27 - p.age) * (p.pt - Sim.lvl(p)) * .1 - Math.max(0, p.age - 30) * .07 + g(hx(s, p, 11)) * err(s) * .03;
function ranks(s) { if (!s.fd.rk) s.fd.rk = Object.values(s.G.ps).filter(p => p.t === -9 || s.fd.pk.includes(p.id) || p.fr).map(p => [p.id, look(s, p)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); return s.fd.rk; }
const NEED = {선발투수: 7, 불펜투수: 7, 포수: 2, '1루수': 2, '2루수': 2, 유격수: 2, '3루수': 2, 좌익수: 1.3, 중견수: 1.7, 우익수: 1.3};
// 구단마다 보는 눈이 다르다. 투수를 먼저 보는 곳, 어린 선수를 모으는 곳, 선구안을 보는 곳
function taste(s, t) { const o = Style().of(s.G.names[t]), r = rng(H(s.seed, 77, D.CLUBS.indexOf(s.G.names[t]))); return {pit: (r() - .5) * .3 + {old: .1, saber: -.05, front: 0, field: .03}[o.phil], age: {vet: -.05, mid: 0, youth: .06}[o.lean], eye: o.phil === 'saber' ? .12 : 0, glove: o.phil === 'old' || o.phil === 'field' ? .1 : 0}; }
function wants(s, t, p, have, w) { const need = NEED[p.pos] || 1, n = have[p.pos] || 0; return worth(p) + (pit(p) ? w.pit : w.eye * p.r.b + w.glove * p.r.d) + w.age * (27 - p.age) * .5 + Math.max(0, 27 - p.age) * (p.pt - Sim.lvl(p)) * .09 - Math.max(0, p.age - 31) * .06 - Math.max(0, n - need + 1) * .42 + (n === 0 && s.fd.n > 9 * NT ? .3 : 0); }
function ai(s, t) { const r = rng(H(s.seed, 78, s.fd.n)), have = {}, w = taste(s, t); Object.values(s.G.ps).forEach(p => { if (p.t === t) have[p.pos] = (have[p.pos] || 0) + 1; }); return left(s).map(p => [p, wants(s, t, p, have, w) + g(hx(s, p, 90 + t)) * .16]).sort((a, b) => b[1] - a[1])[r() < .8 ? 0 : 1][0]; }
function grab(s, p, t) { p.t = t; p.fr = (s.fd.n / NT | 0) + 1; s.fd.n++; if (t === 0) s.fd.pk.push(p.id); }
// 이번 라운드에 뽑는 차례. [팀, 이미 뽑았는지]
const lane = s => Array.from({length: NT}, (_, i) => { const n = (s.fd.n / NT | 0) * NT + i; return [turnOf(s, n), n < s.fd.n]; });
// 별표: 눈여겨본 선수를 적어 둔다
function star(o, id) { const a = o.st = o.st || [], i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else if (a.length < 40) a.push(id); }
// 우리 차례까지 다른 팀이 뽑는다
function roll(s) { const out = []; while (!over(s) && turnOf(s, s.fd.n) !== 0) { const t = turnOf(s, s.fd.n), p = ai(s, t); grab(s, p, t); out.push([t, p.id]); } s.fd.last = out; return over(s); }
function pick(s, id) { const p = s.G.ps[id]; if (!p || p.t !== -9 || over(s)) return; grab(s, p, 0); roll(s); }
// 팀장에게 맡긴다: 순위표에서 모자란 자리부터
function auto(s, n) { for (let i = 0; i < n && !over(s); i++) { const have = {}; mine(s).forEach(p => have[p.pos] = (have[p.pos] || 0) + 1); const p = left(s).map(p => [p, look(s, p) - Math.max(0, (have[p.pos] || 0) - NEED[p.pos] + 1) * .42]).sort((a, b) => b[1] - a[1])[0][0]; pick(s, p.id); } }
// 스카우트팀장의 추천 다섯 명과 이유. 뽑는 것은 단장이다
function advise(s, n = 5) {
  const have = {}; mine(s).forEach(p => have[p.pos] = (have[p.pos] || 0) + 1); const rk = ranks(s), free = left(s), all = free.map(p => [p, look(s, p) - Math.max(0, (have[p.pos] || 0) - NEED[p.pos] + 1) * .42]).sort((a, b) => b[1] - a[1]), out = [], cnt = {}, first = pos => rk.find(i => s.G.ps[i].t === -9 && s.G.ps[i].pos === pos), top = rk.find(i => s.G.ps[i].t === -9), jo = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
  for (const [p] of all) { if (out.length >= n) break; if ((cnt[p.pos] || 0) >= 2) continue; cnt[p.pos] = (cnt[p.pos] || 0) + 1; const h = have[p.pos] || 0; out.push([p.id, p.id === top ? '남은 선수 가운데 제일 좋게 봤어요.' : !h && s.fd.pk.length > 3 ? `아직 ${jo(p.pos, '이', '가')} 한 명도 없어요.` : p.id === first(p.pos) ? `남은 ${p.pos} 가운데 제일 나아요.` : p.age <= 23 ? `${p.age}살이에요. 오래 함께할 수 있어요.` : p.age >= 31 ? '나이는 있지만 바로 쓸 수 있어요.' : h < (NEED[p.pos] || 1) ? `${jo(p.pos, '이', '가')} 더 필요해요.` : '이 순번에 남아 있을 선수가 아니에요.']); }
  return out;
}
// 남은 512명은 추첨. 자리가 고르게 가도록 포지션마다 나눈다
function lottery(s) {
  const r = R(s, 5), G = s.G; while (!over(s)) auto(s, 1); const cnt = G.teams.map((_, t) => Object.values(G.ps).filter(p => p.t === t).length), rest = left(s).map(p => [r(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]).sort((a, b) => a.pos < b.pos ? -1 : a.pos > b.pos ? 1 : 0), have = G.teams.map((_, t) => { const o = {}; Object.values(G.ps).forEach(p => { if (p.t === t) o[p.pos] = (o[p.pos] || 0) + 1; }); return o; });
  for (const p of rest) { const t = G.teams.map((_, t) => t).filter(t => cnt[t] < CLUB).sort((a, b) => (have[a][p.pos] || 0) - (have[b][p.pos] || 0) || cnt[a] - cnt[b] || (a * 7 + p.age) % NT - (b * 7 + p.age) % NT)[0]; p.t = t; cnt[t]++; have[t][p.pos] = (have[t][p.pos] || 0) + 1; p.fr = 0; }
  const all = Object.values(G.ps); all.forEach(p => { p.sal = contract(p); Squad().mil(s, p); });
  for (let t = 0; t < NT; t++) { Career().relist(s, t); const q = Object.values(G.ps).filter(p => p.t === t); q.filter(p => p.farm && !p.fr).sort((x, y) => Sim.lvl(x) - Sim.lvl(y)).slice(0, Math.max(0, q.length - CLUB)).forEach(p => delete G.ps[p.id]); } s.cast = all.filter(p => p.t === 0 && p.fr && p.fr <= 4).map(p => ({id: p.id, n: p.n})); s.cast.forEach(c => { s.mem.push({y: 0, id: c.id, k: 'draft', t: `출범 드래프트 ${G.ps[c.id].fr}라운드에서 뽑음`}); s.rel[c.id] = 1; }); s.pb = Math.round(Squad().bill(s) * 10) / 10; s.fd = null; s.se = Year().newSe(s); s.se.fw = -1; globalThis.__folk.numbers(s); if (globalThis.__media) globalThis.__media.start(s);
}
// 첫 계약: 지명 순서대로 준다. 뽑히지 못한 선수는 최저연봉
const contract = p => p.fr ? Math.max(Squad().MIN, r2(6.2 * Math.pow(.872, p.fr - 1))) : Squad().MIN;
// ── 포지션 바꾸기 ── 봄마다 세 명까지. 가까운 자리일수록 쉽고, 몸과 센스와 수비코치와 캠프가 가른다
const KIN = (a, b) => { const S = (x, ...y) => x.every(q => y.includes(q)); if (a === b) return 1; const q = [a, b]; if (S(q, '유격수', '2루수')) return .8; if (S(q, '1루수', '3루수')) return b === '1루수' ? .86 : .5; if (S(q, '좌익수', '우익수')) return .9; if (a === '중견수' && /익수/.test(b)) return .9; if (/익수/.test(a) && b === '중견수') return .34; if (/유격|2루/.test(a) && b === '3루수') return .68; if (/유격|2루/.test(a) && b === '1루수') return .72; if (a === '3루수' && b === '2루수') return .4; if (a === '3루수' && b === '유격수') return .2; if (a === '1루수' && /2루|유격/.test(b)) return .05; if (/루수|유격/.test(a) && /좌익|우익/.test(b)) return .42; if (/2루|유격/.test(a) && b === '중견수') return .34; if (/익수|견수/.test(a) && b === '1루수') return .5; if (/익수|견수/.test(a) && /루수|유격/.test(b)) return .1; if (a === '포수' && b === '1루수') return .58; if (a === '포수' && /좌익|우익/.test(b)) return .34; if (a === '포수') return .1; if (b === '포수') return .04; if (a === '선발투수' && b === '불펜투수') return .93; if (/불펜|마무리/.test(a) && b === '선발투수') return .3; return .1; };
const SPOT = p => pit(p) ? ['선발투수', '불펜투수'] : ['포수', '1루수', '2루수', '3루수', '유격수', '좌익수', '중견수', '우익수'].filter(x => Sim.hands(p)[0] === 'R' || /1루|익수|견수/.test(x)), home = p => p.np || p.pos;
const body = (p, b) => pit(p) ? b === '선발투수' ? (p.r.b + p.r.h) * .12 + trait(p, 6) * .06 : 0 : ({'1루수': hands(p) * .1, '2루수': range(p) * .1 + hands(p) * .08, 유격수: range(p) * .1 + arm(p) * .1 + hands(p) * .06, '3루수': arm(p) * .12 + hands(p) * .07, 좌익수: range(p) * .08, 우익수: arm(p) * .1 + range(p) * .05, 중견수: range(p) * .15 + p.r.s * .05, 포수: arm(p) * .1 + hands(p) * .1}[b] || 0) + sense(p) * .09;
function odds(s, p, b) { const c = s.org ? Club().z(s, pit(p) ? 'pit' : b === '포수' ? 'cat' : 'def') : 0, cp = s.cmp && s.cmp.y === s.y ? s.cmp.v : 0, ph = Style().of(s.G.names[0]).phil; return clamp(KIN(home(p), b) + body(p, b) + c * .07 + cp * .035 + SO().z(p, 'smart') * .035 + (ph === 'field' || ph === 'old' ? .03 : 0) - Math.max(0, p.age - 28) * .02, .02, .97); }
const word = v => v > .8 ? '어렵지 않아요' : v > .55 ? '해 볼 만해요' : v > .3 ? '쉽지 않아요' : v > .12 ? '많이 어려워요' : '거의 안 돼요';
function convert(s, id, b) { const q = s.cv = s.cv && s.cv.y === s.y ? s.cv : {y: s.y, a: []}; if (q.a.length >= 3 || q.a.some(x => x.id === id)) return null; const p = s.G.ps[id], v = odds(s, p, b), u = rng(H(s.seed, s.y, 79, id.length, +id.replace(/\D/g, '') || 3))(), ok = u < v, half = !ok && u < v + .25, a = home(p); p.mp = p.mp || {}; if (ok) { p.mp[b] = r2(clamp(.6 + v * .35, .6, .97)); p.mp[a] = Math.max(p.mp[a] || 0, .95); } else if (half) p.mp[b] = Math.max(p.mp[b] || 0, .45); if (pit(p)) { if (ok) { p.np = p.pos = b; p.r.st = b === '선발투수' ? 14.6 : 3; if (b === '불펜투수') { p.r.k += .22; p.r.h += .1; } } else p.r.b -= .05; } else if (ok) p.pos = b; q.a.push({id, b, ok: ok ? 1 : half ? .5 : 0}); return ok ? 1 : half ? .5 : 0; }
// 낯선 자리에 서면 수비가 나빠진다. 익힌 만큼 덜하다
function cost(p, pos) { if (pos === '지명타자' || !p.np || pit(p)) return 0; const k = p.mp && p.mp[pos] || (p.np === pos ? 1 : KIN(p.np, pos) * .62 + clamp(sense(p), -1, 1.5) * .05); return k >= .97 ? 0 : (1 - k) * 1.9; }
return {lane, star, topVelo, PITCH, arsenal, pitches, thrown, air, ROUNDS, CLUB, MIX, GROUP, NEED, raw, seen, style, split, total, glove, project, worth, bat, pool, create, turnOf, left, mine, over, err, ranks, advise, roll, pick, auto, lottery, ai, KIN, SPOT, home, odds, word, convert, cost, velo, sense, taste};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./world.js'), () => require('./club.js'), () => require('./style.js'), () => require('./career.js'), () => require('./squad.js'), () => require('./abroad.js'), () => require('./season.js')] : [{rng, D}, Sim, World, () => globalThis.__club, () => globalThis.__style, () => Career, () => globalThis.__squad, () => Abroad, () => Year]));
globalThis.__found = Found;
if (typeof module !== 'undefined') module.exports = Found;
