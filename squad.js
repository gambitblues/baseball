// 선수단: 1군 28명과 2군까지 일흔 명. 연봉, 군 입대, 육성선수, 2차 드래프트, 국가대표. 규정과 근거는 docs/SQUAD.md
const Squad = (({rng, remember}, Sim, World, L, Club, Career, Year) => {
const g = Sim.gauss, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (r, a) => a[r() * a.length | 0], pit = p => 'st' in p.r, R = (s, k) => rng(World.H(s.seed, s.y, k, 5151)), hx = (s, p, k) => rng(World.H(s.seed, k, ...[...String(p.id)].map(c => c.charCodeAt(0)))), kr = p => !p.fx && !p.aq, r2 = v => Math.round(v * 100) / 100;
const MIN = .33, SIZE = 70, FIRSTSIZE = 64, FIRST = 28, now = s => Y0 + s.y, ours = s => Object.values(s.G.ps).filter(p => p.t === 0);
// ── 연봉 ── 여덟 층. 지난해 기록이 정하고, 아직 어린 선수는 연차만큼 덜 받는다(억)
const CLASS = {nat: ['국가대표', 7.5], star: ['팀의 간판', 6], all: ['올스타급', 4], reg: ['주전', 1.9], bk: ['백업', .8], rep: ['대체 선수', .5], pro: ['유망주', .36], farm: ['2군', .34], dev: ['육성선수', MIN]};
const val = (p, x = p.lx || p.x) => { return pit(p) ? x.O > 60 ? (4.5 - Sim.era(x)) / 1.15 + Math.min(1, x.O / 430) * .5 + (x.SV + x.HD) * .018 : -2 : x.PA > 60 ? (Sim.ops(x) - .735) / .1 + Math.min(1, x.PA / 500) * .4 + ({유격수: .4, 포수: .4, 중견수: .25}[p.pos] || 0) : -2; };
const used = p => { const x = p.lx || p.x; return pit(p) ? x.O / 430 : x.PA / 500; };
function level(s, p) { if (p.dev) return 'dev'; if (p.nat && p.nat >= now(s) - 1) return 'nat'; const v = val(p), u = used(p); if (u > .5 && v > 1.25 && p.age >= 24) return 'star'; if (u > .5 && v > .8) return 'all'; if (u > .55) return 'reg'; if (u > .16) return 'bk'; if (p.age <= 22 && p.rd && p.rd <= 3) return 'pro'; return u > .02 || !p.farm ? 'rep' : 'farm'; }
const sv = p => p.sv ?? (p.sv = clamp(p.age - 21, 0, 15));
const SPOT = {포수: 1.18, 유격수: 1.18, 중견수: 1.12, '2루수': 1.06, 좌익수: .95, 우익수: .97, '1루수': .93, 지명타자: .85, 선발투수: 1.08, 불펜투수: .72, 마무리투수: .95};       // 같은 층이라도 센터라인과 선발이 더 받는다
const worth = (s, p) => Math.max(MIN, CLASS[level(s, p)][1] * (SPOT[p.pos] || 1) * Math.min(1.15, .28 + sv(p) * .11));
const first = (s, p) => { const l = Sim.lvl(p), k = p.farm ? p.age <= 22 ? 'pro' : 'farm' : l > .75 ? 'star' : l > .5 ? 'all' : l > -.1 ? 'reg' : l > -.5 ? 'bk' : 'rep'; return r2(Math.max(MIN, CLASS[k][1] * Math.min(1.15, .28 + sv(p) * .11))); };
const won = v => { const n = Math.round(v * 100), a = n / 100 | 0, b = n % 100; return (a ? a + '억' : '') + (b ? (a ? ' ' : '') + (b * 100).toLocaleString() + '만' : '') || '0'; };
const wage = (s, p) => s.ct[p.id] ? (s.ct[p.id].now ?? s.ct[p.id].a) : p.sal ?? (p.sal = first(s, p)), bill = s => ours(s).filter(p => kr(p) && !s.ct[p.id]).reduce((a, p) => a + wage(s, p), 0), total = s => Math.round(ours(s).filter(kr).reduce((a, p) => a + wage(s, p), 0) * 10) / 10;
// 처음 맡았을 때: 연봉과 군 복무 상태를 정한다
function init(s) { ours(s).forEach(p => { wage(s, p); mil(s, p); }); s.pb = Math.round(bill(s) * 10) / 10; }
const extra = s => s.pb === undefined ? 0 : Math.round((bill(s) - s.pb) * 10) / 10;              // 예전보다 늘어난 연봉만큼 FA에 쓸 돈이 준다
// 연봉 협상. 선수가 부르는 값과 구단이 내미는 값 사이에서 정한다
function talks(s) {
  if (s.tk && s.tk.y === s.y) return s.tk.a; const a = ours(s).filter(p => kr(p) && !s.ct[p.id]).map(p => { const old = wage(s, p), w = clamp(worth(s, p), old * .75, Math.max(old * 3.2, old + .3)), ask = r2(Math.max(MIN, w * 1.16)), off = r2(Math.max(MIN, w * .88)); return {id: p.id, old, ask, off, k: level(s, p), v: 1}; }), big = a.filter(x => x.ask - x.off > .1 || x.off < x.old - .1).sort((x, y) => y.ask - x.ask).slice(0, 10);
  a.forEach(x => { s.G.ps[x.id].sal = mid(x); }); s.tk = {y: s.y, a: big}; money(s); return big;
}
const mid = x => r2((x.ask + x.off) / 2), price = x => [x.off, mid(x), x.ask][x.v];
function settleTalk(s, id, v) { const x = talks(s).find(x => x.id === id); x.v = v; s.G.ps[id].sal = price(x); money(s); }
function closeTalks(s) { talks(s).forEach(x => { const p = s.G.ps[x.id]; if (!p || p.t !== 0 || x.done) return; x.done = 1; if (x.v === 2) remember(s, p.id, 'pay', `연봉 ${won(price(x))} 원에 바로 합의`, .6); if (x.v === 0) remember(s, p.id, 'pay', `연봉 협상에서 ${won(x.ask - x.off)} 원 차이로 섭섭해함`, x.k === 'nat' || x.k === 'star' ? -1.4 : -.8); }); }
function money(s) { const v = extra(s) + (s.spent2 || 0); s.cash = Math.round((s.cash - v + (s.mx || 0)) * 10) / 10; s.mx = v; }          // 달라진 만큼만 옮긴다
// ── 국가대표 ── 해마다 포지션에서 제일 잘한 스물여섯 명. 네 해에 한 번 아시안게임 금메달이면 군대를 안 가도 된다
function nation(s, N) { const y = now(s), all = Object.values(s.G.ps).filter(p => p.t >= 0 && kr(p) && !p.farm), top = (f, n) => all.filter(f).sort((a, b) => val(b, b.x) - val(a, a.x)).slice(0, n), set = new Set([...top(pit, 12), ...['포수', '1루수', '2루수', '3루수', '유격수'].flatMap(q => top(p => p.pos === q, 2)), ...top(p => /익수|견수/.test(p.pos), 4)]); set.forEach(p => p.nat = y); const me = [...set].filter(p => p.t === 0);
  if (me.length) N.push([`국가대표에 우리 선수 ${me.length}명`, `${me.slice(0, 3).map(p => p.n).join(', ')}${me.length > 3 ? ' 등' : ''}.`]); if (y % 4 === 2) { const gold = R(s, 1)() < .62, k = me.filter(p => mil(s, p) === 0); if (gold) { set.forEach(p => { if (mil(s, p) === 0) p.mil = 2; }); N.unshift(['아시안게임 금메달', k.length ? `${k.map(p => p.n).join(', ')}, 군대에 가지 않아도 된다.` : '결승에서 한 점 차로 이겼다.']); } else N.unshift(['아시안게임 은메달', '결승에서 졌다. 군 면제도 없던 일이 됐다.']); } }
// ── 군대 ── 0 아직, 1 복무 중, 2 다녀옴. 스물여덟이 되기 전에 가야 한다. 열여덟 달이라 다음 해 6월에 돌아온다
const mil = (s, p) => p.mil === 0 && p.age >= 29 ? (p.mil = 2) : p.mil ?? (p.mil = !kr(p) ? 2 : p.age >= 28 ? 2 : p.age <= 21 ? 0 : hx(s, p, 61)() < (p.age - 20) * .13 ? 2 : 0);
const waiting = s => ours(s).filter(p => kr(p) && mil(s, p) === 0 && p.age >= 19 && !(s.mo && s.mo[p.id])).sort((a, b) => b.age - a.age || Sim.lvl(b) - Sim.lvl(a));
const sang = s => Object.values(s.mo || {}).filter(k => k === 'sang').length;
function order(s, id, k) { s.mo = s.mo || {}; if (k) { if (k === 'sang' && (sang(s) >= 5 || s.G.ps[id].age > 27)) return; s.mo[id] = k; } else delete s.mo[id]; }
function enlist(s, N = []) { const r = R(s, 70), out = []; for (const id in s.mo || {}) { const p = s.G.ps[id]; if (!p || p.t !== 0) continue; let k = s.mo[id]; if (k === 'sang' && r() > clamp(.55 + Sim.lvl(p) * .25 + (p.farm ? 0 : .2), .2, .95)) { out.push([p, 'fail']); continue; } p.home = s.G.names[0]; p.t = -3; p.mil = 1; p.mk2 = k; p.mb = s.y + 1; p.farm = 1; delete s.ct[id]; out.push([p, k]); remember(s, id, 'army', k === 'sang' ? '상무에 입대' : '현역으로 입대', p.age <= 24 ? .3 : 0); Year().track(s, p); } s.mo = {}; s.mr = out.map(([p, k]) => [p.n, k]); return out; }
// 6월, 열여덟 달을 마친 선수가 돌아온다
function discharge(s) { const a = Object.values(s.G.ps).filter(p => p.t === -3 && p.mb <= s.y); a.forEach(p => { const t = s.G.names.indexOf(p.home); p.t = t < 0 ? 1 : t; p.farm = 1; p.mil = 2; delete p.mb; if (p.t === 0) remember(s, p.id, 'back2', '군 복무를 마치고 돌아옴', .3); }); return a.filter(p => p.t === 0); }
function army(s, grow) { Object.values(s.G.ps).filter(p => p.t === -3).forEach(p => { (p.hx = p.hx || []).push([now(s), p.mk2 === 'sang' ? '상무' : '현역', '복무 중']); p.farm = 1; grow(p, p.mk2 === 'sang' ? 1.05 : .35); }); ours(s).forEach(p => { if (kr(p) && mil(s, p) === 0 && p.age >= 28) order(s, p.id, 'army'); }); }
// ── 육성선수 ── 어느 팀도 부르지 않은 선수들. 최저연봉으로 데려오고, 5월부터 1군에 부를 수 있다
function free(s) { if (s.fa2 && s.fa2.y === s.y) return s.fa2.a; const r = R(s, 80), eye = s.org ? Club().z(s, 'sct') : 0, a = []; for (let i = 0; i < 15; i++) { const old = i % 3 !== 0, P = r() < .5, age = old ? 23 + (r() * 8 | 0) : 19 + (r() * 4 | 0), pos = P ? pick(r, ['선발투수', '불펜투수']) : pick(r, ['포수', '유격수', '2루수', '3루수', '1루수', '좌익수', '중견수', '우익수']), q = -1.5 + (age - 19) * .05 + g(r) * .22, gem = r() < .13 + eye * .03, pt = gem ? q + 1 + r() * 1.1 : q + r() * .5, k = P ? 'P' : 'H', b = L.draft[k], t = b[(i * 5 + s.y * 7 + (gem ? 1 : 3)) % b.length]; a.push({id: 'u' + i, n: Sim.kname(r, now(s) - age), age, pos, q: r2(q), pt: r2(pt), was: (x => old ? s.y ? `${x}에서 방출` : '프로에서 방출' : x === 1 && age < 22 ? '고교 졸업' : ['지명받지 못함', '대학 졸업', now(s) < 2012 ? '사회인 야구' : '독립구단'][x])(old ? pick(r, s.G.names.slice(1)).split(' ')[0] : pick(r, [0, 1, 2])), t: [t[0], t[gem ? 2 : 1]]}); } s.fa2 = {y: s.y, a, n: 0}; return a; }
function sign(s, id) { const c = free(s).find(c => c.id === id); if (!c || c.on || s.fa2.n >= 3) return false; const r = R(s, 90 + +id.slice(1)), p = Career().make(s, r, 0, c.pos, c.age, c.q, c.pt); Object.assign(p, {n: c.n, farm: 1, dev: 1, c: 3, sal: MIN, sv: Math.max(0, c.age - 22), hx: [[now(s) - 1, c.was, '']]}); c.on = p.id; s.fa2.n++; Year().track(s, p); remember(s, p.id, 'dev', '육성선수로 계약', 1.5); return true; }
// ── 2차 드래프트 ── 두 해에 한 번 11월. 서른다섯 명을 묶고, 남의 팀에서 묶이지 않은 선수를 셋까지 데려온다
const FEE = [4, 3, 2], isYear = s => (now(s) - 1) % 2 === 1 && !!s.log.length, safe = (s, p) => !kr(p) || sv(p) < 3 && p.age < 24 || p.dev || s.ct[p.id] || p.t !== 0;
const gradeOf = (s, p) => { const r = hx(s, p, 62 + s.y), e = s.org ? clamp(.3 - Club().z(s, 'dev') * .09, .05, .55) : .3; return Sim.lvl(p) * .6 + p.pt * .55 - Math.max(0, p.age - 30) * .13 + g(r) * e; };
function guard(s) { if (s.sd && s.sd.y === s.y) return s.sd; const a = ours(s).filter(p => !safe(s, p)).map(p => [p.id, gradeOf(s, p)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); return s.sd = {y: s.y, in: a.slice(0, 35), edge: a.slice(29, 43), got: [], lost: null, list: targets(s)}; }
function hold(s, id) { const d = guard(s), i = d.in.indexOf(id); if (d.lost) return; if (i >= 0) d.in.splice(i, 1); else if (d.in.length < 35) d.in.push(id); }
function targets(s) { const r = R(s, 95), eye = s.org ? Club().z(s, 'sct') : 0, T = s.G.teams, lock = new Set(T.flatMap(t => [...Object.values(t.bat).slice(0, 9), ...t.sp.slice(0, 3), ...t.rp.slice(0, 3)])), a = Object.values(s.G.ps).filter(p => p.t > 0 && kr(p) && p.age >= 24 && p.tr !== s.y && !s.mk.some(m => m.id === p.id) && (!lock.has(p.id) || p.age >= 31 || r() < .12)), v = a.map(p => [p.id, Sim.lvl(p) * .7 + p.pt * .3 - Math.max(0, p.age - 31) * .05 + g(r) * (.38 - eye * .09)]).sort((x, y) => y[1] - x[1]); return v.slice(0, 15).map(x => x[0]); }
function second(s, id) { const d = guard(s), p = s.G.ps[id], n = d.got.length, fee = FEE[n]; if (!p || !d.list.includes(id) || p.t <= 0 || p.tr === s.y || n >= 3 || fee > s.cash) return false; const from = s.G.names[p.t].split(' ')[0]; d.got.push(id); d.list = d.list.filter(x => x !== id); p.t = 0; p.farm = 0; p.c = 2; p.sal = Math.max(MIN, first(s, p)); s.spent2 = (s.spent2 || 0) + fee; s.pb = Math.round((s.pb + p.sal) * 10) / 10; money(s); Year().track(s, p); remember(s, id, 'come', `2차 드래프트로 ${from}에서 옴`, .5); return true; }
function closeSecond(s) { const d = guard(s); if (d.lost) return d.lost; const r = R(s, 97), out = ours(s).filter(p => !safe(s, p) && !d.in.includes(p.id) && !d.got.includes(p.id)).sort((a, b) => Sim.lvl(b) + b.pt * .4 - Sim.lvl(a) - a.pt * .4); d.lost = []; for (const p of out.slice(0, 6)) if (d.lost.length < 3 && r() < clamp(.25 + (Sim.lvl(p) + .6) * .5, .05, .9)) { const t = 1 + (r() * (NT - 1) | 0), fee = FEE[d.lost.length]; d.lost.push([p.n, s.G.names[t].split(' ')[0], fee]); Year().track(s, p); remember(s, p.id, 'left', `2차 드래프트로 ${Career().to(s.G.names[t])} 감`, -.5); p.t = t; p.farm = 0; s.spent2 = (s.spent2 || 0) - fee; } money(s); return d.lost; }
// ── FA 보상선수 ── 작년 연봉 5억 이상이면 20명, 3억 이상이면 25명을 묶고 그 밖에서 한 명. 3억 아래는 없다(기획자 확정)
// 외국인, 그해 FA, 두 해 안에 들어온 신인은 아예 대상이 아니고, 나머지는 군 복무 선수까지 모두 대상이다
const keepN = sal => sal >= 5 ? 20 : sal >= 3 ? 25 : 0, recent = (s, p) => p.dy !== undefined && s.y - p.dy <= 2;
const pool5 = (s, t, fa) => Object.values(s.G.ps).filter(p => (p.t === t || p.t === -3 && p.home === s.G.names[t]) && kr(p) && !recent(s, p) && !fa.has(p.id));
function comp(s) {
  if (s.cm5 && s.cm5.y === s.y) return s.cm5; const fa = new Set(s.mk.map(p => p.id)), out = {y: s.y, give: [], take: []}, r = R(s, 110);
  for (const m of s.mk) { const n = keepN(m.sal || 0), p = s.G.ps[m.id]; if (!n || !p) continue;
    if (p.t === 0 && m.from > 0) { const a = pool5(s, 0, fa).map(p => [p.id, gradeOf(s, p)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); if (a.length > n) out.give.push({id: m.id, n, t: m.from, in: a.slice(0, n), edge: a.slice(n - 6, n + 6)}); }
    if (m.mine && p.t > 0) { const a = pool5(s, p.t, fa).map(p => [p.id, Sim.lvl(p) * .62 + p.pt * .5 - Math.max(0, p.age - 31) * .1 + g(r) * .16]).sort((x, y) => y[1] - x[1]).slice(n).map(x => x[0]); if (a.length) out.take.push({id: m.id, n, t: p.t, a: a.slice(0, 5), v: null}); } }
  return s.cm5 = out;
}
function hold5(s, j, id) { const c = comp(s).give[j], i = c.in.indexOf(id); if (i >= 0) c.in.splice(i, 1); else if (c.in.length < c.n) c.in.push(id); }
function take5(s, j, id) { const c = comp(s).take[j]; c.v = c.v === id ? null : id; }
function closeComp(s) {
  const c = comp(s), fa = new Set(s.mk.map(p => p.id)), names = s.G.names, move = (p, t) => { if (p.t === -3) p.home = names[t]; else { p.t = t; p.farm = t ? 0 : p.farm; } }; c.log = [];
  for (const x of c.give) { const a = pool5(s, 0, fa).filter(p => !x.in.includes(p.id)).sort((p, q) => Sim.lvl(q) * .6 + q.pt * .6 - Sim.lvl(p) * .6 - p.pt * .6)[0]; if (!a) continue; Year().track(s, a); remember(s, a.id, 'left', `${s.G.ps[x.id].n}의 보상선수로 ${Career().to(names[x.t])} 감`, -1); delete s.ct[a.id]; move(a, x.t); c.log.push([a.n, names[x.t].split(' ')[0], 0]); }
  for (const x of c.take) { const can = i => { const q = s.G.ps[i]; return !!q && (q.t === x.t || q.t === -3 && q.home === names[x.t]); }, p = s.G.ps[[x.v, ...x.a].find(can)] || pool5(s, x.t, fa).sort((a, b) => Sim.lvl(b) - Sim.lvl(a))[x.n]; if (!p) continue; const from = names[x.t].split(' ')[0]; move(p, 0); p.c = 2; p.sal = Math.max(MIN, first(s, p)); s.pb = Math.round((s.pb + p.sal) * 10) / 10; Year().track(s, p); remember(s, p.id, 'come', `${s.G.ps[x.id].n}의 보상선수로 ${from}에서 옴`, .3); c.log.push([p.n, from, 1]); } money(s);
}
// 보상으로 받을 선수를 아직 안 골랐으면 추천 첫 줄로
function recommend(s) { comp(s).take.forEach(x => { if (!x.v && x.a[0]) x.v = x.a[0]; }); }
// 12월이 끝나면 정한 것을 모두 실행한다
function finish(s) { closeComp(s); if (isYear(s)) closeSecond(s); closeTalks(s); enlist(s); for (let t = 1; t < NT; t++) Career().relist(s, t); }
function winter(s) { s.spent2 = 0; s.tk = null; if (s.pb !== undefined) s.pb = Math.round(s.pb * 1.02 * 10) / 10; }
const count = s => { const a = ours(s), f = a.filter(p => p.farm).length; return {all: a.length, one: a.length - f, two: f, army: Object.values(s.G.ps).filter(p => p.t === -3 && p.home === s.G.names[0]).length}; };
return {worth, recommend, MIN, SIZE, FIRSTSIZE, FIRST, CLASS, FEE, level, val, wage, won, bill, total, init, extra, talks, price, settleTalk, closeTalks, money, nation, mil, waiting, sang, order, enlist, discharge, army, free, sign, isYear, guard, hold, second, closeSecond, comp, hold5, take5, keepN, finish, winter, count, kr, ours, sv};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, remember}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./world.js') : World, typeof module !== 'undefined' ? require('./lines.js') : LINES, () => typeof module !== 'undefined' ? require('./club.js') : globalThis.__club, () => typeof module !== 'undefined' ? require('./career.js') : Career, () => typeof module !== 'undefined' ? require('./season.js') : Year);
globalThis.__squad = Squad;
if (typeof module !== 'undefined') module.exports = Squad;
