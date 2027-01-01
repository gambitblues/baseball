// 구단주 재가: 총액 60억 이상 계약은 구단주가 도장을 찍어야 한다(docs/MONEY.md). 허락, 조건부 허락, 거절
const Nod = (({rng, person, offer, used}, Sim, Soul, World, Fin, Career, Rec) => {
const LINE = 60, H = World.H, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), city = s => String(s.G.names[0]).split(/[ \u00a0]/)[0];
const SOFT = ['인천', '광주', '동대문', '제주', '수원'];                     // 말을 놓는 구단주. 물려받은 사람은 말을 높인다
const box = s => s.ap && s.ap.y === s.y ? s.ap.a : (s.ap = {y: s.y, a: {}}).a, cost = (p, how) => p[how === 'L' ? 'cL' : 'cM'], years = (p, how) => p[how === 'L' ? 'yL' : 'yM'], total = (p, how) => cost(p, how) * years(p, how), need = (p, how) => total(p, how) >= LINE, got = (s, id, how) => box(s)[id + how];
// 설득하는 말 셋. 구단주마다 잘 듣는 말이 다르다
const WHY = {win: '우승하려면 이 선수가 필요합니다', gate: '관중이 늘고 유니폼이 팔립니다', me: '잘못되면 제가 책임지겠습니다'};
const EAR = {rich: {win: .3, gate: 0, me: .1}, corp: {win: .1, gate: .28, me: .05}, plain: {win: .1, gate: .1, me: .3}, miser: {win: -.1, gate: .3, me: .05}};
// 구단주의 생각: 성격, 나를 믿는 정도, 작년 성적, 살림, 금액, 나이
function judge(s, p, sum, why, salt = 0) {
  const k = Fin().type(s.G.names[0]), b = (s.bk || []).at(-1), r = rng(H(s.seed, s.y, 881 + salt, ...String(p.id).split('').map(c => c.charCodeAt(0)))), x = {rich: .85, corp: .3, plain: .1, miser: -.2}[k] + (s.tr - 50) / 40 + ((s.last9 || 5) - 4.5) * .07 + (b ? clamp(b.net / 90, -.3, .3) : 0) - (sum - LINE) / 90 - (p.age >= 33 ? .3 : 0) + EAR[k][why] + (r() - .5) * .5;
  if (s.f.own === 'y' && s.f.ownId === p.id) return 'ok'; if (x > .4) return 'ok'; if (x < -.15) return 'no'; return k === 'rich' || k === 'corp' && r() < .7 || k === 'plain' && r() < .4 ? 'vow' : 'cut';
}
const SAY = {
  ok: [['그래, 데려와. 도장은 여기 찍었어.', '자네가 그렇게까지 말하는데 안 들어줄 수가 있나.', '돈은 이런 데 쓰라고 모으는 거지. 가서 잡아.'], ['좋습니다. 여기 도장 찍었어요.', '설명은 충분히 들었어요. 진행하세요.', '이 선수라면 저도 보고 싶네요. 데려오세요.']],
  vow: [['좋아. 대신 올해 3위 안에는 들어야 해. 약속할 수 있지?', '도장은 찍을게. 가을에 야구를 하게 해 줘.'], ['허락할게요. 대신 올해 3위 안에 드는 걸로 약속해요.', '이 금액이면 가을야구는 해야죠. 그 조건으로 찍겠습니다.']],
  cut: [['선수는 좋은데 값이 너무 세. {a}억이면 찍어 주지.', '조금만 깎아 와. 한 해 {a}억까지는 눈 감을게.'], ['한 해 {a}억까지만 쓸 수 있어요. 그 안에서 해 보세요.', '숫자를 조금 줄여 주세요. 한 해 {a}억이면 찍을게요.']],
  no: [['안 돼. 그 돈이면 2군 아이들을 몇 명을 먹이는데.', '지금은 아니야. 그냥 다른 선수를 알아봐.'], ['이번엔 어렵겠어요. 지금 살림에는 너무 큰 돈이에요.', '미안하지만 도장은 못 찍겠어요.']],
  own: [['내가 데려오라고 했잖아. 뭘 물어봐.'], ['제가 먼저 얘기한 선수잖아요. 당연히 좋죠.']]};
const line = (s, k, v, n) => { const a = SAY[k][SOFT.includes(city(s)) && !Career().own(s).f.includes('j') ? 0 : 1]; return a[(s.seed % 89 + s.y + n) % a.length].replace('{a}', v); };
const low = (p, how, st) => { const y = years(p, how), a = cost(p, how); return st === 'cut' ? Math.max(Math.round(a * .85), Math.floor((LINE - 1) / y)) : Math.floor((LINE - 1) / y); };
// 재가를 받으러 간다. 반 주가 지나고, 그사이 다른 팀이 데려갈 수도 있다
function ask(s, id, how, why) {
  const p = person(s, id); if (got(s, id, how) || s.deal[id] || !need(p, how)) return got(s, id, how); const own = s.f.own === 'y' && s.f.ownId === id, st = judge(s, p, total(p, how), why); s.act--; s.mk.forEach(q => { if (q.last && !s.deal[q.id] && used(s) >= q.last) { s.deal[q.id] = 'gone'; s.news.push(q.id); } });
  const e = box(s)[id + how] = {st, why, t: '', a: low(p, how, st)}; e.t = line(s, own && st === 'ok' ? 'own' : st, e.a, id.length + p.age); return e;
}
// 도장을 받은 뒤의 계약. 깎은 조건은 선수가 거절할 수 있다
function sign(s, id, how) {
  const p = person(s, id), e = got(s, id, how); if (!need(p, how)) return offer(s, id, how); if (!e || s.deal[id]) return null; const full = e.st === 'ok' || e.st === 'vow'; let ok;
  if (full) { ok = offer(s, id, how, 1); } else { const was = cost(p, how); if (e.a > s.cash) return null; const q = s.G && s.G.ps[id], r = rng(H(s.seed, s.y, 882, p.age, p.n.charCodeAt(1), was)), v = clamp(.2 + (e.a / was - .7) * 2.1 + (s.rel[id] || 0) * .12 + (s.G ? Rec().pull(s, s.G.names[0]) * .15 : 0) - (q ? Soul.z(q, 'greed') * .08 : 0), .05, .92); if (r() < v) { p[how === 'L' ? 'cL' : 'cM'] = e.a; ok = offer(s, id, how, 1); } else { s.deal[id] = 'no'; ok = false; } }
  if (ok && full) bind(s, id, e.st, e.why); return ok;
}
// 도장을 받은 계약은 시즌이 끝나고 다시 따진다
function bind(s, id, st, why) { (s.f.nod = s.f.nod || []).push({id, me: why === 'me' ? 1 : 0, vow: st === 'vow' ? 1 : 0}); }
// 시즌 마지막 날. 구단주의 믿음이 얼마나 움직이는지와 한마디
function after(s, rk) {
  const a = s.f.nod || [], out = []; let d = 0; if (!a.length) return {d, t: []}; if (a.some(x => x.vow)) { const ok = rk <= 3; d += ok ? 4 : -9; out.push(ok ? '3위 안에 든다는 약속을 지켰어요. 구단주가 먼저 악수를 청했어요.' : '3위 안에 든다는 약속을 못 지켰어요. 구단주가 그 계약서를 다시 꺼내 봤대요.'); }
  for (const x of a) { const p = s.G.ps[x.id]; if (!p) continue; const w = p.wl ?? 0; if (w < 1) { d -= x.me ? 7 : 4; out.push(`${p.n} 계약 얘기가 나오자 구단주가 말을 아꼈어요.${x.me ? ' “책임지신다고 하셨죠.”' : ''}`); } else if (w >= 3.5) { d += x.me ? 5 : 3; out.push(`구단주가 ${p.n} 유니폼을 입고 왔어요. 도장 찍길 잘했대요.`); } }
  return {d: clamp(d, -16, 10), t: out.slice(0, 2)};
}
// 시즌 중 연장 계약
function extend(s, p, a) { const sum = a * 4; if (sum < LINE) return {ok: 1, a}; const st = judge(s, p, sum, 'win', 7), e = low({yL: 4, cL: a}, 'L', st), t = line(s, st, e, p.age); if (st === 'ok' || st === 'vow') { bind(s, p.id, st, 'win'); return {ok: 1, a, t}; } const r = rng(H(s.seed, s.y, 883, p.age, a)); return {ok: r() < clamp(.25 + (e / a - .7) * 2.1 + (s.rel[p.id] || 0) * .12 - Soul.z(p, 'greed') * .08, .05, .92) ? 1 : 0, a: e, t, less: 1}; }
// 시험용: 필요하면 재가를 받고 계약까지
function auto(s, id, how, why = 'win') { const p = person(s, id); if (!need(p, how)) return offer(s, id, how); if (cost(p, how) > s.cash || s.act < 1) return null; ask(s, id, how, why); return s.deal[id] ? false : sign(s, id, how); }
return {LINE, WHY, total, need, got, ask, sign, after, extend, auto, judge, bind};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./soul.js'), require('./world.js'), () => require('./fin.js'), () => require('./career.js'), () => require('./rec.js')] : [{rng, person, offer, used}, Sim, Soul, World, () => globalThis.__fin, () => Career, () => Rec]));
globalThis.__nod = Nod;
if (typeof module !== 'undefined') module.exports = Nod;
