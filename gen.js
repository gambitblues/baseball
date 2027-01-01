// 세대: 한 단장은 스무 해를 일하고 은퇴한다. 리그와 기록은 그대로 두고 다음 단장이 이어받는다. 다섯 세대면 백 년(docs/GENERATION.md)
const Gen = ((Lg, Sim, World, Career, Rec, Hist, Style, Own) => {
const SPAN = globalThis.YEARS || 20, MAX = 5, H = World.H, city = n => String(n).split(' ')[0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const jo = (...a) => (typeof module !== 'undefined' ? require('./season.js') : Year).jo(...a);
const from = s => s.g0 || 0, gens = s => s.gens || (s.gens = []), no = s => gens(s).length + (s.gd ? 0 : 1), over = s => s.y + 1 - from(s) >= SPAN, log = s => s.log.filter(l => l.y >= from(s)), left = s => MAX - gens(s).length;
// 단장이 물러나는 날 한 줄을 남긴다. picks는 그 단장이 데려와 아직 뛰는 선수들
function close(s) {
  if (s.gd) return; const L = log(s), w = L.filter(l => l.rk), b = [...w].sort((x, y) => (y.fall === '우승') - (x.fall === '우승') || x.rk - y.rk)[0], picks = [...new Set(s.mem.filter(m => ['draft', 'sign', 'callup', 'come'].includes(m.k)).map(m => m.id))].filter(i => s.G.ps[i] && s.G.ps[i].t >= 0);
  const st = s.st || (s.st = Career().story(s)); gens(s).push({n: gens(s).length + 1, a: Y0 + from(s), b: Y0 + s.y, t: [...new Set(w.map(l => city(l.team)))], c: w.filter(l => l.fall === '우승').length, f: w.filter(l => l.fall).length, w: w.reduce((a, l) => a + l.w, 0), l: w.reduce((a, l) => a + l.l, 0), d: w.reduce((a, l) => a + l.d, 0), top: b ? [Y0 + b.y, b.fall === '우승' ? '우승' : b.rk + '위'] : null, p: st.people.slice(0, 3).map(p => p.n), k: picks.slice(0, 40)}); s.gd = 1;
}
// 다음 단장이 고를 수 있는 팀: 지금 팀, 그리고 작년 성적이 위, 가운데, 아래인 팀
function choices(s) { const a = (s.ps && s.ps.t || Sim.table(s.G).map(x => x.i)).filter(t => t !== 0); return [0, a[0], a[a.length >> 1], a.at(-1)].map(t => ({t, n: s.G.names[t], rk: Sim.rank(s.G, t), c: Hist().titles(s, s.G.names[t]).length})); }
function next(s, t) {
  if (!s.gd || left(s) < 1) return false; const rk = Sim.rank(s.G, t); if (t) Career().move(s, t); else { s.tr = 60 + Style().MARKET[Style().of(s.G.names[0]).market][3]; s.last9 = clamp(9 - rk, 1, 8); s.tier = rk >= 6 ? 'low' : rk >= 3 ? 'mid' : 'top'; }
  // 앞 단장의 기억은 기록실에만 남는다. 선수들의 마음은 조금 남는다
  s.mem = []; for (const k in s.rel) { s.rel[k] = Math.round(s.rel[k] * 40) / 100; if (!s.G.ps[k] || s.G.ps[k].t < 0 || Math.abs(s.rel[k]) < .1) delete s.rel[k]; }
  for (const k in s.G.ps) if (s.G.ps[k].t === -1) delete s.G.ps[k]; for (const k in s.ct) if (!s.G.ps[k]) delete s.ct[k]; s.cast = s.cast.filter(c => s.G.ps[c.id] && s.G.ps[c.id].t === 0); s.old = []; s.hb = {ask: 0, sign: 0, kid: 0, cold: 0, warm: 0, bold: 0};
  Object.assign(s, {st: null, gd: 0, g0: s.y + 1, debt: 0, coach: null, fired: 0, ng: 0, off: null, off1: null, h2: null}); Career().rollover(s); s.hand = {y: s.y, t: note(s, !t)}; return rk;
}
// 책상 서랍의 메모. 지금 팀에 실제로 있는 사람과 계약만 쓴다
function note(s, same) {
  const r = (i => () => (i = (i * 16807) % 2147483647) / 2147483647)((H(s.seed, s.y, 771) >>> 0) % 2147483646 + 1), pick = a => a[r() * a.length | 0], G = s.G, us = Object.values(G.ps).filter(p => p.t === 0), A = [], best = us.filter(p => !p.farm && !p.fx && !p.aq).sort((a, b) => Sim.lvl(b) - Sim.lvl(a))[0], kid = us.filter(p => p.farm && p.age <= 23).sort((a, b) => b.pt - a.pt + ((H(s.seed, a.age, a.n.charCodeAt(1)) >>> 0) % 9 - (H(s.seed, b.age, b.n.charCodeAt(1)) >>> 0) % 9) * .05)[0], C = Object.entries(s.ct).map(([i, c]) => [G.ps[i], c]).filter(x => x[0] && x[1].y >= 2).sort((a, b) => b[1].a - a[1].a)[0], g = gens(s).at(-1);
  if (best) A.push(pick([`${jo(best.n, '은', '는')} 말수가 적어요. 먼저 말을 걸어 주세요. 우리 팀에서 제일 잘하는 선수예요.`, `힘든 날에는 ${best.n} 타석이나 등판을 보러 가세요. 저는 그걸로 버텼어요.`, `${jo(best.n, '이', '가')} 단장실에 오면 커피 말고 물을 주세요. 긴장하면 손을 떨거든요.`].slice(0, same ? 3 : 1)));
  if (kid) A.push(pick([`2군 ${kid.pos} ${jo(kid.n, '을', '를')} 꼭 한번 직접 보세요. 숫자로는 안 보이는 게 있어요.`, `${kid.n}, ${kid.age}세. 아직 아무도 모르는 이름인데 저는 자꾸 눈이 가더라고요.`, `2군 경기 보러 가시면 ${kid.n}부터 찾아보세요. 맨 마지막까지 남아서 연습해요.`]));
  if (C) A.push(pick([`${C[0].n} 계약이 ${C[1].y}년 남았어요. 한 해 ${C[1].a}억이에요. 계산기는 미리 두드려 보세요.`, `${jo(C[0].n, '과', '와')} 한 약속이 ${C[1].y}년 더 있어요. 제가 도장을 찍었으니 잘 부탁드립니다.`]));
  if (same && g) A.push(g.c ? pick([`우승하던 날 마신 샴페인 병이 둘째 서랍에 있어요. ${g.c > 1 ? '제일 작은 게 첫 번째예요.' : '버리지 말아 주세요.'}`, '우승 사진은 벽에 그대로 걸어 뒀어요. 옆에 자리를 비워 놨고요.']) : pick(['우승은 못 했어요. 그게 제일 미안하고, 그래서 제일 부러워요.', '트로피 놓으려고 비워 둔 자리가 있어요. 화분이라도 두세요, 당분간은.']));
  return same ? A : A.filter((_, i) => i !== 0 || best);
}
// 다섯 단장이 지나간 뒤: 기록실에 있는 것만 모은다
function century(s) { const h = Hist().his(s), n = {}; h.ch.forEach(x => n[city(x.t)] = (n[city(x.t)] || 0) + 1); return {years: s.y + 1, gens: gens(s), ch: Object.entries(n).sort((a, b) => b[1] - a[1]), one: Rec().of(s).one, hof: h.hof.length, hofm: h.hof.filter(x => x.mgr).length, nums: (s.nums || []).length, att: (s.att || []).reduce((a, x) => a + x[1], 0)}; }
// 역대 단장
const bosses = a => a.map(g => `<div class="truth"><h3>${g.n}대 단장</h3><p class="dim">${g.a}년부터 ${g.b}년까지, ${g.t.join(', ') || '팀 없음'}</p><p>${g.w}승 ${g.l}패${g.d ? ` ${g.d}무` : ''}. ${g.c ? `우승 ${g.c}번, ` : ''}가을야구 ${g.f}번.${g.top ? ` 제일 좋았던 해는 ${g.top[0]}년 ${g.top[1]}.` : ''}</p>${g.p.length ? `<p class="dim">함께한 사람 ${g.p.join(', ')}</p>` : ''}</div>`).join('');
return {bosses, SPAN, MAX, from, gens, no, over, log, left, close, choices, next, note, century};
})(...(typeof module !== 'undefined' ? [require('./league.js'), require('./sim.js'), require('./world.js'), () => require('./career.js'), () => require('./rec.js'), () => require('./history.js'), () => require('./style.js')] : [Lg, Sim, World, () => Career, () => Rec, () => globalThis.__hist, () => globalThis.__style]));
globalThis.__gen = Gen;
if (typeof module !== 'undefined') module.exports = Gen;
