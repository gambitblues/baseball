// 현장: 라인업과 등말소, 캠프는 감독과 코치가 정한다. 단장은 보고를 받고, 이상하면 감독과 만나서 말한다(docs/FIELD.md)
const Field = (({rng, remember}, Sim, World, Club, Career, Camp, Year) => {
const H = World.H, g = Sim.gauss, pit = p => 'st' in p.r, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), key = p => [...String(p.id)].map(c => c.charCodeAt(0)), jo = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b), pick = (r, a) => a[r() * a.length | 0];
const boss = s => s.org && s.org.mgr && Club().who(s, s.org.mgr.id), name = s => { const b = boss(s); return b ? b.n : '감독대행'; };
// 감독이 선수를 잘못 보는 정도. 경기 운영과 기강이 좋은 감독일수록 정확하다
const blur = s => { const b = boss(s); return b ? clamp(.24 - (Club().main(b, 'mgr') - 52) * .011, .03, .42) : .36; };
// 이 감독이 이 선수를 얼마나 좋게, 나쁘게 보나. 한 해 동안 바뀌지 않는다
const eye = (s, p) => { const b = boss(s); return g(rng(H(s.seed, s.y, 611, b ? b.b + b.n.charCodeAt(1) : 7, ...key(p)))) * blur(s); };
// 단장과 감독의 사이(0~100)와 이달에 만난 횟수
const TALKS = 2;
function book(s) { const id = s.org && s.org.mgr ? s.org.mgr.id : '', t = s.mt && s.mt.id === id ? s.mt : s.mt = {id, v: 60, n: 0, m: '', r: null}, m = s.y + ':' + (s.se ? s.se.m : -1); if (t.m !== m) { if (t.m) t.v = Math.min(75, t.v + 3); t.m = m; t.n = 0; t.r = null; } return t; }
const left = s => Math.max(0, TALKS - book(s).n);
const mood = s => { const v = book(s).v; return v >= 62 ? '감독은 단장을 믿고 있어요.' : v >= 42 ? '감독과는 할 말은 하는 사이예요.' : v >= 25 ? '감독이 간섭이 잦다고 느껴요.' : '감독이 단장실 전화를 잘 안 받아요.'; };
const at = (s, [k, i]) => s.G.teams[0][k][i];
const SAY = {
  why: ['“제가 본 훈련으로는 지금 이 선수가 제일 낫습니다.”', '“더그아웃에서 이 선수가 있어야 팀이 돌아갑니다.”', '“요즘 몸이 제일 좋습니다. 믿고 맡기고 있어요.”', '“성적이 아쉬운 건 압니다. 조금만 더 보겠습니다.”'],
  ok: ['“안 그래도 저도 고민하던 자리입니다. 내일부터 {n|을|를} 쓰겠습니다.”', '“단장님 말씀도 일리가 있네요. {n|을|를} 한번 써 보죠.”', '“좋습니다. 대신 며칠 못 쳐도 바로 빼지는 않을 겁니다.”'],
  okp: ['“{n|이|가} 던지는 걸 저도 봤습니다. 바꿔 보겠습니다.”', '“그러죠. 투수코치하고 얘기해 두겠습니다.”'],
  worse: ['“{n|은|는} 아직 그 자리를 맡길 만큼이 아닙니다.”', '“솔직히 말씀드리면 지금 선수보다 나은 점을 못 찾겠습니다.”'],
  farm: ['“2군 기록이 1군에서 그대로 나오지는 않습니다. 더 보고 올리겠습니다.”', '“{n|은|는} 2군에서 매일 뛰는 게 지금은 더 좋습니다.”'],
  flow: ['“지금 흐름을 깨고 싶지 않습니다. 이대로 가게 해 주십시오.”', '“선수들이 보고 있습니다. 이유 없이 바꾸면 안 됩니다.”'],
  cold: ['“라인업은 제가 짭니다. 그러라고 저를 부르신 것 아닙니까.”', '“이 얘기는 여기까지 하시죠.”']};
const fill = (t, n) => t.replace(/\{n\|([^|]+)\|([^}]+)\}/g, (_, a, b) => jo(n, a, b));
// 왜 이 선수를 쓰는지
const why = (s, sl) => { const p = s.G.ps[at(s, sl)], r = rng(H(s.seed, s.y, 612, ...key(p))); return p.age <= 23 ? '“지금 써야 큽니다. 실수해도 계속 내보낼 겁니다.”' : p.age >= 34 ? '“나이는 있어도 큰 경기에서 이만한 선수가 없습니다.”' : pick(r, p.x.PA > 40 || p.x.O > 30 ? SAY.why : SAY.why.slice(0, 3)); };
// 바꾸면 얼마나 나아지나. 지명타자 자리는 방망이만, 지명타자와 수비수가 자리를 맞바꾸면 수비만 본다
const hit = p => (p.r.k * .3 + p.r.b * .3 + p.r.p * .5 + p.r.h * .5) / 1.2;
const gain = (s, [k, i], p, cur) => { const e = eye(s, p) - eye(s, cur), dh = s.G.teams[0].bat.지명타자; return k !== 'bat' ? Sim.lvl(p) - Sim.lvl(cur) + e : dh === p.id ? (p.r.d - cur.r.d) * .8 + e * .5 : i !== '지명타자' ? Sim.lvl(p) - Sim.lvl(cur) + e : spot(s, p.id) && spot(s, p.id)[0] === 'bat' ? (cur.r.d - p.r.d) * .8 + e * .5 : hit(p) - hit(cur) + e; };
// 이 자리에 다른 사람을 써 보자고 한다
function meet(s, sl, id) {
  const t = book(s), G = s.G, cur = G.ps[at(s, sl)], p = G.ps[id]; if (!p || !cur || t.n >= TALKS || !Club().options(s, sl).some(q => q.id === id)) return null; const r = rng(H(s.seed, s.y, G.day, 613, t.n, ...key(p))), up = gain(s, sl, p, cur), cold = t.v < 25, x = .34 + up * .95 + (t.v - 55) / 110 - (p.farm ? .08 : 0), ok = !cold && r() < clamp(x, .03, .94); t.n++;
  const say = ok ? pick(r, pit(p) ? SAY.okp : SAY.ok) : pick(r, cold ? SAY.cold : up < -.25 ? SAY.worse : p.farm ? SAY.farm : SAY.flow); if (ok) Club().place(s, sl, id); t.v = clamp(t.v - (ok ? 2 : 7), 0, 100); return t.r = {ok: ok ? 1 : 0, t: fill(say, p.n), id, cur: cur.id, sl: sl.join(':')};
}
// ── 단장 몫 ── 엔트리 가운데 세 자리는 단장이 고른다. 2군 선수를 추천하고 1군의 누구와 바꿀지 말한다. 어느 자리에서 뛸지는 그대로 감독이 정한다
const QUOTA = 3;
const picks = s => { const q = s.gp && s.gp.y === s.y ? s.gp : s.gp = {y: s.y, a: []}; q.a = q.a.filter(i => s.G.ps[i] && s.G.ps[i].t === 0 && !s.G.ps[i].farm); return q.a; };
const ready = s => ['month', 'day', 'exh'].includes(s.step) && !!s.org, ours = s => Object.values(s.G.ps).filter(p => p.t === 0);
// 추천할 수 있는 2군 선수와, 그 선수와 바꿀 수 있는 1군 선수
const ups = s => ours(s).filter(p => p.farm && !p.dl && !p.fx && !p.aq && !(p.dev && s.se && s.se.m < 1));
const spot = (s, id) => { const T = s.G.teams[0]; for (const k of ['bench', 'sp', 'rp']) { const i = T[k].indexOf(id); if (i >= 0) return [k, i]; } const b = Object.keys(T.bat).find(k => T.bat[k] === id); return b ? ['bat', b] : null; };
const downs = (s, p) => ours(s).filter(q => !q.farm && !q.dl && !q.fx && !q.aq && pit(q) === pit(p) && (pit(p) || (q.pos === '포수') === (p.pos === '포수')) && spot(s, q.id) && way(s, p, q));
// 바꾸는 방법: 그 자리에 바로 들어가거나, 백업이 주전이 되고 백업 자리로 들어간다
function way(s, p, q) { const sl = spot(s, q.id), T = s.G.teams[0], can = (sl, id) => Club().options(s, sl).some(x => x.id === id); if (can(sl, p.id)) return [[sl, p.id]]; if (sl[0] !== 'bat') return null; const b = T.bench.map((i, j) => [i, j]).filter(([i]) => s.G.ps[i] && !s.G.ps[i].dl && can(sl, i)).sort((a, c) => Sim.lvl(s.G.ps[c[0]]) - Sim.lvl(s.G.ps[a[0]]))[0]; return b && can(['bench', b[1]], p.id) ? [[sl, b[0]], [['bench', b[1]], p.id]] : null; }
function recommend(s, id, out) {
  const G = s.G, p = G.ps[id], q = G.ps[out], a = picks(s); if (!p || !q || !ready(s) || a.filter(i => i !== out).length >= QUOTA || !ups(s).includes(p) || !downs(s, p).includes(q)) return null; const t = book(s), up = Sim.lvl(p) + eye(s, p) - Sim.lvl(q) - eye(s, q), r = rng(H(s.seed, s.y, G.day, 617, ...key(p)));
  for (const [sl, i] of way(s, p, q)) Club().place(s, sl, i); if (p.farm || !q.farm) return null; s.gp.a = [...a.filter(i => i !== out), id]; if (up < -.3) t.v = clamp(t.v - 3, 0, 100); else if (up > .1) t.v = clamp(t.v + 1, 0, 100);
  return s.gp.r = {id, out, t: fill(pick(r, up > .1 ? ['“저도 {n|을|를} 눈여겨보고 있었습니다. 바로 부르겠습니다.”', '“좋은 생각입니다. 안 그래도 바꿔 줄 때가 됐습니다.”'] : up > -.3 ? ['“알겠습니다. {n|이|가} 어떤지 제 눈으로 보겠습니다.”', '“그러죠. 어디에 쓸지는 제가 정하겠습니다.”'] : ['“단장님 몫이니 올리겠습니다. 다만 당장 쓰기는 어려울 겁니다.”', '“부르기는 하겠습니다. 기회를 줄지는 훈련을 보고 정하겠습니다.”']), p.n)};
}
// 달마다 감독이 스스로 하는 등말소: 1군에서 제일 처지는 자리와 2군에서 제일 나은 선수를 견준다
function month(s) {
  if (!s.org || !s.G || !s.se) return []; const G = s.G, T = G.teams[0], out = [], r = rng(H(s.seed, s.y, s.se.m, 614)), v = p => Sim.lvl(p) + eye(s, p) + g(r) * .08, mine = new Set(picks(s)), slots = [...T.bench.map((_, i) => ['bench', i]), ...T.rp.map((_, i) => ['rp', i]).slice(3), ['sp', 4]];
  for (let n = 0; n < 2; n++) { let best = null; for (const sl of slots) { const cur = G.ps[at(s, sl)]; if (!cur || cur.fx || cur.aq || mine.has(cur.id)) continue; for (const p of Club().options(s, sl)) { if (!p.farm || p.fx || p.aq) continue; const d = v(p) - v(cur); if (d > .28 && (!best || d > best.d)) best = {d, sl, p, cur}; } } if (!best) break; if (!Club().place(s, best.sl, best.p.id)) break; out.push([best.p.id, best.p.n, best.cur.n]); }
  return out;
}
// ── 캠프 ── 명단은 추천 그대로, 주마다 할 일과 집중 지도는 코치들이 정한다
function camp(s) {
  const c = s.cw, G = s.G, r = rng(H(s.seed, s.y, c.k.charCodeAt(0), 615)), log = []; if (c.end) return c.end; c.set = 1; c.hurt = []; const sharp = clamp(.5 + (s.org ? Club().z(s, c.k === 'f' ? 'dev' : 'head') : 0) * .2, .15, .95);
  while (c.w < c.n) { const last = c.w === c.n - 1, first = !c.w; c.fo = first ? 'body' : last ? 'rest' : r() < sharp ? (c.w % 3 === 2 && c.k === 's' ? 'game' : 'basic') : pick(r, ['basic', 'body', 'game']); const a = c.in.map(i => G.ps[i]).filter(p => p && p.age <= 28 && !p.dl).sort((x, y) => Camp().room(y) + y.pt * .5 + g(r) * (1 - sharp) * .6 - Camp().room(x) - x.pt * .5); c.star = a.slice(0, 3).map(p => p.id); log.push(c.fo); const end = Camp().week(s); c.hurt.push(...c.rep.hurt); if (end) break; }
  c.plan = log; return Camp().done(s);
}
// 시범경기가 끝나면 눈에 띈 2군 선수를 감독이 올린다
function spring(s) { const e = s.ex, r = rng(H(s.seed, s.y, 616)); if (e.done) return e.up || []; e.done = 1; e.up = []; const kind = new Set(); for (const [p, , x] of Camp().rising(s)) { const K = pit(p) ? 'p' : p.pos === '포수' ? 'c' : 'h'; if (kind.has(K)) continue; if (x * .25 + eye(s, p) + Sim.lvl(p) * .5 + g(r) * .1 < .02) continue; const o = Camp().up(s, p.id); if (o) kind.add(K); if (o) e.up.push(`감독이 ${jo(p.n, '을', '를')} 올리고 ${jo(o.n, '을', '를')} 2군으로 보냈어요.`); } return e.up; }
// 2군 감독이 추천한 선수를 어디서 뛰게 할지
const post = (s, c) => { const p = s.G.ps[c.id], l = Sim.lvl(p) + eye(s, p); return l > -.3 ? 'start' : l > -.62 ? 'bench' : 'stay'; };
// 가을야구의 투수 운용
const fall = s => { const q = s.ps.now, L = s.ps.live, need = (q.n + 1) / 2, hi = q.hi === 0, me = L ? L.w[hi ? 0 : 1] : hi ? q.adv : 0, it = L ? L.w[hi ? 1 : 0] : hi ? 0 : q.adv; return it === need - 1 ? 'ace' : me === need - 1 && blur(s) < .25 ? 'ace' : (L ? L.g.length : 0) >= 4 && blur(s) > .3 ? 'pen' : 'keep'; };
return {boss, name, blur, eye, book, left, mood, why, meet, QUOTA, picks, ready, ups, downs, recommend, month, camp, spring, post, fall, TALKS};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, remember}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./world.js') : World, () => typeof module !== 'undefined' ? require('./club.js') : Club, () => typeof module !== 'undefined' ? require('./career.js') : Career, () => typeof module !== 'undefined' ? require('./camp.js') : Camp, () => typeof module !== 'undefined' ? require('./season.js') : Year);
globalThis.__field = Field;
if (typeof module !== 'undefined') module.exports = Field;
