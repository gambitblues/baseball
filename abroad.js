// 나라 밖과 고교: 지명 세 라운드, 외국인 세 명과 아시아쿼터 한 명, 포스팅으로 나가고 돌아오는 선수. 규정과 근거는 docs/WORLD.md
const Abroad = (({rng, remember}, Sim, World, Career, Year, L) => {
const HK = ['k', 'b', 'p', 'h'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (s, k) => rng(s.seed * 17 + s.y * 6007 + k * 131 | 0), pick = (r, a) => a[r() * a.length | 0], pit = p => 'st' in p.r, jo = (...a) => Year().jo(...a), grid = p => pit(p) ? Year().pitGrid(p) : [['타율', Sim.f3(Sim.avg(p.x))], ['홈런', p.x.HR], ['타점', p.x.RBI], ['OPS', p.x.AB ? Sim.ops(p.x).toFixed(3).replace(/^0/, '') : '-'], ['도루', p.x.SB], ['타석', p.x.PA]], r5 = v => Math.round(v / 5) * 5;
const xs = s => ({out: s.wo || {}, in: Object.values(s.G.ps).filter(p => p.ab)}), lastY = s => 2026 + s.y;                         // 겨울에 본 '작년'
const fresh = (s, k, a) => { s.usedA = s.usedA || {}; const u = s.usedA[k] = s.usedA[k] || [], r = R(s, 900 + u.length + k.length * 7), free = a.map((_, i) => i).filter(i => !u.includes(i)); if (!free.length) u.length = 0; const i = pick(r, free.length ? free : a.map((_, i) => i)); u.push(i); return a[i]; };
// ── 신인 지명 ── 작년 순위의 역순으로 돈다. 우리 차례에 남아 있는 아이들 가운데 셋을 본다
const ASKS = [0, 2, 1, 1];
function round(s) {
  const se = s.se, n = se.rd = (se.rd || 0) + 1, r = R(s, 400 + n), B = World.board(s.seed, 2027 + s.y), tk = se.tk = se.tk || [], left = () => B.filter(p => !tk.includes(p.id)), me = s.last9 || 2, before = n === 1 ? me - 1 : 9;
  for (let i = 0; i < before; i++) { const a = left(); tk.push(a[r() < .7 ? 0 : 1 + (r() * 2 | 0)].id); }
  const a = left().slice(0, 9), c = [], same = (p, q) => (pit(p) ? '투수' : p.pos) === (pit(q) ? '투수' : q.pos); for (const p of a) if (c.length < 3 && !c.some(q => same(p, q))) c.push(p); for (const p of a) if (c.length < 3 && !c.includes(p)) c.push(p); if (!c.some(pit)) { const o = a.find(pit); if (o) c[2] = o; }
  const base = [0, .9, .5, .35][n];
  se.dr = c.map((p, i) => { const P = pit(p), g = clamp(.5 + (p.pt - base) * .7, 0, 1), k = P ? 'P' : 'H', good = g > .5 ? 2 : 1, t = fresh(s, 'dr' + k + good, L.draft[k]); return {id: 'abc'[i], pid: p.id, n: p.n, k, pos: P ? '투수' : p.pos === '지명타자' ? '1루수' : p.pos, sch: World.name('HS', p.t), age: 19, g, pt: p.pt, gift: p.gift, z: p.z, line: Year().line(p), grid: grid(p), ask: [t[0], t[good]]}; });
  se.asked = [];
  return {k: 'draft', rd: n, who: '스카우트 조상구', t: n === 1 ? `“1라운드, 우리가 전체 ${me}순위예요. 시간이 없어서 두 명까지만 더 알아볼게요.”` : `“${n}라운드, 전체 ${(n - 1) * 10 + me}순위. 앞에서 아홉 명이 불려 갔어요. 한 명만 더 알아볼게요.”`, asks: ASKS[n], q: '누구를 뽑을까요?', cand: se.dr.map(x => ({id: x.pid, n: x.n, d: `${x.sch}, ${x.pos}`, grid: x.grid})), o: se.dr.map(x => [x.id, `${x.pos} ${x.n}`, x.sch])};
}
function draft(s, k) {
  const G = s.G, se = s.se, r = R(s, 410 + se.rd), C = Career(); let mine; se.picks = se.picks || [];
  se.dr.forEach((x, i) => {
    const got = x.id === k; if (!got && !(x.g > .6 || se.asked.includes(x.id))) return; const t = got ? 0 : 1 + (r() * 9 | 0), o = C.make(s, r, t, x.k === 'P' ? '선발투수' : x.pos, 19, -1.15 + x.gift * .12, x.pt + Sim.gauss(r) * .2);
    Object.assign(o, {n: x.n, c: 7, farm: 1, dy: s.y, z: x.z, sch: x.sch, hx: [[2027 + s.y, x.sch, x.line]], sv: 0}); se.tk.push(x.pid); Year().track(s, o);
    if (got) { mine = o; se.picks.push(o.id); remember(s, o.id, 'draft', `${x.sch}에서 ${se.rd}라운드로 뽑음`, 1); } else remember(s, o.id, 'pass', `지명에서 지나침. ${C.to(G.names[t])} 감`);
  });
  se.pick = se.picks[0]; const x = se.dr.find(x => x.id === k), say = `“${G.names[0]}, ${x.sch} ${x.pos} ${x.n}!” ${fresh(s, 'say', L.called).replace(/\{n\|([^|]+)\|([^}]+)\}/g, (_, a, b) => jo(x.n, a, b)).replace(/\{n\}/g, x.n)}`;
  if (se.rd < 3) se.card = round(s); return say;
}
// ── 외국인 선수 ── 셋까지, 연봉을 더해 400만 달러. 처음 오는 선수는 100만 달러까지. 아시아쿼터는 한 명, 20만 달러까지
const CAP = 400, SLOT = [['P', '외국인 투수'], ['P', '외국인 투수'], ['H', '외국인 타자'], ['A', '아시아쿼터']];
const ours = s => Object.values(s.G.ps).filter(p => p.t === 0 && (p.fx || p.aq));
const perf = (p, x = p.lx || p.x) => pit(p) ? (x.O > 120 ? (4.5 - Sim.era(x)) * 32 : -20) : x.PA > 150 ? (Sim.ops(x) - .79) * 330 : -20;
function imports(s) {
  const r = R(s, 500), a = ours(s), P = a.filter(p => p.fx && pit(p)), B = a.filter(p => p.fx && !pit(p)), A = a.filter(p => p.aq); s.im = {i: 0, left: CAP, asked: [], got: [], slots: []};
  SLOT.forEach(([k]) => { const p = (k === 'P' ? P : k === 'H' ? B : A).shift(), o = {k}; if (p) { const v = perf(p); o.cur = p.id; o.pay = k === 'A' ? 20 : clamp(r5((p.pay || 80) + v), 50, 220); if (k !== 'A' && v > 38 && r() < .4) { o.lost = p.n; o.cur = null; p.t = -1; p.why = '미국으로 돌아감'; if (!s.mem.some(m => m.id === p.id)) delete s.G.ps[p.id]; } } s.im.slots.push(o); });
  [...P, ...B, ...A].forEach(p => { p.t = -1; p.why = '귀국'; }); s.step = 'imports'; if (!s.im.slots[0].cur) cands(s);
}
const pool = (s, k) => { const y = lastY(s), G = lg => Object.values(World.season(s.seed, lg, y, xs(s)).ps); if (k === 'P') return G('AAA').filter(p => pit(p) && p.pos === '선발투수' && p.x.O > 250 && p.age >= 25 && p.age <= 33 && Sim.lvl(p) > -.1 && Sim.lvl(p) < .85); if (k === 'H') return G('AAA').filter(p => !pit(p) && p.x.PA > 300 && p.age >= 25 && p.age <= 33 && ['1루수', '3루수', '좌익수', '우익수', '중견수', '지명타자'].includes(p.pos) && Sim.lvl(p) > 0 && Sim.lvl(p) < .95); return G('NPB').filter(p => ['일본', '대만'].includes(p.nat) && p.age >= 22 && p.age <= 31 && Sim.lvl(p) < -.1 && Sim.lvl(p) > -.75 && (pit(p) ? p.x.O > 60 : p.x.PA > 60)).concat(G('AAA').filter(p => ['호주', '대만', '일본'].includes(p.nat) && Sim.lvl(p) < .3)); };
function cands(s) {
  const im = s.im, o = im.slots[im.i], r = R(s, 510 + im.i), all = pool(s, o.k).filter(p => !im.got.includes(p.id) && !(im.seen || []).includes(p.id)), c = []; while (c.length < 3 && all.length) c.push(all.splice(r() * all.length | 0, 1)[0]); im.seen = (im.seen || []).concat(c.map(p => p.id)); im.asked = [];
  im.c = c.map((p, i) => { const u = r(), w = u < .52 ? 0 : u < .74 ? 1 : 2, t = fresh(s, 'im' + o.k + w, L.imports[o.k][w]), x = p.x, v = pit(p) ? (4.9 - Sim.era(x)) * 13 : (Sim.ops(x) - .78) * 130; return {id: 'abc'[i], pid: p.id, n: p.n, nat: p.nat, age: p.age, pos: p.pos === '지명타자' ? '1루수' : p.pos, lg: p.lg, club: World.short(p.lg, p.t), w, ask: t, grid: grid(p), line: Year().line(p), pro: World.LG[p.lg].pro, r: p.r, z: p.z, cost: o.k === 'A' ? clamp(r5(13 + r() * 8), 10, 20) : clamp(r5(74 + v + Sim.gauss(r) * 6), 50, 100)}; });
}
function next(s) { const im = s.im; im.i++; im.c = null; im.asked = []; if (im.i < 4) { if (!im.slots[im.i].cur) cands(s); return; } Year().fo = 0; s.im = {left: im.left, done: 1}; }
// v: stay 재계약, go 보낸다, ask:x 묻는다, a·b·c 계약한다, none 비워 둔다
function deal(s, v) {
  const im = s.im, o = im.slots[im.i], G = s.G, p = o.cur && G.ps[o.cur];
  if (v === 'stay') { if (o.k !== 'A') im.left -= o.pay; p.pay = o.pay; p.c = 1; remember(s, p.id, 'sign', `${o.pay}만 달러에 재계약`, .5); Year().track(s, p); return next(s); }
  if (v === 'go') { p.t = -1; p.why = '귀국'; remember(s, p.id, 'bye', '재계약하지 않고 보냄', -.5); o.cur = null; return cands(s); }
  if (v === 'none') return next(s);
  const c = im.c.find(c => c.id === v), q = plant(s, 0, c, o.k); q.pay = c.cost; q.iw = c.w; q.ny = s.y; if (o.k !== 'A') im.left -= c.cost; im.got.push(c.pid); Year().track(s, q); remember(s, q.id, 'sign', `${c.lg} ${c.club}에서 ${c.cost}만 달러에 데려옴`, .5);
  if (!(o.k === 'P')) HK.forEach(k => q.r[k] -= [0, .8, .35][c.w]); next(s);
}
function plant(s, t, c, k) { const G = s.G, id = 'w' + (G.nid = (G.nid || 0) + 1), r = {...c.r}; for (const q of HK) r[q] += c.pro; if (pit(c)) r.st = c.pos === '선발투수' ? 16.3 : 3; const o = {id, n: c.n, nat: c.nat, pos: c.pos === '마무리투수' ? '불펜투수' : c.pos, age: c.age, t, c: 1, r, z: c.z, x: Sim.zero(pit(c)), hx: c.line ? [[lastY(s), `${c.lg} ${c.club}`, c.line]] : []}; o[k === 'A' ? 'aq' : 'fx'] = 1; o.pt = Sim.lvl(o); G.ps[id] = o; (s.wo = s.wo || {})[c.pid] = lastY(s) + 1; return o; }
// 다른 팀도 같은 곳에서 데려온다
function rivalsHire(s, r) {
  const G = s.G, y = lastY(s) + 1, x = xs(s), man = (lg, ok) => { let b = null; for (let i = 0; i < 40; i++) { const t = r() * World.LG[lg].teams | 0, j = r() * 25 | 0, p = World.man(s.seed, lg, t, j, y, x); if (ok(p) && !(s.wo || {})[p.id]) { b = p; break; } } return b && {...b, pid: b.id, pro: World.LG[lg].pro, club: World.short(lg, b.t)}; };
  for (let t = 1; t < 10; t++) { const a = Object.values(G.ps).filter(p => p.t === t), sp = a.filter(p => p.fx && pit(p)).length, b = a.filter(p => p.fx && !pit(p)).length; for (let i = sp; i < 2; i++) { const m = man('AAA', p => p.pos === '선발투수' && Sim.lvl(p) > .05 && Sim.lvl(p) < .7 && p.age < 34); if (m) plant(s, t, m, 'F'); } if (!b) { const m = man('AAA', p => /1루수|3루수|익수/.test(p.pos) && Sim.lvl(p) > .1 && Sim.lvl(p) < .8 && p.age < 34); if (m) plant(s, t, m, 'F'); } if (!a.some(p => p.aq)) { const m = man('NPB', p => pit(p) && ['일본', '대만'].includes(p.nat) && Sim.lvl(p) < -.05 && Sim.lvl(p) > -.7 && p.age < 32); if (m) plant(s, t, m, 'A'); } }
}
// ── 포스팅 ── 일곱 시즌을 채우고 구단이 허락하면 나갈 수 있다. 구단은 계약 금액의 20%부터 이적료를 받는다
const sv = p => p.sv ?? (p.sv = clamp(p.age - 21, 0, 15)), ready = p => !p.fx && !p.aq && !p.farm && p.t >= 0 && sv(p) >= 7 && p.age <= 33;
function away(s, p) { const l = Sim.lvl(p), r = R(s, 600 + p.n.charCodeAt(1)), lg = l > .85 ? 'MLB' : 'NPB', usd = lg === 'MLB' ? clamp(5 + (l - .8) * 26, 4, 45) : clamp(2 + l * 3, 2, 6), cut = Math.min(usd, 25) * .2 + Math.max(0, usd - 25) * .175; return {lg, t: r() * World.LG[lg].teams | 0, i: pit(p) ? p.pos === '선발투수' ? 15 : 20 : Math.max(0, Sim.POS.indexOf(p.pos)), usd: Math.round(usd), fee: Math.max(3, Math.round(cut * 14.5))}; }
function send(s, p, to) { const G = s.G, taken = Object.values(G.ps).filter(q => q.ab).map(q => q.ab.lg + q.ab.t + '-' + q.ab.i); while (taken.includes(to.lg + to.t + '-' + to.i)) to.t = (to.t + 1) % World.LG[to.lg].teams; p.ab = {lg: to.lg, t: to.t, i: to.i, y: lastY(s) + 1, n: 0}; p.home = G.names[p.t]; p.t = -2; delete s.ct[p.id]; }
const where = p => `${p.ab.lg} ${World.short(p.ab.lg, p.ab.t)}`;
const want = s => Object.values(s.G.ps).filter(p => p.t === 0 && ready(p) && Sim.lvl(p) > .6 && !s.deal[p.id]).sort((a, b) => Sim.lvl(b) - Sim.lvl(a))[0];
const POST = {if: s => !!want(s), rep: 1, mk: s => { const p = want(s), to = away(s, p), w = s.mem.find(m => m.id === p.id && m.k === 'postnext'); return {id: p.id, to, who: p.n, sub: `${p.pos}, ${p.age}세`, t: w ? '“작년에 약속하신 거 기억하시죠? 이번엔 보내 주세요.”' : `“단장님, 저 ${to.lg === 'MLB' ? 'MLB' : 'NPB'}에서 뛰어 보고 싶어요. 일곱 시즌은 다 채웠어요.”`, t2: `${World.name(to.lg, to.t)}에서 ${to.usd}00만 달러를 낸대요. 보내 주면 우리 팀은 이적료 ${to.fee}억을 받아요.`, q: '포스팅을 허락할까요?', o: [['yes', '다녀와. 응원할게'], ...(w ? [] : [['next', '1년만 더 같이 하자. 내년엔 꼭 보내 줄게']]), ['no', '안 돼. 우리도 네가 필요해']]}; }, go: (s, e, k) => {
  const p = s.G.ps[e.id]; if (k === 'yes') { send(s, p, e.to); s.cash += e.to.fee; remember(s, p.id, 'post', `${where(p)}로 보내 줌. 이적료 ${e.to.fee}억`, 2); } else if (k === 'next') remember(s, p.id, 'postnext', '“내년엔 꼭 보내 줄게”라고 약속함', .3); else remember(s, p.id, 'postno', '해외에 가고 싶다는 걸 막음', s.mem.some(m => m.id === p.id && m.k === 'postnext') ? -3 : -1.5); }};
// 한 해가 넘어갈 때: 나가 있는 선수의 한 해, 돌아오는 선수, 새로 나가는 다른 팀 선수
function year(s, N, grow) {
  const G = s.G, y = 2027 + s.y, r = R(s, 620), A = Object.values(G.ps).filter(p => p.ab), x = A.length && xs(s), known = p => s.mem.some(m => m.id === p.id);
  const res = A.map(p => [p, World.season(s.seed, p.ab.lg, y, x).ps[p.id]]);
  res.forEach(([p, q]) => { p.x = q.x; p.ab.n++; (p.hx = p.hx || []).push([y, where(p), Year().line(p)]); if (known(p)) N.push([`${p.n}, ${p.ab.lg} ${p.ab.n}년째`, `${where(p)}에서 ${Year().line(p)}.`, p.id]); grow(p, r);
    const l = Sim.lvl(p) - World.LG[p.ab.lg].pro; if (p.ab.n >= 2 && (r() < .3 || l < -.8) || l < -1.2 || p.age >= 36) { const t = G.names.indexOf(p.home); p.t = t < 0 ? 1 : t; delete p.ab; p.c = 3; if (p.t === 0) { s.ct[p.id] = {a: clamp(Math.round(6 + Sim.lvl(p) * 7), 3, 18), y: 2}; Year().track(s, p); } N.unshift([`${p.n}, ${G.names[p.t].split(' ')[0]}으로 돌아온다`.replace(/([가-힣])으로/, (_, c) => { const k = (c.charCodeAt(0) - 0xAC00) % 28; return c + (k && k !== 8 ? '으로' : '로'); }), '해외에서 뛰던 선수가 원래 팀 유니폼을 다시 입는다.', p.id]); if (known(p)) remember(s, p.id, 'home', `해외에서 돌아와 ${G.names[p.t].split(' ')[0]} 유니폼을 입음`, .5); } });
  Object.values(G.ps).forEach(p => { if (p.t >= 0 && !p.farm) p.sv = sv(p) + 1; }); let k = 0;
  Object.values(G.ps).filter(p => p.t > 0 && ready(p) && Sim.lvl(p) > .85).sort((a, b) => Sim.lvl(b) - Sim.lvl(a)).slice(0, 4).forEach(p => { if (k < 2 && r() < .28) { const c = G.names[p.t].split(' ')[0]; k++; send(s, p, away({...s, y: s.y + 1}, p)); p.ab.y = y + 1; N.push([`${c} ${p.n}, ${p.ab.lg}로 간다`, `포스팅으로 ${World.name(p.ab.lg, p.ab.t)}와 계약했다.`.replace(/(.)와 계약/, (_, q) => ((q.charCodeAt(0) - 0xAC00) % 28 ? q + '과' : q + '와') + ' 계약'), p.id]); } });
}
// 봄: 새로 온 투수 가운데 문제가 있는 사람이 5월에 불려 온다
function spring(s) { const G = s.G, a = G.teams[0].sp.map(i => G.ps[i]).filter(p => p.fx && p.ny === s.y && p.iw !== undefined), o = a.find(p => p.iw) || (R(s, 640)() < .35 ? a[0] : null); a.filter(p => p !== o && p.iw).forEach(p => HK.forEach(k => p.r[k] -= [0, .7, .45][p.iw])); if (o) { G.ids.fo = o.id; s.se.fw = o.iw; HK.forEach(k => o.r[k] -= 1.1); } else s.se.fw = -1; a.forEach(p => { if (p.iw !== undefined) { p.tw = p.iw; delete p.iw; } }); }
return {round, draft, imports, cands, deal, rivalsHire, POST, year, spring, where, xs, CAP, SLOT, lastY};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, remember}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./world.js') : World, () => typeof module !== 'undefined' ? require('./career.js') : Career, () => typeof module !== 'undefined' ? require('./season.js') : Year, typeof module !== 'undefined' ? require('./lines.js') : LINES);
if (typeof module !== 'undefined') module.exports = Abroad;
