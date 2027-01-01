// 기록실: 한 시즌 최고, 통산 최고, 해마다의 왕, 팀의 발자취, 명문의 이름(docs/HISTORY.md)
const Rec = (({rng}, Sim, Lg) => {
const now = s => Y0 + s.y, pit = p => 'st' in p.r, KEEP = 10, clean = n => String(n).replace(/\u00a0/g, ' '), city = n => clean(n).split(' ')[0];
const f2 = v => v.toFixed(2), f3 = v => Sim.f3(v), F = {타율: f3, OPS: f3, 평균자책: f2, WHIP: f2, 이닝: v => Sim.ip(v)}, UNIT = {홈런: '개', 안타: '개', 타점: '점', 득점: '점', 도루: '개', 다승: '승', 탈삼진: '개', 세이브: '개', 홀드: '개'}, LOW = {평균자책: 1, WHIP: 1};
const say = (k, v) => F[k] ? F[k](v) : v + (UNIT[k] || '');
const ONE = {bat: {홈런: x => x.HR, 안타: x => x.H, 타율: x => x.PA >= 446 ? Sim.avg(x) : null, 타점: x => x.RBI, OPS: x => x.PA >= 446 ? Sim.ops(x) : null, 득점: x => x.R, 도루: x => x.SB}, pit: {다승: x => x.W, 평균자책: x => x.O >= 432 ? Sim.era(x) : null, 탈삼진: x => x.K, 세이브: x => x.SV, 홀드: x => x.HD, WHIP: x => x.O >= 432 ? Sim.whip(x) : null, 이닝: x => x.O}};
const CAR = {bat: {홈런: 'HR', 안타: 'H', 타점: 'RBI', 득점: 'R', 도루: 'SB'}, pit: {다승: 'W', 탈삼진: 'K', 세이브: 'SV', 홀드: 'HD', 이닝: 'O'}};
const KING = ['홈런', '안타', '타율', '타점', '도루', '다승', '평균자책', '탈삼진', '세이브'];
const of = s => s.rb = s.rb || {one: {}, car: {}, king: [], tm: {}, tt: {}};
const put = (a, e, low, same) => { const i = same ? a.findIndex(same) : -1; if (i >= 0) a.splice(i, 1); a.push(e); a.sort((x, y) => low ? x[0] - y[0] : y[0] - x[0]); a.length = Math.min(a.length, KEEP); };
// 시즌이 끝나면 적는다. 구단주가 평가하기 전에, 통산에 올해를 더하기 전에 부른다
function close(s) {
  const B = of(s), G = s.G, y = now(s), all = Object.values(G.ps).filter(p => p.t >= 0), K = {y};
  for (const g of ['bat', 'pit']) { const a = all.filter(p => pit(p) === (g === 'pit'));
    for (const k in ONE[g]) { const L = B.one[k] = B.one[k] || [], v = a.map(p => [ONE[g][k](p.x), p.n, city(G.names[p.t]), y]).filter(e => e[0]).sort((m, n) => LOW[k] ? m[0] - n[0] : n[0] - m[0]).slice(0, KEEP); if (KING.includes(k) && v[0]) K[k] = [v[0][1], v[0][2], v[0][0]]; v.forEach(e => put(L, e, LOW[k])); }
    for (const k in CAR[g]) { const L = B.car[k] = B.car[k] || [], q = CAR[g][k]; L.forEach(e => { const p = G.ps[e[3]]; e[4] = p && p.t >= 0 ? 1 : 0; }); a.map(p => [(p.tot && p.tot[q] || 0) + p.x[q], p]).filter(e => e[0]).sort((m, n) => n[0] - m[0]).slice(0, KEEP).forEach(([v, p]) => put(L, [v, p.n, city(G.names[p.t]), p.id, 1], 0, e => e[3] === p.id)); } }
  B.king.push(K);
  const P = s.ps, last = P.hist.at(-1), ru = last[2], po = new Set([...P.L.C, ...P.L.S]);
  G.teams.forEach((T, t) => { const c = city(G.names[t]), q = B.tm[c] = B.tm[c] || {w: 0, l: 0, d: 0, ch: [], ru: [], fall: 0, top: 0}; q.w += T.w; q.l += T.l; q.d += T.d; if (P.champ === t) q.ch.push(y); if (ru === t) q.ru.push(y); if (po.has(t)) q.fall++; if (P.L.C[0] === t || P.L.S[0] === t) q.top++;
    const b = {}, p = {}; all.forEach(z => { if (z.t !== t) return; const d = pit(z) ? p : b; for (const k in z.x) d[k] = (d[k] || 0) + z.x[k]; }); const V = {'한 시즌 최다승': T.w, '팀 타율': Sim.avg(b), '팀 홈런': b.HR, '팀 득점': b.R, '팀 도루': b.SB, '팀 평균자책': Sim.era(p)}; for (const k in V) put(B.tt[k] = B.tt[k] || [], [V[k], c, y], k === '팀 평균자책'); });
}
const tsay = (k, v) => k === '팀 타율' ? f3(v) : k === '팀 평균자책' ? f2(v) : v + ({'한 시즌 최다승': '승', '팀 득점': '점'}[k] || '개');
// ── 명문 ── 우승은 오래 남고, 가까운 해의 성적이 더 크다
function fame(s, name) { const q = of(s).tm[city(name)]; if (!q) return 0; const y = now(s), w = a => a.reduce((v, x) => v + Math.pow(.9, y - x), 0); return w(q.ch) * 3 + w(q.ru) + q.ch.length * .5; }
function title(s, name) { const q = of(s).tm[city(name)], y = now(s); if (!q) return ''; if (q.ch.filter(x => y - x < 5).length >= 3) return '왕조'; const v = fame(s, name); return q.ch.length >= 3 && v >= 5 ? '명문' : v >= 3.2 && q.ch.length + q.ru.length >= 2 ? '강호' : ''; }
const rank = {왕조: 3, 명문: 2, 강호: 1, '': 0}, pull = (s, name) => rank[title(s, name)];
// FA와 다른 팀으로 가는 선수는 이름값과 돈이 있는 팀을 먼저 본다
function dest(s, r, not = [], money = () => 0) { const a = s.G.names.map((n, t) => [t, not.includes(t) || t === 0 ? 0 : Math.exp(pull(s, n) * .4 + money(t) * .45)]), S = a.reduce((v, x) => v + x[1], 0); let u = r() * S; for (const [t, w] of a) if ((u -= w) < 0 && w) return t; return a.filter(x => x[1]).at(-1)[0]; }
return {of, close, say, tsay, fame, title, pull, dest, ONE, CAR, KING, LOW, city};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./league.js') : Lg);
globalThis.__rec = Rec;
if (typeof module !== 'undefined') module.exports = Rec;
