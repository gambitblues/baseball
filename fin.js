// 재정: 구단주의 살림, 한 해 예산, 관중과 중계권, 샐러리캡, 가을야구 상금(docs/MONEY.md). 단위는 억
const Fin = (({rng}, Sim, Lg, Rec, Style, Club, Squad) => {
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10, now = s => Y0 + s.y, city = n => Lg.city(n), mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
// [이름, 말, 선수단 예산, 운영비, 성적이 좋을 때 더 주는 정도, 적자를 참는 정도]
const TYPE = {rich: ['통 큰 구단주', '이기는 데 쓰는 돈은 아끼지 않아요.', 13, 7, 1.2, 1], corp: ['계획대로 쓰는 구단주', '한 해 계획대로 쓰고, 성적이 나오면 더 내줘요.', 5, 3, 1.35, .6], plain: ['실속을 따지는 구단주', '버는 만큼 써요.', 0, 0, 1, .4], miser: ['깐깐한 구단주', '영수증을 하나하나 봐요.', -7, -5, .6, .2]};
const WHO = {강남: 'rich', 광주: 'rich', 제주: 'rich', 용산: 'corp', 수원: 'corp', 대전: 'corp', 대구: 'corp', 부산: 'corp', 울산: 'corp', 창원: 'corp', 잠실: 'plain', 인천: 'plain', 원주: 'plain', 전주: 'plain', 동대문: 'miser', 나주: 'miser'};
const type = n => WHO[city(n)] || 'plain', MK = {big: [6, 5], mid: [0, 0], small: [-5, -4]};
// ── 들어오는 돈 ── 중계권료는 전액을 열여섯 팀이 똑같이 나눈다. 표값도 조금씩 오른다
// 처음 스무 해 동안 리그가 자리를 잡고 그 뒤로는 비슷하다. 선수 몸값이 오르지 않으니 들어오는 돈도 끝없이 오르면 안 된다
const lift = y => Math.min(20, y) / 20, tv = y => Math.round(250 * (1 + 1.8 * lift(y))), price = y => .95 * (1 + .3 * lift(y));       // 표 한 장(만 원)
const fan = s => s.fan ?? (s.fan = 50);
const seats = (s, t, pct) => Lg.crowd(s.G.names[t], pct, (t === 0 ? (fan(s) - 50) * .0035 : 0) + Rec.pull(s, s.G.names[t]) * .03), gate = (s, t, pct) => r1(seats(s, t, pct) * 72 * price(s.y) / 1e4);
// ── 샐러리캡 ── 첫해 평균 연봉의 1.25배에서 시작해 스무 해에 걸쳐 2할 오른다
const pay = (s, t) => { const a = Object.values(s.G.ps).filter(p => p.t === t && Squad().kr(p)); return r1(t === 0 ? Squad().total(s) : a.map(p => Squad().worth(s, p)).sort((x, y) => y - x).slice(0, 45).reduce((x, y) => x + y, 0)); };
function cap(s) { const on = s.ps && s.ps.champ !== null; if (!s.sc && !on) return Math.max(40, Math.round(pay(s, 0) / 5) * 5); if (!s.sc) s.sc = Math.round(mean(s.G.teams.map((_, t) => pay(s, t))) * 1.25 / 5) * 5; return Math.round(s.sc * (1 + .2 * lift(s.y))); }
// ── 가을야구 상금 ── 가을야구 관중 수입의 55%를 순위대로 나눈다. 샐러리캡을 넘긴 팀은 절반만 받고 나머지는 다른 팀에 나눈다
// 가을야구는 늘 매진이다. [자리, 전체 좌석에서 차지하는 몫, 표값(만 원)]. 경기를 여는 데 45%를 쓰고 나머지를 상금으로 나눈다(기획자 확정: 2만 원부터 VIP석 20만 원까지)
const SEATS = [['외야석', .48, 2], ['내야석', .34, 5], ['테이블석', .14, 10], ['VIP석', .04, 20]], FALLT = SEATS.reduce((a, x) => a + x[1] * x[2], 0);
const SHARE = {champ: 40, ru: 20, cs: 8, top: 8, po: 4};
function prizes(s) {
  const P = s.ps, G = s.G, fall = r1((P.home || []).reduce((a, t) => a + Lg.of(G.names[t]).seat, 0) * FALLT / 1e4), pool = r1(fall * .55), C = cap(s), won = {}, add = (t, n, k) => (won[t] = won[t] || []).push([k, n]);
  add(P.champ, SHARE.champ, '우승'); const last = P.hist.at(-1); add(last[2], SHARE.ru, '준우승'); P.hist.slice(2, 4).forEach(h => add(h[2], SHARE.cs, '챔피언십시리즈')); P.hist.slice(0, 2).forEach(h => add(h[2], SHARE.po, '플레이오프')); ['C', 'S'].forEach(k => add(P.L[k][0], SHARE.top, '정규시즌 1위'));
  let back = 0; const a = Object.entries(won).map(([t, v]) => { t = +t; const over = pay(s, t) > C, v0 = v.reduce((x, y) => x + y[1], 0) / 100 * pool; if (over) back += v0 / 2; return {t, v: r1(over ? v0 / 2 : v0), why: v.map(x => x[0]), over: over ? 1 : 0}; }); const ok = a.filter(x => !x.over); (ok.length ? ok : a).forEach((x, _, z) => x.v = r1(x.v + back / z.length)); return {pool, fall, cap: C, a: a.sort((x, y) => y.v - x.v)};
}
// ── 한 해의 장부 ── 시즌이 끝난 날 적는다
function close(s) {
  const G = s.G, T = G.teams[0], n = G.names[0], q = prizes(s), me = q.a.find(x => x.t === 0), pr = me ? me.v : 0, g = gate(s, 0, Sim.pct(T)), ad = r1((6 + Lg.of(n).pop * .28 + Rec.pull(s, n) * 6) * (1 + .4 * lift(s.y))), t = r1(tv(s.y) / NT), fx = r1(Object.values(G.ps).filter(p => p.t === 0 && (p.fx || p.aq)).reduce((a, p) => a + (p.pay || 20), 0) * .125), pl = Squad().total(s), ob = s.org ? r1(s.ob - Math.max(0, Club().left(s))) : 0, rk = Sim.rank(G), y = TYPE[type(n)];
  const inn = [['관중 수입', g], ['중계권료', t], ['광고와 상품', ad], ['가을야구 상금', pr]], out = [['국내 선수 연봉', pl], ['외국인 선수', fx], ['구단 운영비', ob]], net = r1(inn.reduce((a, x) => a + x[1], 0) - out.reduce((a, x) => a + x[1], 0));
  const fin = s.ps.champ === 0 ? 12 : s.ps.last && s.ps.last.name === '한국시리즈' ? 8 : s.ps.last && s.ps.last.name === '챔피언십시리즈' ? 5 : rk <= 3 ? 3 : rk <= 5 ? 0 : -2;
  (s.bk = s.bk || []).push({y: now(s), t: city(n), inn, out, net, crowd: seats(s, 0, Sim.pct(T)), rk}); s.bonus = {base: r1(fin > 0 ? fin * y[4] : fin), prize: r1(pr * .2), gate: r1(clamp((g - gate({...s, fan: 50, G}, 0, .5)) * .12, -3, 5))}; s.prz = q; people(s); return q;
}
// 한 해 동안 구장에 온 사람
function people(s) { const G = s.G; (s.att = s.att || []).push([now(s), G.names.reduce((a, _, t) => a + seats(s, t, Sim.pct(G.teams[t])) * 72, 0)]); }
// 새해 예산. 구단주의 씀씀이와 시장이 바탕이고 지난해 성적과 상금이 더해진다
function assign(s) {
  const n = s.G.names[0], ty = TYPE[type(n)], m = MK[Style().of(n).market], up = Math.min(s.y, 20) * .9, b = s.bonus || {base: 0, prize: 0, gate: 0}; s.pf = r1((s.pf || 0) * .5 + b.base); const add = b.prize + b.gate + (s.ask5 || 0); s.ask5 = 0;
  const cap_ = r1(clamp(42 + ty[2] + m[0] + up + s.pf + add * .7, 26, 110)), ob = r1(ty[3] + m[1] + s.pf * .5 + add * .3);
  s.ag = {y: s.y, type: type(n), rows: [[ty[0], r1(42 + ty[2])], ['시장 크기', m[0]], ['물가', r1(up)], ['지난해 성적', s.pf], ['상금', b.prize], ['관중', b.gate]].filter(x => x[1]), cap: cap_, mv: 0}; s.bonus = null; return {cap: cap_, ob};
}
// 선수단 예산과 운영비를 서로 옮긴다. 5억씩, 한 해에 네 번까지
function shift(s, d) { const a = s.ag; if (!a || a.y !== s.y || (a.mn ?? Math.abs(a.mv)) >= 4) return false; if (d > 0 && Club().left(s) < 5 || d < 0 && s.cash < 5) return false; a.mn = (a.mn ?? Math.abs(a.mv)) + 1; a.mv += d; s.cash = r1(s.cash + d * 5); s.cap = r1(s.cap + d * 5); s.ob = r1(s.ob - d * 5); return true; }
// 다른 팀의 살림. 돈이 많으면 조금 유리하지만 전부는 아니다
const purse = (s, t) => { const n = s.G.names[t], k = {rich: .8, corp: .35, plain: 0, miser: -.6}[type(n)] + {big: .3, mid: 0, small: -.3}[Style().of(n).market]; return clamp(k, -1, 1.1); };
// ── 연봉의 흐름 ── 지금 계약이 몇 년 남았고 해마다 얼마가 나가는지
function flow(s, years = 5) {
  const y0 = now(s), a = Object.values(s.G.ps).filter(p => p.t === 0 && Squad().kr(p)).map(p => { const c = s.ct[p.id]; return {id: p.id, n: p.n, pos: p.pos, age: p.age, a: Squad().wage(s, p), f: c ? c.a : 0, farm: p.farm ? 1 : 0, y: c ? c.y : 0, fa: c ? y0 + c.y : null, sv: Squad().sv(p)}; }).sort((x, z) => z.a - x.a), rows = Array.from({length: years}, (_, i) => { const ct = r1(a.filter(x => x.y > i).reduce((v, x) => v + (i ? x.f : x.a), 0)), base = r1(a.filter(x => !x.y).reduce((v, x) => v + x.a, 0)); return {y: y0 + i, ct, base: i ? 0 : base, cap: Math.round(cap(s) * Math.pow(1.03, i))}; }); return {a, rows, soon: a.filter(x => x.y === 1)};
}
return {people, SEATS, FALLT, TYPE, type, tv, price, fan, seats, gate, pay, cap, prizes, close, assign, shift, purse, flow, SHARE, r1};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./league.js'), require('./rec.js'), () => require('./style.js'), () => require('./club.js'), () => require('./squad.js')] : [{rng}, Sim, Lg, Rec, () => globalThis.__style, () => globalThis.__club, () => globalThis.__squad]));
globalThis.__fin = Fin;
if (typeof module !== 'undefined') module.exports = Fin;
