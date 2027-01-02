// 캠프와 시범경기. 마무리캠프 3주, 스프링캠프 6주(1월 25일~3월 5일), 시범경기(3월 8일~20일). 명단과 훈련은 현장이 정한다(field.js, docs/CAMP.md)
const Camp = (({rng, remember}, Sim, Soul, World, Days, Club, Year, Trade) => {
const HK = ['k', 'b', 'p', 'h'], H = World.H, g = Sim.gauss, pit = p => 'st' in p.r, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), jo = (...a) => Year().jo(...a), ours = s => Object.values(s.G.ps).filter(p => p.t === 0);
const KIND = {f: ['마무리캠프', 3, 28, 12], s: ['스프링캠프', 6, 45, 32]};
// 이번 주에 힘을 줄 것: [이름, 말, 성장, 다칠 위험]
const FOCUS = {basic: ['기본기', '던지고 받고 치는 것부터 다시', 1.2, 1], body: ['체력', '뛰고 들고 많이 먹고', .85, .6], game: ['실전', '청백전과 라이브 배팅', 1.1, 1.5], rest: ['쉬어 가기', '오전만 하고 푹 잔다', .5, .25]};
const room = p => Math.max(.1, Math.min(1, (p.pt - Sim.lvl(p)) * 1.1 + .12));
// 팀장과 감독이 추천하는 명단
function suggest(s, k) { const a = ours(s).filter(p => !p.dl), [, , max] = KIND[k]; if (k === 'f') return a.filter(p => p.age <= 29 && !p.fx && !p.aq).sort((x, y) => y.pt * .7 + room(y) - Math.max(0, y.age - 24) * .12 - x.pt * .7 - room(x) + Math.max(0, x.age - 24) * .12).slice(0, max - 2).map(p => p.id); const one = a.filter(p => !p.farm), two = a.filter(p => p.farm).sort((x, y) => y.pt + Sim.lvl(y) * .6 - x.pt - Sim.lvl(x) * .6); return [...one, ...two].slice(0, max - 3).map(p => p.id); }
// 선수단은 봄에 76명까지. 겨울에 전역, 육성선수, 2차 드래프트가 겹쳐 넘치면 2군 끝자리부터 보낸다
const FULL = 76;
function thin(s) { const one = ours(s).filter(p => !p.farm).length, out = Club().trim(s, Math.max(20, FULL - one)); out.forEach(p => Career.quit(s, p, '방출')); return out.map(p => p.n); }
function open(s, k) { const [, n] = KIND[k], bye = k === 's' && s.y && s.org ? thin(s) : []; s.cw = {k, y: s.y, w: 0, n, in: suggest(s, k), fo: 'basic', star: [], rep: null, all: {}}; if (bye.length) s.cw.bye = bye; }
const pool = (s, k) => ours(s).filter(p => k === 'f' ? !p.fx && !p.aq : 1);
const SAY = {
  pu: ['직구가 미트에 박히는 소리가 달라졌어요.', '볼넷이 줄었어요. 포수가 안 움직여요.', '새로 배운 변화구가 이제 떨어져요.', '투구 폼이 작아졌는데 공은 더 빨라요.', '공 오십 개를 던지고도 더 던지겠대요.'],
  hu: ['밀어 친 타구가 담장까지 가요.', '떨어지는 공을 참기 시작했어요.', '수비에서 첫발이 반 박자 빨라졌어요.', '배트 나오는 길이 짧아졌어요.', '라이브 배팅에서 제일 많이 넘겼어요.'],
  pd: ['팔이 자꾸 벌어져요. 본인도 답답해해요.', '구속이 안 올라와요. 조금 더 봐야겠어요.'], hd: ['타이밍을 잃었어요. 배트가 늦어요.', '욕심을 부리다 폼이 커졌어요.'],
  v: ['몸을 잘 만들어 왔어요. 걱정할 게 없어요.', '젊은 선수들한테 밥을 사 주고 있어요.']};
// 한 주가 지난다. 누가 얼마나 늘었는지 코치들이 적어 온다
function week(s) {
  const c = s.cw, r = rng(H(s.seed, s.y, c.k.charCodeAt(0), c.w, 771)), F = FOCUS[c.fo], z = k => s.org ? Club().z(s, k) : 0, cp = c.k === 's' && s.cmp && s.cmp.y === s.y ? s.cmp.v : 0, on = new Set(c.in), rows = [], hurt = [], tr = clamp(1 - z('trn') * .13 - (s.fac ? s.fac.med || 0 : 0) * .04, .5, 1.5);
  for (const p of ours(s)) { if (p.dl) continue; const a = p.age, age = a <= 22 ? 1.6 : a <= 25 ? 1.25 : a <= 28 ? .75 : a <= 31 ? .3 : .05, st = c.star.includes(p.id), inn = on.has(p.id), v = (.02 * age * room(p) * F[2] * (1 + z(pit(p) ? 'pit' : 'bat') * .1 + z('dev') * .06 + z('trn') * .05 + cp * .06) * Soul.grow(p, 1) * (st ? 2.3 : 1) + g(r) * .016) * (inn ? 1 : .35); HK.forEach(k => p.r[k] += v); if (!pit(p)) p.r.d += v * .4; c.all[p.id] = Math.round(((c.all[p.id] || 0) + v) * 1000) / 1000; if (inn) rows.push([p, v, st]);
    if (inn && r() < .0055 * Soul.risk(p) * F[3] * tr * (a > 31 ? 1.4 : 1)) { const n = 8 + (r() * 24 | 0), w = Year().HURT[pit(p) ? 'pit' : 'bat'][r() * 6 | 0]; hurt.push([p.id, p.n, w, c.k === 'f' ? '겨울에 쉬면 나아요' : n > 20 ? '개막에 못 맞춰요' : '개막 무렵에 돌아와요']); if (c.k === 's') { p.dl = 1; (s.G.inj = s.G.inj || []).push({id: p.id, t: 0, d: Math.max(1, n - (5 - c.w) * 4), n, w}); c.in = c.in.filter(x => x !== p.id); c.star = c.star.filter(x => x !== p.id); } } }
  rows.sort((a, b) => b[1] - a[1]); const pickT = (p, up) => { const a = SAY[(pit(p) ? 'p' : 'h') + (up ? 'u' : 'd')], u = s.cmu = s.cmu || {}, k = (pit(p) ? 'p' : 'h') + up; return a[u[k] = ((u[k] ?? (s.seed % a.length)) + 1) % a.length]; }, top = [...rows.filter(x => x[2]), ...rows.filter(x => !x[2]).slice(0, 4)].slice(0, 5), low = rows.at(-1); c.rep = {w: c.w + 1, f: c.fo, a: top.map(([p, v, st]) => [p.id, p.n, v > .006 ? pickT(p, 1) : p.age > 30 ? SAY.v[p.n.charCodeAt(1) % 2] : pickT(p, 0), v > .045 ? 2 : v > .006 ? 1 : v > -.01 ? 0 : -1, st ? 1 : 0]), low: low && low[1] < -.02 ? [low[0].id, low[0].n, pickT(low[0], 0), -1, 0] : null, hurt}; c.w++; return c.w >= c.n;
}
// 캠프를 마치며: 제일 많이 는 선수들. 다른 팀도 그동안 놀지 않았다
function done(s) { const c = s.cw, a = Object.entries(c.all).map(([i, v]) => [s.G.ps[i], v]).filter(x => x[0]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([p, v]) => [p.id, p.n, p.pos, p.age, v]); a.slice(0, 2).forEach(x => { if (x[4] > .15) { Year().track(s, s.G.ps[x[0]]); remember(s, x[0], 'camp', `${KIND[c.k][0]}에서 제일 많이 큼`, .3); } }); const e = .62 * c.n * .02; Object.values(s.G.ps).forEach(p => { if (p.t > 0 && p.age <= 28) { const v = e * (p.age <= 22 ? 1.6 : p.age <= 25 ? 1.25 : .75) * room(p); HK.forEach(k => p.r[k] += v); } }); c.end = a; return a; }
// ── 시범경기 ── 기록은 남지 않지만 2군 선수에게는 기회다
function exOpen(s) { Trade().mend(s); const r = rng(H(s.seed, s.y, 772)), n = Days.spring(Y0 + s.y).length; s.ex = {i: 0, n, st: {}, log: [], op: Array.from({length: n}, () => 1 + (r() * (NT - 1) | 0))}; }
function exDay(s) {
  const e = s.ex, G = s.G, t = e.op[e.i], r = rng(H(s.seed, s.y, e.i, 773)), home = e.i % 2, T = G.teams[0], mix = {bat: {...T.bat}, bench: [...T.bench], sp: [T.sp[e.i % 5]], rp: [...T.rp], w: 0, l: 0, d: 0, log: []}, two = ours(s).filter(p => p.farm && !p.dl).sort((a, b) => b.pt + Sim.lvl(b) - a.pt - Sim.lvl(a)).slice(0, 12), used = new Set();
  const swaps = Math.max(1, 4 - (e.i / 4 | 0)); for (let j = 0; j < swaps; j++) { const p = two.filter(p => !used.has(p.id))[r() * Math.max(1, two.length - used.size) | 0]; if (!p) continue; used.add(p.id); if (pit(p)) mix.rp[3 + j] = p.id; else { const pos = mix.bat[p.pos] ? p.pos : p.pos === '외야수' ? '좌익수' : p.pos === '내야수' ? '2루수' : '지명타자'; mix.bat[pos] = p.id; } }
  const O = G.teams[t], ids = new Set([...Object.values(mix.bat), ...mix.bench, ...mix.sp, ...mix.rp, ...Object.values(O.bat), ...O.bench, ...O.sp, ...O.rp]), ps = {}; ids.forEach(i => { const p = G.ps[i]; if (p) ps[i] = {...p, x: Sim.zero(pit(p)), r: {...p.r, ...(pit(p) && p.r.st > 8 ? {st: 8 + e.i * .5} : {})}, u: undefined, u2: undefined, dl: 0}; }); const op = {...O, sp: [O.sp[e.i % 5]], log: [], w: 0, l: 0, d: 0}, q = Sim.game({world: 1, ps, teams: home ? [mix, op] : [op, mix], day: 0, env: G.env, park: [1, 1], names: []}, 0, 1, r, {last: 10, sp: [0, 0]}), me = home ? q.sc[1] : q.sc[0], it = home ? q.sc[0] : q.sc[1];
  for (const i in ps) { const p = ps[i]; if (G.ps[i].t !== 0 || !(p.x.PA || p.x.O)) continue; const o = e.st[i] = e.st[i] || {}; for (const k of pit(p) ? ['O', 'ER', 'H', 'BB', 'K', 'W', 'L', 'SV', 'HD', 'BS', 'GS', 'G', 'R', 'HR'] : ['PA', 'AB', 'H', 'D', 'T', 'HR', 'RBI', 'R', 'BB', 'K', 'SB', 'G']) o[k] = (o[k] || 0) + (p.x[k] || 0); }
  const best = Object.entries(ps).filter(([i, p]) => G.ps[i].t === 0 && (p.x.PA > 1 || p.x.O > 2)).map(([i, p]) => [p, pit(p) ? p.x.O * .25 - p.x.ER + p.x.K * .25 : p.x.H + p.x.HR * 2 + p.x.RBI * .5]).sort((a, b) => b[1] - a[1])[0][0]; e.log.unshift([t, home, me, it, best.id, pit(best) ? `${Sim.ip(best.x.O)}이닝 ${best.x.ER ? best.x.ER + '자책' : '무실점'}` : `${best.x.AB}타수 ${best.x.H}안타${best.x.HR ? ` ${best.x.HR}홈런` : ''}`]); e.i++; return e.i >= e.n;
}
// 시범경기에서 눈에 띈 2군 선수
function rising(s) { const e = s.ex; return Object.entries(e.st).map(([i, x]) => [s.G.ps[i], x]).filter(([p, x]) => p && p.farm && p.t === 0 && !p.dl && !p.dev && (pit(p) ? x.O >= 9 : x.PA >= 7)).map(([p, x]) => [p, x, pit(p) ? 4.5 - Sim.era(x) : (Sim.ops(x) - .73) * 8]).filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 4); }
function up(s, id) { const G = s.G, T = G.teams[0], p = G.ps[id]; if (!p || !p.farm) return null; let slot; if (pit(p)) { const i = T.rp.map((q, i) => [Sim.lvl(G.ps[q]), i]).filter(x => x[1] > 2).sort((a, b) => a[0] - b[0])[0][1]; slot = ['rp', i]; } else { const c = p.pos === '포수', a = T.bench.map((q, i) => [G.ps[q], i]).filter(([q]) => (q.pos === '포수') === c).sort((x, y) => Sim.lvl(x[0]) - Sim.lvl(y[0])); if (!a.length) return null; slot = ['bench', a[0][1]]; } const out = G.ps[T[slot[0]][slot[1]]]; Club().place(s, slot, id); return out; }
return {KIND, FULL, FOCUS, suggest, open, pool, week, done, exOpen, exDay, rising, up, room};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./soul.js'), require('./world.js'), require('./days.js'), () => require('./club.js'), () => require('./season.js'), () => require('./trade.js')] : [{rng, remember}, Sim, Soul, World, Days, () => globalThis.__club, () => Year, () => globalThis.__trade]));
globalThis.__camp = Camp;
if (typeof module !== 'undefined') module.exports = Camp;
