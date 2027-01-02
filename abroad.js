// 나라 밖과 고교: 지명 세 라운드, 외국인 세 명과 아시아쿼터 한 명, 포스팅으로 나가고 돌아오는 선수. 규정과 근거는 docs/WORLD.md
const Abroad = (({rng, remember}, Sim, World, Career, Year, L, Club) => {
const HK = ['k', 'b', 'p', 'h'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (s, k) => rng(s.seed * 17 + s.y * 6007 + k * 131 | 0), pick = (r, a) => a[r() * a.length | 0], pit = p => 'st' in p.r, jo = (...a) => Year().jo(...a), grid = p => pit(p) ? Year().pitGrid(p) : [['타율', Sim.f3(Sim.avg(p.x))], ['홈런', p.x.HR], ['타점', p.x.RBI], ['OPS', p.x.AB ? Sim.ops(p.x).toFixed(3).replace(/^0/, '') : '-'], ['도루', p.x.SB], ['타석', p.x.PA]], r5 = v => Math.round(v / 5) * 5;
const xs = s => ({out: s.wo || {}, in: Object.values(s.G.ps).filter(p => p.ab)}), lastY = s => Y0 - 1 + s.y;                         // 겨울에 본 '작년'
const fresh = (s, k, a) => { s.usedA = s.usedA || {}; const u = s.usedA[k] = s.usedA[k] || [], r = R(s, 900 + u.length + k.length * 7), free = a.map((_, i) => i).filter(i => !u.includes(i)); if (!free.length) u.length = 0; const i = pick(r, free.length ? free : a.map((_, i) => i)); u.push(i); return a[i]; };
// ── 20-80으로 적는 스카우트 보고서 ── 50이 1군 평균. 스카우트팀장의 눈이 흐리면 숫자도 흐리다
const FD = () => typeof module !== 'undefined' ? require('./found.js') : globalThis.__found, g20 = v => clamp(r5(v), 20, 80), fog = (s, id, n, e) => { const r = rng(World.H(s.seed, id.length, n, ...[...id].slice(-5).map(c => c.charCodeAt(0)))); return Sim.gauss(r) * e; };
function tools(s, p, lg) { return FD().seen(s, p, eyeErr(s), lg === 'HS' ? 6.5 : 11, lg === 'HS' ? 36 : 50); }
const eyeErr = s => s.org ? clamp(7 - Club().z(s, 'sct') * 2.4 - Club().fac(s, 'vid') * .3, 2, 13) : 7;
// ── 신인 지명 ── 열한 라운드. 작년 순위의 역순으로 돈다. 스카우트팀이 예순 명의 순번을 매겨 온다. 순번대로 크지는 않는다
const ROUNDS = 11, LOOKS = 6;
const byId = (s, id) => World.season(s.seed, 'HS', Y0 + s.y).ps[id];
function list(s, n = 60) { const e = eyeErr(s) / 7, B = World.board(s.seed, Y0 + s.y); return B.map(p => [p.id, p.v + p.pt * Math.max(0, 1.1 - e) * .7 + fog(s, p.id, 9, .55 * e)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(a => a[0]); }
function rookie(s, id) { const p = byId(s, id), P = pit(p); return {id, n: p.n, age: 19, pos: P ? '투수' : p.pos === '지명타자' ? '1루수' : p.pos, sch: World.name('HS', p.t), grid: grid(p), tools: [...tools(s, p, 'HS'), ['장래', g20(49 + p.pt * 11 + fog(s, id, 7, eyeErr(s) * 1.15))]], rank: s.se.bd.indexOf(id) + 1, p}; }
// 전체 순번(0부터)에 지명권을 쓴 팀. 지명권을 주고받았으면 받은 팀이다
const teamAt = (s, i) => { const o = [...(s.ordd || s.G.names)].reverse()[i % NT]; return s.G.names.indexOf(TD().owner(s, Y0 + s.y, (i / NT | 0) + 1, o)); };
// 다른 팀이 뽑은 아이들. 지명된 순서대로 팀에 나눈다. 시즌이 끝난 뒤 겨울에 들어간다
function enroll(s, r) {
  const se = s.se, G = s.G, tk = se && se.tk; if (!tk || !tk.length) return; const mine = new Set((se.picks || []).map(i => G.ps[i] && G.ps[i].n)), C = Career(); tk.forEach((id, i) => { const p = byId(s, id), t = teamAt(s, i); if (!p || t <= 0 || (se.pk ? se.pk.includes(id) : mine.has(p.n)) || (se.ps || []).includes(id)) return; const o = C.make(s, r, t, pit(p) ? '선발투수' : p.pos === '지명타자' ? '1루수' : p.pos, 19, -1.15 + p.gift * .12, p.pt + Sim.gauss(r) * .25); Object.assign(o, {n: p.n, farm: 1, dy: s.y, rd: (i / NT | 0) + 1, z: p.z, sch: World.name('HS', p.t), sv: 0}); });
}
function gone(s, n) { const se = s.se, r = R(s, 430 + se.tk.length), B = World.board(s.seed, Y0 + s.y); for (let i = 0; i < n; i++) { const a = B.filter(p => !se.tk.includes(p.id)); if (a.length) se.tk.push(a[Math.min(a.length - 1, r() < .55 ? 0 : 1 + (r() * 4 | 0))].id); } }
const rookie0 = s => { const p = s.G.ps[s.se.picks[0]]; return {n: p.n, sch: p.sch, pos: p.pos, rd: p.rd || 1}; };
const remain = s => s.se.bd.filter(id => !s.se.tk.includes(id));
function round(s) {
  const se = s.se, first = !se.ol; if (first) { s.ordd = s.ord; se.ol = TD().turns(s); se.oi = -1; se.bd = list(s); se.tk = []; se.asked = []; se.picks = []; } const pv = first ? 0 : se.ol[se.oi][1], cur = se.ol[++se.oi], n = se.rd = cur[0]; gone(s, Math.max(0, cur[1] - pv - 1));
  if (remain(s).length < 12) { const more = list(s, 400).filter(id => !se.bd.includes(id) && !se.tk.includes(id)); se.bd.push(...more.slice(0, 15)); }          // 적어 온 아이들이 거의 불려 가면 이름을 더 꺼낸다
  const a = remain(s), nm = Club().nm(s, 'sct');
  return {k: 'draft', rd: n, who: '스카우트팀장 ' + nm, t: first ? `“${n}라운드, 우리가 전체 ${cur[1]}순위예요. ${se.bd.length}명을 추려서 순번을 매겨 왔어요.”` : `“${n}라운드, 전체 ${cur[1]}순위예요.${cur[2] ? ` ${cur[2].split(' ')[0]}에서 받아 온 지명권이고요.` : ''}”`, asks: 0, q: '누구를 뽑을까요?', o: [...a.slice(0, 3).map(id => { const p = byId(s, id); return [id, `${pit(p) ? '투수' : p.pos} ${p.n}`, World.name('HS', p.t)]; }), ['all', '남은 라운드는 팀장에게 맡긴다']]};
}
function scout(s, id) { const se = s.se; if (se.asked.length >= LOOKS || se.asked.includes(id)) return; const p = byId(s, id), good = p.pt > [0, .75, .55, .4, .3, .2, .1, .1, 0, 0, 0, 0][se.rd] ? 2 : 1, k = pit(p) ? 'P' : 'H', t = fresh(s, 'dr' + k + good, L.draft[k]); se.asked.push(id); (se.nt = se.nt || {})[id] = [t[0], t[good]]; }
function take(s, id) {
  const G = s.G, se = s.se, r = R(s, 410 + se.oi), C = Career(), x = rookie(s, id), p = x.p, o = C.make(s, r, 0, pit(p) ? '선발투수' : x.pos, 19, -1.15 + p.gift * .12, p.pt + Sim.gauss(r) * .25);
  Object.assign(o, {n: x.n, c: 7, farm: 1, dy: s.y, rd: se.rd, z: p.z, sch: x.sch, hx: [[Y0 + s.y, x.sch, Year().line(p)]], sv: 0}); se.tk.push(id); se.picks.push(o.id); (se.pk = se.pk || []).push(id); if (se.oi === se.ol.length - 1) gone(s, ROUNDS * NT - se.tk.length); if (se.rd === 1) (s.sh = s.sh || []).push({k: 'pick', id: o.id, o: se.ol[se.oi][1]}); if (se.rd <= 3) Year().track(s, o); remember(s, o.id, 'draft', `${x.sch}에서 ${se.rd}라운드로 뽑음`, 1); return x;
}
function draft(s, k) {
  const se = s.se, C = Career(), all = k === 'all', x = take(s, all ? remain(s)[0] : k), r = R(s, 450 + se.oi);
  // 들여다봤지만 지나친 아이는 다른 팀 유니폼을 입고 다시 만난다
  if (!all) for (const id of se.asked.slice()) if (se.tk.includes(id)) { const p = byId(s, id); if (!se.pk.includes(id) && teamAt(s, se.tk.indexOf(id)) > 0 && !(se.ps || []).includes(id) && (se.ps || []).length < 2) { (se.ps = se.ps || []).push(id); const t = teamAt(s, se.tk.indexOf(id)), o = C.make(s, r, t, pit(p) ? '선발투수' : p.pos === '지명타자' ? '1루수' : p.pos, 19, -1.15 + p.gift * .12, p.pt); Object.assign(o, {n: p.n, c: 7, farm: 1, dy: s.y, z: p.z, sch: World.name('HS', p.t), sv: 0}); Year().track(s, o); remember(s, o.id, 'pass', `지명에서 지나침. ${C.to(s.G.names[t])} 감`); } }
  if (all) { se.card = null; while (se.oi < se.ol.length - 1) { round(s); take(s, remain(s)[0]); } se.card = null; if (globalThis.__media) globalThis.__media.draft(s, rookie0(s), se.picks.length); return `스카우트팀장이 끝까지 자리를 지켰어요. ${jo(x.n, '을', '를')} 포함해서 모두 ${se.picks.length}명을 뽑았어요.`; }
  if (se.oi < se.ol.length - 1) se.card = round(s); else if (globalThis.__media) globalThis.__media.draft(s, rookie0(s), se.picks.length);
  return `“${s.G.names[0]}, ${x.sch} ${x.pos} ${x.n}!” ${fresh(s, 'say', L.called).replace(/\{n\|([^|]+)\|([^}]+)\}/g, (_, a, b) => jo(x.n, a, b)).replace(/\{n\}/g, x.n)}`;
}
// ── 외국인 선수 ── 셋까지, 연봉을 더해 450만 달러. 처음 오는 선수는 보장과 옵션을 더해 150만 달러까지. 아시아쿼터는 한 명, 20만 달러까지. 보고는 빈자리의 5배수
const CAP = 450, ASK = 5, TD = () => typeof module !== 'undefined' ? require('./trade.js') : globalThis.__trade;
const ours = s => Object.values(s.G.ps).filter(p => p.t === 0 && (p.fx || p.aq));
const perf = (p, x = p.lx || p.x) => pit(p) ? (x.O > 120 ? (4.5 - Sim.era(x)) * 32 : -20) : x.PA > 150 ? (Sim.ops(x) - .79) * 330 : -20;
function imports(s) {
  const r = R(s, 500), im = s.im = {ph: 'keep', left: CAP, keep: [], list: [], asked: [], nt: {}, lost: [], got: []}; s.step = 'imports';
  ours(s).forEach(p => { const v = perf(p); if (p.fx && v > 38 && r() < .4) { im.lost.push(p.n); p.t = -1; p.why = '미국으로 돌아감'; if (!s.mem.some(m => m.id === p.id)) delete s.G.ps[p.id]; return; } im.keep.push({id: p.id, aq: p.aq ? 1 : 0, pay: p.aq ? 20 : clamp(r5((p.pay || 80) + v), 50, 200), on: 1, bz: 0}); });
  let sum = 0; im.keep.filter(k => !k.aq).sort((a, b) => Sim.lvl(s.G.ps[b.id]) - Sim.lvl(s.G.ps[a.id])).forEach((k, i) => { if (i > 2 || sum + k.pay > CAP) k.on = 0; else sum += k.pay; }); im.keep.filter(k => k.aq).slice(1).forEach(k => k.on = 0);
  if (!im.keep.length) phase(s);
}
const room = im => CAP - im.keep.filter(k => k.on && !k.aq).reduce((a, k) => a + k.pay, 0);
const mine = (s, f) => Object.values(s.G.ps).filter(p => p.t === 0 && p[f]);
function pool(s, k) { const y = lastY(s), G = lg => Object.values(World.season(s.seed, lg, y, xs(s)).ps); if (k === 'P') return G('AAA').filter(p => pit(p) && p.pos === '선발투수' && p.x.O > 250 && p.age >= 24 && p.age <= 34 && Sim.lvl(p) > -.5 && Sim.lvl(p) < .95); if (k === 'H') return G('AAA').filter(p => !pit(p) && p.x.PA > 300 && p.age >= 24 && p.age <= 34 && ['1루수', '3루수', '좌익수', '우익수', '중견수', '2루수', '지명타자'].includes(p.pos) && Sim.lvl(p) > -.1 && Sim.lvl(p) < 1.05); return G('NPB').filter(p => ['일본', '대만'].includes(p.nat) && p.age >= 21 && p.age <= 32 && Sim.lvl(p) < 0 && Sim.lvl(p) > -.9 && (pit(p) ? p.x.O > 60 : p.x.PA > 60)).concat(G('AAA').filter(p => ['호주', '대만', '일본'].includes(p.nat) && Sim.lvl(p) < .4)); }
// 해마다 외국인 500명, 아시아쿼터 100명이 시장에 있다
function list500(s, k) { const y = lastY(s), G = lg => Object.values(World.season(s.seed, lg, y, xs(s)).ps), free = p => !(s.wo || {})[p.id], top = (a, n) => a.filter(free).sort((p, q) => Sim.lvl(q) - Sim.lvl(p)).slice(0, n); return k === 'a' ? top([...G('NPB').filter(p => ['일본', '대만'].includes(p.nat) && Sim.lvl(p) < .25), ...G('AAA').filter(p => ['호주', '대만', '일본'].includes(p.nat))], 100) : top(G('AAA'), 500); }
// 팀장의 인맥이 넓으면 더 많은 사람 가운데서 고르고, 눈이 좋으면 잘 고른다
function find(s, k, n, salt) {
  const r = R(s, 510 + salt), q = s.org ? Club().z(s, 'sct') : 0, err = eyeErr(s), all = pool(s, k).filter(p => !(s.wo || {})[p.id]), m = Math.min(all.length, Math.round(n * (2 + clamp(q, -1.4, 2.2) * .6))), c = []; while (c.length < m && all.length) c.push(all.splice(r() * all.length | 0, 1)[0]);
  return c.map(p => { const u = r(), w = u < .5 ? 0 : u < .72 ? 1 : 2; return {p, w, v: Sim.lvl(p) - [0, .5, .2][w] * (1 - err / 14) + Sim.gauss(r) * err * .055}; }).sort((a, b) => b.v - a.v).slice(0, n).map(({p, w}) => { const x = p.x, v = pit(p) ? (4.9 - Sim.era(x)) * 13 : (Sim.ops(x) - .78) * 130; return {id: p.id, pid: p.id, n: p.n, nat: p.nat, age: p.age, pos: p.pos === '지명타자' ? '1루수' : p.pos, lg: p.lg, club: World.short(p.lg, p.t), w, k, grid: grid(p), tools: tools(s, p, p.lg), line: Year().line(p), pro: World.LG[p.lg].pro, r: p.r, z: p.z, ...(k === 'A' ? {cost: clamp(r5(13 + r() * 8), 10, 20)} : (() => { const c = clamp(r5(82 + v * 1.7 + Sim.gauss(r) * 9), 50, TD().CAPF), o = r5(c * (.08 + r() * .22)); return {cost: c, g: c - o, o, tp: ['money', 'safe', 'bold', 'korea'][r() * 4 | 0], no: 0}; })())}; });
}
function phase(s) {
  const im = s.im; im.asked = []; im.nt = {};
  if (im.ph === 'keep') { im.keep.forEach(k => { const p = s.G.ps[k.id]; if (k.on) { p.pay = k.pay; delete p.ld; p.c = 1; remember(s, p.id, 'sign', `${k.pay}만 달러에 재계약`, .5); Year().track(s, p); } else { const to = TD().release(s, k.id, k.bz); if (to) im.news = (im.news || []).concat(`${p.n}, ${to} 유니폼을 입었어요.`); } }); im.left = room(im); const a = mine(s, 'fx'), need = 3 - a.length; im.ph = 'f'; if (need > 0) { const P = a.filter(pit).length, nP = clamp(2 - P, 0, need), nH = need - nP; im.list = [...find(s, 'P', nP * 5 || 0, 0), ...find(s, 'H', nH * 5 || 0, 1)]; im.need = need; return; } }
  if (im.ph === 'f') { im.ph = 'a'; if (!mine(s, 'aq').length) { im.list = find(s, 'A', 5, 2); im.need = 1; return; } }
  s.im = {ph: 'done', done: 1};
}
// 계약하는 사이에 트레이드로 외국인이 들어오거나 나갔을 수 있다. 빈자리와 남은 돈을 그때마다 다시 센다
function sync(s) { const im = s.im; if (!im || im.ph === 'keep' || im.done) return; const fx = mine(s, 'fx'), A = im.ph === 'a', n = A ? 1 - mine(s, 'aq').length : 3 - fx.length; im.left = Math.max(0, CAP - fx.reduce((a, p) => a + (p.ld ?? p.pay ?? 80), 0)); im.need = Math.max(0, A ? n : Math.min(n, im.list.length)); if (im.need < 1) phase(s); }
// v: tg:선수 재계약을 바꾼다, ask:선수 더 알아본다, buy:선수 계약한다, ok 다음으로
function deal(s, v, id, how = 'full') {
  sync(s); const im = s.im; if (im.done) return; if (v === 'tg') { const k = im.keep.find(k => k.id === id); if (k.on) k.on = 0; else if (k.aq || k.pay <= room(im)) k.on = 1; return; } if (v === 'bz') { const k = im.keep.find(k => k.id === id); k.bz = k.bz ? 0 : 1; return; } if (v === 'ok') return phase(s);
  const c = im.list.find(c => c.id === id); if (!c) return; if (v === 'ask') { if (im.asked.length < ASK && !im.nt[id]) { im.asked.push(id); im.nt[id] = fresh(s, 'im' + c.k + c.w, L.imports[c.k][c.w]); } return; }
  let tm = [c.cost, 0]; if (c.k !== 'A') { tm = TD().term(c, how); if (TD().load(tm) > im.left) return; if (!TD().talk(s, c, how)) { c.no++; c.say = c.no > 1 ? '' : {money: '“그 돈이면 다른 팀 전화를 받겠습니다.”', safe: '“보장이 줄면 아내가 안 된대요.”', bold: '“저를 그 정도로 보세요?”', korea: '“가고는 싶은데, 그건 너무 적어요.”'}[c.tp]; if (c.no > 1) { im.list = im.list.filter(x => x !== c); im.news = (im.news || []).concat(`${c.n} 선수가 다른 팀과 계약했어요.`); if (!im.list.length) phase(s); } return; } if (how !== 'full') s.ng = (s.ng || 0) + 1; }
  if (!free(s, c)) return; const q = plant(s, 0, c, c.k); q.pay = tm[0] + tm[1]; if (c.k !== 'A') q.ld = TD().load(tm); q.opt = tm[1]; q.iw = c.w; q.ny = s.y; if (c.k !== 'A') im.left -= TD().load(tm); im.list = im.list.filter(x => x !== c); im.need--; if (c.k !== 'A' && im.need > 0) { const r = R(s, 590 + im.need), z = im.list.slice(0, 4), v = z[r() * z.length | 0]; if (v && r() < .6) { im.list = im.list.filter(x => x !== v); const t = 1 + (r() * (NT - 1) | 0); im.news = (im.news || []).concat(`${s.G.names[t].split(' ')[0]}에서 먼저 ${v.n} 선수와 계약했어요.`); (s.wo = s.wo || {})[v.pid] = lastY(s) + 1; } } Year().track(s, q); remember(s, q.id, 'sign', `${c.lg} ${c.club}에서 ${q.pay}만 달러에 데려옴`, .5); if (c.k !== 'P') HK.forEach(k => q.r[k] -= [0, .8, .35][c.w]); if (globalThis.__media) globalThis.__media.alien(s, q); if (im.need < 1) phase(s);
}
const free = (s, c, h = 'low') => c.k === 'A' || TD().load(TD().term(c, h)) <= s.im.left;
function plant(s, t, c, k) { const G = s.G, id = 'w' + (G.nid = (G.nid || 0) + 1), r = {...c.r}; for (const q of HK) r[q] += c.pro; if (pit(c)) r.st = c.pos === '선발투수' ? 16.3 : 3; const o = {id, n: c.n, nat: c.nat, pos: c.pos === '마무리투수' ? '불펜투수' : c.pos, np: /^(내야수|외야수|지명타자)$/.test(c.pos) ? undefined : c.pos === '마무리투수' ? '불펜투수' : c.pos, age: c.age, t, c: 1, r, z: c.z, x: Sim.zero(pit(c)), hx: c.line ? [[lastY(s), `${c.lg} ${c.club}`, c.line]] : []}; o[k === 'A' ? 'aq' : 'fx'] = 1; o.pt = Sim.lvl(o); G.ps[id] = o; (s.wo = s.wo || {})[c.pid] = lastY(s) + 1; return o; }
// 다른 팀도 같은 곳에서 데려온다
function rivalsHire(s, r) {
  const G = s.G, y = lastY(s) + 1, x = xs(s), man = (lg, ok) => { let b = null; for (let i = 0; i < 40; i++) { const t = r() * World.LG[lg].teams | 0, j = r() * 25 | 0, p = World.man(s.seed, lg, t, j, y, x); if (ok(p) && !(s.wo || {})[p.id]) { b = p; break; } } return b && {...b, pid: b.id, pro: World.LG[lg].pro, club: World.short(lg, b.t)}; };
  for (let t = 1; t < NT; t++) { const a = Object.values(G.ps).filter(p => p.t === t), sp = a.filter(p => p.fx && pit(p)).length, b = a.filter(p => p.fx && !pit(p)).length; for (let i = sp; i < 2; i++) { const m = man('AAA', p => p.pos === '선발투수' && Sim.lvl(p) > .05 && Sim.lvl(p) < .7 && p.age < 34); if (m) plant(s, t, m, 'F'); } if (!b) { const m = man('AAA', p => /1루수|3루수|익수/.test(p.pos) && Sim.lvl(p) > .1 && Sim.lvl(p) < .8 && p.age < 34); if (m) plant(s, t, m, 'F'); } if (!a.some(p => p.aq)) { const m = man('NPB', p => pit(p) && ['일본', '대만'].includes(p.nat) && Sim.lvl(p) < -.05 && Sim.lvl(p) > -.7 && p.age < 32); if (m) plant(s, t, m, 'A'); } }
}
// 출범하는 해에는 열여섯 팀이 같은 날 외국인을 찾는다
function firstHire(s) { rivalsHire(s, R(s, 33)); for (let t = 1; t < NT; t++) Career().relist(s, t); }
// ── 포스팅 ── 일곱 시즌을 채우고 구단이 허락하면 나갈 수 있다. 구단은 계약 금액의 20%부터 이적료를 받는다
const sv = p => p.sv ?? (p.sv = clamp(p.age - 21, 0, 15)), ready = p => !p.fx && !p.aq && !p.farm && p.t >= 0 && sv(p) >= 7 && p.age <= 33;
function away(s, p) { const l = Sim.lvl(p), r = R(s, 600 + p.n.charCodeAt(1)), lg = l > .85 ? 'MLB' : 'NPB', usd = lg === 'MLB' ? clamp(5 + (l - .8) * 26, 4, 45) : clamp(2 + l * 3, 2, 6), cut = Math.min(usd, 25) * .2 + Math.max(0, usd - 25) * .175; return {lg, t: r() * World.LG[lg].teams | 0, i: pit(p) ? p.pos === '선발투수' ? 15 : 20 : Math.max(0, Sim.POS.indexOf(p.pos)), usd: Math.round(usd), fee: Math.max(3, Math.round(cut * 14.5))}; }
function send(s, p, to) { const G = s.G, taken = Object.values(G.ps).filter(q => q.ab).map(q => q.ab.lg + q.ab.t + '-' + q.ab.i); while (taken.includes(to.lg + to.t + '-' + to.i)) to.t = (to.t + 1) % World.LG[to.lg].teams; p.ab = {lg: to.lg, t: to.t, i: to.i, y: lastY(s) + 1, n: 0}; p.home = G.names[p.t]; p.t = -2; delete s.ct[p.id]; }
const where = p => `${p.ab.lg} ${World.short(p.ab.lg, p.ab.t)}`;
const want = s => Object.values(s.G.ps).filter(p => p.t === 0 && ready(p) && Sim.lvl(p) > .6 && !s.deal[p.id]).sort((a, b) => Sim.lvl(b) - Sim.lvl(a))[0];
const POST = {if: s => !!want(s), rep: 1, mk: s => { const p = want(s), to = away(s, p), w = s.mem.find(m => m.id === p.id && m.k === 'postnext'); return {id: p.id, to, who: p.n, sub: `${p.pos}, ${p.age}세`, t: w ? '“작년에 약속하신 거 기억하시죠? 이번엔 보내 주세요.”' : [`“단장님, 저 ${to.lg}에서 뛰어 보고 싶어요. 일곱 시즌은 다 채웠어요.”`, `“어릴 때부터 ${to.lg} 중계를 챙겨 봤어요. 한 번은 가 보고 싶어요.”`, `“말 공부를 반년 했어요. ${to.lg}에 도전하고 싶습니다.”`, `“지금 아니면 못 갈 것 같아요. ${to.lg}에서 연락이 왔어요.”`][(s.y + p.n.charCodeAt(1)) % 4], t2: `${World.name(to.lg, to.t)}에서 ${to.usd}00만 달러를 낸대요. 보내 주면 우리 팀은 이적료 ${to.fee}억을 받아요.`, q: '포스팅을 허락할까요?', o: [['yes', '다녀와. 응원할게'], ...(w ? [] : [['next', '1년만 더 같이 하자. 내년엔 꼭 보내 줄게']]), ['no', '안 돼. 우리도 네가 필요해']]}; }, go: (s, e, k) => {
  const p = s.G.ps[e.id]; if (k === 'yes') { send(s, p, e.to); s.cash += e.to.fee; remember(s, p.id, 'post', `${where(p)}로 보내 줌. 이적료 ${e.to.fee}억`, 2); } else if (k === 'next') remember(s, p.id, 'postnext', '“내년엔 꼭 보내 줄게”라고 약속함', .3); else remember(s, p.id, 'postno', '해외에 가고 싶다는 걸 막음', s.mem.some(m => m.id === p.id && m.k === 'postnext') ? -3 : -1.5); }};
// 한 해가 넘어갈 때: 나가 있는 선수의 한 해, 돌아오는 선수, 새로 나가는 다른 팀 선수
function year(s, N, grow) {
  const G = s.G, y = Y0 + s.y, r = R(s, 620), A = Object.values(G.ps).filter(p => p.ab), x = A.length && xs(s), known = p => s.mem.some(m => m.id === p.id);
  const res = A.map(p => [p, World.season(s.seed, p.ab.lg, y, x).ps[p.id]]);
  res.forEach(([p, q]) => { p.x = q.x; p.ab.n++; (p.hx = p.hx || []).push([y, where(p), Year().line(p)]); if (known(p)) N.push([`${p.n}, ${p.ab.lg} ${p.ab.n}년째`, `${where(p)}에서 ${Year().line(p)}.`, p.id]); grow(p, r);
    const l = Sim.lvl(p) - World.LG[p.ab.lg].pro; if (p.ab.n >= 2 && (r() < .3 || l < -.8) || l < -1.2 || p.age >= 36) { const t = G.names.indexOf(p.home); p.t = t < 0 ? 1 : t; delete p.ab; p.c = 3; if (p.t === 0) { s.ct[p.id] = {a: clamp(Math.round(6 + Sim.lvl(p) * 7), 3, 18), y: 2}; Year().track(s, p); } N.unshift([`${p.n}, ${G.names[p.t].split(' ')[0]}으로 돌아온다`.replace(/([가-힣])으로/, (_, c) => { const k = (c.charCodeAt(0) - 0xAC00) % 28; return c + (k && k !== 8 ? '으로' : '로'); }), '해외에서 뛰던 선수가 원래 팀 유니폼을 다시 입는다.', p.id]); if (known(p)) remember(s, p.id, 'home', `해외에서 돌아와 ${G.names[p.t].split(' ')[0]} 유니폼을 입음`, .5); } });
  Object.values(G.ps).forEach(p => { if (p.t >= 0 && !p.farm) p.sv = sv(p) + 1; }); let k = 0;
  Object.values(G.ps).filter(p => p.t > 0 && ready(p) && Sim.lvl(p) > .85).sort((a, b) => Sim.lvl(b) - Sim.lvl(a)).slice(0, 4).forEach(p => { if (k < 2 && r() < .28) { const c = G.names[p.t].split(' ')[0]; k++; send(s, p, away({...s, y: s.y + 1}, p)); p.ab.y = y + 1; N.push([`${c} ${p.n}, ${p.ab.lg}로 간다`, `포스팅으로 ${World.name(p.ab.lg, p.ab.t)}와 계약했다.`.replace(/(.)와 계약/, (_, q) => ((q.charCodeAt(0) - 0xAC00) % 28 ? q + '과' : q + '와') + ' 계약'), p.id]); } });
}
// 봄: 새로 온 투수 가운데 문제가 있는 사람이 5월에 불려 온다
function spring(s) { const G = s.G, a = G.teams[0].sp.map(i => G.ps[i]).filter(p => p.fx && p.ny === s.y && p.iw !== undefined), o = a.find(p => p.iw) || (R(s, 640)() < .35 ? a[0] : null); a.filter(p => p !== o && p.iw).forEach(p => HK.forEach(k => p.r[k] -= [0, .7, .45][p.iw])); if (o) { G.ids.fo = o.id; s.se.fw = o.iw; HK.forEach(k => o.r[k] -= 1.1); } else s.se.fw = -1; a.forEach(p => { if (p.iw !== undefined) { p.tw = p.iw; delete p.iw; } }); }
return {sync, enroll, list500, firstHire, find, plant, round, draft, scout, rookie, remain, LOOKS, ROUNDS, ASK, imports, room, deal, free, rivalsHire, POST, year, spring, where, xs, CAP, lastY};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, remember}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./world.js') : World, () => typeof module !== 'undefined' ? require('./career.js') : Career, () => typeof module !== 'undefined' ? require('./season.js') : Year, typeof module !== 'undefined' ? require('./lines.js') : LINES, () => typeof module !== 'undefined' ? require('./club.js') : globalThis.__club);
if (typeof module !== 'undefined') module.exports = Abroad;
