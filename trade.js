// 트레이드와 외국인 계약. 열 명 대 열 명까지, 세 해 뒤 지명권까지, 현금은 없다. 기울어진 거래는 이루어지지 않는다(docs/TRADE.md)
const Trade = (({rng, remember}, Sim, World, D, Club, Career, Squad, Abroad, Style, Year) => {
const FD = () => typeof module !== 'undefined' ? require('./found.js') : globalThis.__found, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (r, a) => a[r() * a.length | 0], pit = p => 'st' in p.r, R = (s, k) => rng(World.H(s.seed, s.y, s.se ? s.se.m + 2 : 0, k, 6161)), now = s => 2027 + s.y, hsh = (s, id, k) => rng(World.H(s.seed, k, ...[...String(id)].map(c => c.charCodeAt(0)))), LIM = {fx: 3, aq: 1}, MAX = 10, KEEP = 6, AHEAD = 3, jo = (...a) => Year().jo(...a), city = (s, t) => s.G.names[t].split(' ')[0];
// ── 값 ── 잘하는 선수 하나가 그저 그런 선수 여럿보다 훨씬 비싸다. 어린 선수는 앞날까지, 나이 든 선수는 남은 해만큼만
const PV = [0, 2.6, 1.35, .85, .6, .42, .3, .22, .16, .12, .09, .06], ROLE = {선발투수: 1.1, 마무리투수: .75, 불펜투수: .5};
const LINE = {포수: 1.22, 유격수: 1.22, 중견수: 1.14, '2루수': 1.08, '3루수': 1, 우익수: .95, 좌익수: .93, '1루수': .9, 지명타자: .8};
const nowV = (s, p) => Math.max(0, Math.exp(1.75 * (pit(p) ? Sim.lvl(p) : Sim.lvl(p) * .55 + FD().bat(p) * .5)) * (ROLE[p.pos] || LINE[p.pos] || 1) * (LINE[p.pos] > 1.05 && FD().bat(p) > .25 ? 1.15 : 1) * (p.fx ? .7 : p.aq ? .6 : p.age <= 28 ? 1 : Math.max(.12, 1 - .095 * (p.age - 28))) - .3);
const futV = (s, p, e = .3) => p.fx || p.aq || p.age > 26 ? 0 : Math.max(0, Math.exp(1.5 * Math.min(1.9, p.pt + Sim.gauss(hsh(s, p.id, 71)) * e)) * (27 - p.age) / 8 * .78 - .14);
const parse = k => k[0] === 'd' ? (([, y, r, o]) => ({y: +y, r: +r, o}))(k.split('|')) : null, key = (y, r, o) => `d|${y}|${r}|${o}`;
const rankOf = (s, name) => { const i = (s.ord || s.G.names).indexOf(name); return i < 0 ? 8 : i; };                      // 0이 우승팀
const pickV = (s, d) => PV[d.r] * (d.r === 1 ? .75 + rankOf(s, d.o) * .039 : 1) * Math.pow(.9, Math.max(0, d.y - now(s)));
function val(s, k, t) { const d = parse(k), W = t === undefined ? [1, 1] : Style().lean(s, t); if (d) return pickV(s, d) * W[1]; const p = s.G.ps[k]; return Math.max(nowV(s, p) * W[0], 0) + futV(s, p) * W[1] * (1 - Math.min(.5, nowV(s, p) * .1)); }
const sum = (s, a, t) => a.reduce((x, k) => x + Math.pow(val(s, k, t), 1.3), 0);
// ── 지명권 ── 바뀐 것만 적어 둔다
const owner = (s, y, r, o) => (s.px || []).find(x => x.y === y && x.r === r && x.o === o)?.w || o;
const picksOf = (s, name, y) => { const a = []; for (let r = 1; r <= 11; r++) for (const o of s.G.names) if (owner(s, y, r, o) === name) a.push(key(y, r, o)); return a; };
const firstY = s => now(s) + (s.se && s.se.m >= 5 ? 1 : 0), allPicks = (s, t) => { const a = []; for (let y = firstY(s); y < firstY(s) + AHEAD; y++) a.push(...picksOf(s, s.G.names[t], y)); return a; };
// 올해 우리가 뽑을 차례들: [라운드, 전체 순번]
function turns(s) { const y = now(s), ord = [...(s.ord || s.G.names)].reverse(), me = s.G.names[0]; return picksOf(s, me, y).map(parse).map(d => [d.r, (d.r - 1) * NT + 1 + Math.max(0, ord.indexOf(d.o)), d.o === me ? '' : d.o]).sort((a, b) => a[1] - b[1]); }
const nameOf = (s, k) => { const d = parse(k); return d ? `${d.y === now(s) ? '올해' : d.y === now(s) + 1 ? '내년' : d.y + '년'} ${d.r}라운드 지명권${d.o !== s.G.names[0] ? `(${d.o.split(' ')[0]})` : ''}` : s.G.ps[k].n; };
const brief = (s, a, n = 2) => { const b = [...a].sort((x, y) => val(s, y) - val(s, x)).map(k => nameOf(s, k)); return b.length > n + 1 ? `${b.slice(0, n).join(', ')} 외 ${b.length - n}` : b.join(', '); };
// ── 거래가 되나 ──
const open = s => !s.fd && (!s.se || s.se.m < 0 || s.se.m <= 3 && ['month', 'card', 'told'].includes(s.step));
const assets = (s, t) => Object.values(s.G.ps).filter(p => p.t === t && !p.dev && !p.dl && !(p.tr === s.y)).map(p => p.id);
function judge(s, t, give, take) {
  if (!give.length || !take.length) return {ok: 0, m: '주고받을 것을 골라 주세요.'}; if (give.length > MAX || take.length > MAX) return {ok: 0, m: '한쪽에 열 개까지예요.'};
  for (const [a, w] of [[give, 0], [take, t]]) for (let y = firstY(s); y < firstY(s) + AHEAD; y++) if (a.some(k => (parse(k) || {}).y === y) && picksOf(s, s.G.names[w], y).filter(k => !a.includes(k)).length < KEEP) return {ok: 0, m: `한 해에 지명권을 ${KEEP}장은 남겨야 해요.`};
  const inn = give.filter(k => !parse(k)).length, out = take.filter(k => !parse(k)).length; if (Squad().ours(s).length - inn + out > 76) return {ok: 0, m: '우리 선수단에 자리가 없어요. 몇 명을 더 보내야 해요.'};
  const n = (s.tl || []).filter(x => x[0] === s.y).length, rv = LG_().rival(s.G.names[0], s.G.names[t]), need = 1.03 + Math.max(0, n - 3) * .04 + (rv ? [0, .02, .06, .1][rv.v] : 0), g = sum(s, give), k = sum(s, take), fair = k ? g / k : 9, r = sum(s, give, t) / (sum(s, take, t) || .01), big = Math.max(g, k) > .9;
  if (big && fair > 1.75) return {ok: 0, r, m: '우리가 너무 많이 줘요. 리그에서 승인하지 않을 거예요.'}; if (r >= need && fair < .8 && big) return {ok: 0, r, m: '너무 기운 거래예요. 리그에서 승인하지 않을 거예요.'};
  return {ok: r >= need ? 1 : 0, r, m: r >= need ? '“좋습니다. 그렇게 하시죠.”' : r > .86 ? '“조금만 더 얹어 주시면요.”' : r > .55 ? '“그걸로는 많이 모자라요.”' : '“농담이시죠?”'};
}
// 무엇을 더 얹으면 되는지 상대가 말해 준다
function more(s, t, give, take) { const pool = [...assets(s, 0), ...allPicks(s, 0)].filter(k => !give.includes(k)).map(k => [k, val(s, k, t)]).filter(x => x[1] > .03).sort((a, b) => a[1] - b[1]); for (const [k] of pool) { const j = judge(s, t, [...give, k], take); if (j.ok) return k; } return null; }
// ── 실행 ── 자리를 비운 선수 대신 온 선수나 2군에서 채운다
const CAN = (p, pos) => !pit(p) && (pos === '지명타자' || p.pos === pos || pos !== '포수' && p.pos !== '포수' && (/루수|유격/.test(pos) ? /루수|유격|내야/.test(p.pos) : /익수|견수|외야/.test(p.pos)));
function patch(s, came) {
  const G = s.G, T = G.teams[0], ok = id => G.ps[id] && G.ps[id].t === 0 && !G.ps[id].dl, on = () => new Set([...Object.values(T.bat), ...T.bench, ...T.sp, ...T.rp]), best = f => { const u = on(); return Object.values(G.ps).filter(p => p.t === 0 && !u.has(p.id) && !p.dl && f(p)).sort((a, b) => Sim.lvl(b) + (came.includes(b.id) ? .5 : 0) - Sim.lvl(a) - (came.includes(a.id) ? .5 : 0))[0]; }, C = Career(), r = R(s, 31), mk = (pos, q) => C.make(s, r, 0, pos, 24, q);
  for (const pos of Sim.POS) if (!ok(T.bat[pos])) { const i = T.bench.findIndex(id => ok(id) && CAN(G.ps[id], pos)), c = best(p => CAN(p, pos)); let p; if (c && (i < 0 || Sim.lvl(c) > Sim.lvl(G.ps[T.bench[i]]))) p = c; else if (i >= 0) { p = G.ps[T.bench[i]]; T.bench[i] = null; } else p = mk(pos, -.7); p.pos = pos; T.bat[pos] = p.id; }
  for (const id of came) { const p = G.ps[id]; if (!p || on().has(id)) continue; if (!pit(p)) { const pos = Sim.POS.includes(p.pos) ? p.pos : p.pos === '내야수' ? '2루수' : '좌익수', o = G.ps[T.bat[pos]]; if (Sim.lvl(p) > Sim.lvl(o) + .1) { T.bat[pos] = id; p.pos = pos; const j = T.bench.findIndex((b, i) => i && (!ok(b) || Sim.lvl(G.ps[b]) < Sim.lvl(o))); if (j > 0 && pos !== '포수') T.bench[j] = o.id; } } else if (p.pos === '선발투수') { const j = T.sp.map((q, i) => [ok(q) ? Sim.lvl(G.ps[q]) : -9, i]).sort((a, b) => a[0] - b[0])[0]; if (Sim.lvl(p) > j[0]) T.sp[j[1]] = id; } else { const j = T.rp.map((q, i) => [ok(q) ? Sim.lvl(G.ps[q]) : -9, i]).sort((a, b) => a[0] - b[0])[0]; if (Sim.lvl(p) > j[0]) T.rp[j[1]] = id; } }
  T.bench = T.bench.map((id, i) => { if (ok(id)) return id; const p = best(p => !pit(p) && (i === 0 ? p.pos === '포수' : p.pos !== '포수')) || mk(i === 0 ? '포수' : i % 2 ? '내야수' : '외야수', -.9); return p.id; }); T.bench.forEach((id, i) => { const p = G.ps[id]; if (i) p.pos = /익수|견수|외야/.test(p.pos) ? '외야수' : '내야수'; });
  T.sp = T.sp.map(id => { if (ok(id)) return id; const p = best(p => pit(p) && p.pos === '선발투수') || best(pit) || mk('선발투수', -.6); return p.id; }); T.sp.forEach(id => { G.ps[id].pos = '선발투수'; G.ps[id].r.st = Math.max(13, G.ps[id].r.st); });
  T.rp = T.rp.map(id => { if (ok(id)) return id; const p = best(p => pit(p) && p.pos !== '선발투수') || best(pit) || mk('불펜투수', -.6); return p.id; }); T.rp.forEach((id, i) => { const p = G.ps[id]; p.pos = i ? '불펜투수' : '마무리투수'; p.r.st = Math.min(3.5, p.r.st); }); Club().sweep(s);
}
// 달이 시작할 때 명단을 살핀다. 없는 선수나 두 자리에 든 선수가 있으면 그 팀만 다시 채운다
function mend(s) { const G = s.G; G.teams.forEach((T, t) => { const on = new Set(); let bad = 0; const see = id => { const p = G.ps[id]; if (!p || p.t !== t || on.has(id) || p.dl && !t) { bad = 1; return null; } on.add(id); return id; }; for (const k in T.bat) T.bat[k] = see(T.bat[k]); for (const k of ['bench', 'sp', 'rp']) T[k] = T[k].map(see); if (bad) t ? Career().relist(s, t) : patch(s, []); }); }
function swapTo(s, k, t, from) { const d = parse(k); if (d) { s.px = (s.px || []).filter(x => !(x.y === d.y && x.r === d.r && x.o === d.o)); const w = s.G.names[t]; if (w !== d.o) s.px.push({y: d.y, r: d.r, o: d.o, w}); return; } const p = s.G.ps[k]; p.t = t; p.tr = s.y; delete s.ct[t === 0 ? '' : k]; if (t === 0) { p.sal = p.sal ?? Squad().wage(s, p); Squad().mil(s, p); } else p.farm = 0; }
const LG_ = () => typeof module !== 'undefined' ? require('./league.js') : globalThis.__lg;
const over = (s, t) => Object.entries(LIM).flatMap(([f, n]) => { const a = Object.values(s.G.ps).filter(p => p.t === t && p[f]); return a.length > n ? a.sort((x, y) => Sim.lvl(x) - Sim.lvl(y)).slice(0, a.length - n) : []; });
function run(s, a, b, give, take) { // a가 give를 주고 take를 받는다
  give.forEach(k => swapTo(s, k, b, a)); take.forEach(k => swapTo(s, k, a, b)); for (const t of [a, b]) if (t) { over(s, t).forEach(p => { p.t = -1; p.why = '방출'; if (!s.mem.some(m => m.id === p.id)) delete s.G.ps[p.id]; }); Career().relist(s, t); }
}
function make(s, t, give, take) {
  if (!judge(s, t, give, take).ok) return null; const G = s.G, pl = a => a.filter(k => !parse(k)), c = city(s, t), lostF = pl(give).some(k => G.ps[k].fx); pl(give).forEach(k => { const p = G.ps[k]; Year().track(s, p); remember(s, k, 'trade', `${Career().to(G.names[t])} 트레이드`, p.farm ? -.6 : -1); }); pl(take).forEach(k => { Year().track(s, G.ps[k]); remember(s, k, 'come', `${c}에서 트레이드로 옴`, .5); });
  const say = `${brief(s, give)} 보내고 ${brief(s, take)} 받음`; run(s, 0, t, give, take); if (s.G.teams[0].sp.length && s.se && s.se.m >= 0) patch(s, pl(take)); else { Career().relist(s, 0); }
  Club().apply(s); Squad().money(s); s.hb.bold++; (s.tl = s.tl || []).push([s.y, c, say]); s.ho = over(s, 0).length ? 1 : 0; const n = Object.values(G.ps).filter(p => p.t === 0 && p.fx).length; if (lostF && !s.ho && n < LIM.fx && s.se && s.se.m >= 0) refill(s); s.to = null; return say;
}
// ── 상대가 먼저 내미는 다섯 가지 ── 달마다 새로 온다
function match(s, r, pool, goal, t, n) { let b = null; for (let i = 0; i < 46; i++) { const c = [], m = 1 + (r() * n | 0); for (let j = 0; j < m; j++) { const k = pick(r, pool); if (k && !c.includes(k)) c.push(k); } const q = c.length ? sum(s, c) / goal : 0, e = Math.abs(Math.log(q || .01)) + c.length * .02; if (q && (!b || e < b.e)) b = {c, e, q}; } return b; }
function offers(s) {
  const at = s.y * 10 + (s.se ? s.se.m : -1); if (s.to && s.to.at === at) return s.to.a; const r = R(s, 41), a = [], us = [...assets(s, 0), ...allPicks(s, 0).filter(k => parse(k).r <= 4)].filter(k => val(s, k) > .35), sea = s.se && s.se.m >= 0, rk = t => Sim.table(s.G).findIndex(x => x.i === t);
  for (let i = 0; i < 90 && a.length < 5 && us.length; i++) { const t = 1 + (r() * (NT - 1) | 0); if (a.filter(o => o.t === t).length > (i > 50 ? 1 : 0)) continue; const th = [...assets(s, t), ...allPicks(s, t).filter(k => parse(k).r <= 5)].filter(k => val(s, k) > .12), low = sea && rk(t) >= 10, W = Style().lean(s, t); let take, give;
    const star = th.filter(k => !parse(k) && (low ? s.G.ps[k].fx || s.G.ps[k].age >= 30 : true) && val(s, k) > .7), big = r() < .04; if (!star.length) continue; take = [pick(r, star)]; if (big) for (let j = 0; j < 4; j++) { const k = pick(r, th); if (!take.includes(k)) take.push(k); } else if (r() < .3) { const k = pick(r, th); if (!take.includes(k)) take.push(k); }
    const want = us.filter(k => parse(k) || (W[1] > W[0] || low ? s.G.ps[k].age <= 26 : s.G.ps[k].age >= 24)), b = match(s, r, want.length > 4 ? want : us, sum(s, take), t, big ? 7 : 3); if (!b || b.q < .78 || b.q > 1.5) continue; give = b.c; if (!judge(s, t, give, take).ok) continue; a.push({t, give, take}); }
  s.to = {at, a}; return a;
}
// 다른 팀끼리도 거래한다
function others(s) { const r = R(s, 51), out = [], tb = Sim.table(s.G).map(x => x.i).filter(t => t), n = s.se.m === 3 ? 2 : r() < .45 ? 1 : 0; for (let i = 0; i < 30 && out.length < n; i++) { const a = pick(r, tb.slice(0, 8)), b = pick(r, tb.slice(8)), th = assets(s, b).filter(k => { const p = s.G.ps[k]; return val(s, k) > .6 && (p.fx || p.age >= 29); }); if (!th.length) continue; const take = [pick(r, th)], pool = [...assets(s, a).filter(k => s.G.ps[k].age <= 25), ...allPicks(s, a).filter(k => parse(k).r <= 4)].filter(k => val(s, k) > .1), m = match(s, r, pool, sum(s, take), b, 3); if (!m || m.q < .8 || m.q > 1.3) continue; const say = [nameOf(s, take[0]), m.c.map(k => nameOf(s, k).replace(/\(.*\)/, '')).join(', ')], ca = city(s, a), cb = city(s, b); run(s, a, b, m.c, take); out.push([`${ca}, ${say[0]} 영입`, `${cb}에서 데려오는 대신 ${say[1]} 내줬다.`.replace(/(\S) 내줬다/, (_, c) => { const k = (c.charCodeAt(0) - 0xAC00) % 28; return c + (k ? '을' : '를') + ' 내줬다'; })]); } return out; }
// ── 외국인 방출 ── 그냥 보내면 다른 팀이 데려갈 수 있다. 보호권을 쓰면 세 해 동안 다른 팀에 못 가지만 선수들 사이에 소문이 난다
function release(s, id, keep) { const p = s.G.ps[id], r = R(s, 61 + String(id).length); p.t = -1; p.why = '귀국'; Year().track(s, p); if (keep) { (s.bz = s.bz || []).push({n: p.n, until: now(s) + 3}); remember(s, id, 'bye', '보호권을 걸고 내보냄', -1.5); } else { remember(s, id, 'bye', '재계약하지 않고 보냄', -.4); if (Sim.lvl(p) > .3 && r() < .5) { const t = 1 + (r() * (NT - 1) | 0), a = Object.values(s.G.ps).filter(q => q.t === t && q.fx && pit(q) === pit(p)).sort((x, y) => Sim.lvl(x) - Sim.lvl(y))[0]; if (a && Sim.lvl(a) < Sim.lvl(p)) { a.t = -1; a.why = '방출'; if (!s.mem.some(m => m.id === a.id)) delete s.G.ps[a.id]; p.t = t; p.c = 1; delete p.why; if (s.se && s.se.m >= 0) Career().relist(s, t); remember(s, id, 'riv', `${city(s, t)} 유니폼을 입음`, 0); return city(s, t); } } } return ''; }
const shields = s => (s.bz || []).filter(b => b.until >= now(s));
function cut(s, id, keep) { const to = release(s, id, keep); s.ho = over(s, 0).length ? 1 : 0; if (s.se && s.se.m >= 0) patch(s, []); return to; }
// 시즌 중에 빈 외국인 자리. 다섯 명을 보고받거나 그냥 둔다
function refill(s, k) { const P = Object.values(s.G.ps).filter(p => p.t === 0 && p.fx && pit(p)).length; s.rf = {list: Abroad().find(s, k || (P < 2 ? 'P' : 'H'), 5, 40 + s.se.m), nt: {}, asked: []}; }
function fillin(s, id) { const c = s.rf && s.rf.list.find(c => c.id === id); if (!c) { s.rf = null; return ''; } const q = Abroad().plant(s, 0, c, c.k); q.pay = Math.round(c.cost * (1 - s.se.m / 8) / 5) * 5; Sim.POS && ['k', 'b', 'p', 'h'].forEach(k => q.r[k] -= [0, .7, .35][c.w]); q.tw = c.w; Year().track(s, q); remember(s, q.id, 'sign', `시즌 중에 ${c.lg} ${c.club}에서 데려옴`, .5); s.rf = null; s.ho = over(s, 0).length ? 1 : 0; patch(s, [q.id]); return q.n; }
// ── 외국인 협상 ── 돈을 부르는 만큼 줄지, 옵션을 늘릴지, 깎을지. 운영팀장과 단장의 솜씨, 선수의 성향이 가른다
const CAPF = 150, TRAIT = {money: '돈 얘기부터 꺼내요. 다른 팀 제안도 있대요.', safe: '보장 금액이 제일 중요하대요. 아이가 셋이에요.', bold: '잘하면 더 받고 싶대요. 자신이 있나 봐요.', korea: '한국에서 꼭 뛰어 보고 싶대요. 친구가 KBO에 있었대요.'}, HOW = {full: '부른 대로 준다', opt: '보장을 줄이고 옵션을 늘린다', less: '조금 깎아 본다', low: '많이 깎아 본다'};
const r5 = v => Math.round(v / 5) * 5, term = (c, h) => h === 'full' ? [c.g, c.o] : h === 'opt' ? [r5(c.g * .72), Math.min(CAPF - r5(c.g * .72), r5(c.o * 1.9 + 5))] : h === 'less' ? [r5(c.g * .88), c.o] : [r5(c.g * .74), r5(c.o * .7)], load = ([g, o]) => g + r5(o / 2);
const skill = s => clamp(s.log.filter(l => l.rk).length * .12 + s.log.filter(l => l.fall === '우승').length * .35 + (s.ng || 0) * .04, 0, 2);    // 단장의 솜씨: 해가 쌓이고, 우승하고, 협상을 해 볼수록
function talk(s, c, h) { const r = hsh(s, c.id + h, 81 + s.y), z = s.org ? Club().z(s, 'ops') : 0, base = {full: 1.2, opt: .58, less: .58, low: .2}[h] + z * .1 + skill(s) * .09 - shields(s).length * .05 + (h === 'full' ? 0 : {money: -.22, safe: h === 'opt' ? -.34 : .02, bold: h === 'opt' ? .34 : -.05, korea: .24}[c.tp]); return r() < base; }
return {MAX, AHEAD, KEEP, LIM, CAPF, TRAIT, HOW, val, sum, parse, key, nameOf, brief, picksOf, allPicks, turns, open, assets, judge, more, make, offers, others, over, release, cut, shields, refill, fillin, term, load, skill, talk, patch, mend, nowV, futV};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./world.js'), require('./rules.js').D, () => require('./club.js'), () => require('./career.js'), () => require('./squad.js'), () => require('./abroad.js'), () => require('./style.js'), () => require('./season.js')] : [{rng, remember}, Sim, World, D, () => globalThis.__club, () => Career, () => globalThis.__squad, () => Abroad, () => globalThis.__style, () => Year]));
globalThis.__trade = Trade;
if (typeof module !== 'undefined') module.exports = Trade;
