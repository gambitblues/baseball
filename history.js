// 구단의 역사: 우승과 그해의 사람들, 상, 기록, 명예의 전당. 상은 성적으로만 준다(docs/HISTORY.md)
const Hist = (({rng, remember, D}, Sim, World, Club, Style, Year) => {
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), pit = p => 'st' in p.r, now = s => Y0 + s.y, H = World.H, pick = (r, a) => a[r() * a.length | 0], clean = n => n.replace(/\u00a0/g, ' '), jo = (...a) => Year().jo(...a);
const LG = () => typeof module !== 'undefined' ? require('./league.js') : globalThis.__lg;
const AW = {mvp: 'MVP', cy: '최고투수상', hit: '최고타자상', glove: '최고수비상', gg: '골드글러브', ss: '실버슬러거', roy: '신인상', as: '올스타'};
const his = s => s.his = s.his || {ch: [], aw: [], re: [], hof: [], yr: [], sb: {}};
// 2010년에 열여섯 팀이 함께 출범했다. 그 전의 역사는 없다
const START = Y0;
// ── WAR ── 타격, 수비(OAA), 자리. 투수는 준 점수와 FIP를 반씩
const ADJ = {포수: 10, 유격수: 7, 중견수: 3, '2루수': 2.5, '3루수': 2.5, 좌익수: -7, 우익수: -7, 외야수: -4, 내야수: 1, '1루수': -11, 지명타자: -16};
const woba = x => (.69 * x.BB + .89 * (x.H - x.D - x.T - x.HR) + 1.27 * x.D + 1.62 * x.T + 2.1 * x.HR) / (x.PA || 1);
function base(G) { const b = {}, p = {}; for (const q of Object.values(G.ps)) { const d = pit(q) ? p : b; for (const k in q.x) d[k] = (d[k] || 0) + q.x[k]; } return {w: woba(b), ra: p.R * 27 / p.O, c: Style().fipC(G)}; }
const runs = (p, L) => (woba(p.x) - L.w) / 1.2 * p.x.PA + p.x.SB * .2 - p.x.CS * .42, war = (p, L) => pit(p) ? p.x.O ? (L.ra + 1.05 - (p.x.R * 27 / p.x.O + Style().fip(p.x, L.c) * L.ra / 4.4) / 2) * p.x.O / 27 / 10.5 * (p.x.SV > 10 ? 1.25 : 1) : 0 : p.x.PA ? (runs(p, L) + p.x.OA * .8 + (ADJ[p.pos] ?? 0) * p.x.PA / 620 + 18 * p.x.PA / 620) / 10.5 : 0;
// ── 상 ── 사람이 뽑지 않는다. 그해 성적 순서대로다
function rate(s) { const L = base(s.G), a = Object.values(s.G.ps).filter(p => p.t >= 0 && !p.farm && (p.x.PA || p.x.O)).map(p => ({p, w: war(p, L), r: pit(p) ? 0 : runs(p, L)})); return {L, a}; }
const top = (a, f, v, n = 1) => a.filter(f).sort((x, y) => v(y) - v(x)).slice(0, n).map(x => x.p), FPOS = ['포수', '1루수', '2루수', '3루수', '유격수', '좌익수', '중견수', '우익수'];
const give = (p, k) => { if (!p) return; p.aw = p.aw || {}; p.aw[k] = (p.aw[k] || 0) + 1; };
// 리그마다 스물네 명. 자리마다 제일 잘한 선수와 그다음 여섯, 선발 다섯, 불펜 넷
function stars(s) { const {a} = rate(s), G = s.G, out = {}; for (const k of ['C', 'S']) { const b = a.filter(x => LG().lg(G.names[x.p.t]) === k && !x.p.dl), one = FPOS.concat('지명타자').flatMap(q => top(b, x => x.p.pos === q, x => x.w - (x.p.x.PA < 120 ? 9 : 0), 1)), on = new Set(one.map(p => p.id)), ca = top(b, x => x.p.pos === '포수' && !on.has(x.p.id), x => x.w, 1); ca.forEach(p => on.add(p.id)); out[k] = [...one, ...ca, ...top(b, x => !pit(x.p) && !on.has(x.p.id), x => x.w, 5), ...top(b, x => x.p.pos === '선발투수', x => x.w, 5), ...top(b, x => pit(x.p) && x.p.pos !== '선발투수', x => x.w, 4)]; } const set = [...out.C, ...out.S]; set.forEach(p => give(p, 'as')); his(s).as = {y: now(s), a: set.map(p => [p.n, clean(G.names[p.t]), p.pos])}; return {...out, mine: set.filter(p => p.t === 0)}; }
function awards(s) {
  const {a} = rate(s), full = x => x.p.x.PA >= 440, me = p => p && [p.n, clean(s.G.names[p.t]), Year().line(p), p.id], oa = x => x.p.x.OA, out = {y: now(s)}, y0 = now(s) === START;
  out.mvp = top(a, () => 1, x => x.w)[0]; out.cy = top(a, x => pit(x.p), x => x.w)[0]; out.hit = top(a, x => full(x), x => x.r)[0]; out.glove = top(a, x => !pit(x.p) && x.p.x.PA > 350, oa)[0]; out.roy = top(a, x => y0 && x.p.age <= 23 && !x.p.fx && !x.p.aq || !x.p.fx && !x.p.aq && x.p.age <= 25 && (x.p.tot ? (x.p.tot.PA || 0) + (x.p.tot.O || 0) : 999) < 90 || x.p.dy !== undefined && !x.p.ry && (x.p.tot ? (x.p.tot.PA || 0) + (x.p.tot.O || 0) : 0) < 150 && (x.p.x.PA > 150 || x.p.x.O > 120), x => x.w)[0];
  for (const k of ['mvp', 'cy', 'hit', 'glove', 'roy']) { const p = out[k]; give(p, k); if (k === 'roy' && p) p.ry = 1; out[k] = me(p); if (k === 'glove' && p) out[k][2] = `OAA +${Math.round(p.x.OA)}`; }
  out.gg = FPOS.map(q => { const p = top(a, x => x.p.pos === q && x.p.x.PA > 280, oa)[0]; give(p, 'gg'); return p && [q, p.n, clean(s.G.names[p.t]), `OAA ${p.x.OA > 0 ? '+' : ''}${Math.round(p.x.OA)}`]; }).filter(Boolean); out.ss = FPOS.concat('지명타자').map(q => { const p = top(a, x => x.p.pos === q && x.p.x.PA > 280, x => x.r)[0]; give(p, 'ss'); return p && [q, p.n, clean(s.G.names[p.t]), 'OPS ' + Sim.f3(Sim.ops(p.x))]; }).filter(Boolean);
  // 시즌 끝에 2군에 있어도 올해 1군에서 뛴 몫은 남는다. 작년 숫자가 남아 있으면 안 된다
  const L9 = base(s.G); Object.values(s.G.ps).forEach(p => { delete p.wl; }); Object.values(s.G.ps).filter(p => p.t >= 0 && (p.x.PA || p.x.O)).map(p => ({p, w: war(p, L9)})).forEach(({p, w}) => { p.cw = Math.round(((p.cw ?? seed0(p)) + w) * 10) / 10; p.wl = Math.round(w * 10) / 10; }); return out;
}
const seed0 = p => { const l = Sim.lvl(p), y = Math.max(0, p.age - 22); return p.fx || p.aq ? 0 : Math.max(0, y * (.5 + l * 2.1)) * .9; };     // 게임이 시작되기 전에 쌓은 몫
// ── 기록 ──
function feats(s) { const G = s.G, h = his(s), y = now(s), out = [], first = y === START, add = (p, x) => out.push({y, n: p.n, t: clean(G.names[p.t]), x}), q = Object.values(G.ps).filter(p => p.t >= 0), T1 = {}, g = (k, p, v, low) => { const o = T1[k]; if (!o || (low ? v < o[1] : v > o[1])) T1[k] = [p, v, low]; return 0; };
  for (const p of q) { const x = p.x; if (pit(p)) { if (x.O >= 432) { const e = Sim.era(x); g('평균자책', p, e, 1) || e < 1.9 && add(p, `평균자책 ${e.toFixed(2)}`); } g('다승', p, x.W) || x.W >= 20 && add(p, `${x.W}승`); g('탈삼진', p, x.K) || x.K >= 238 && add(p, `탈삼진 ${x.K}개`); g('세이브', p, x.SV) || x.SV >= 42 && add(p, `${x.SV}세이브`); } else { if (x.PA >= 446) { const v = Sim.avg(x); g('타율', p, v) || v >= .375 && add(p, `타율 ${Sim.f3(v)}`); } g('홈런', p, x.HR) || x.HR >= 45 && add(p, `${x.HR}홈런`); g('타점', p, x.RBI); g('안타', p, x.H) || x.H >= 198 && add(p, `${x.H}안타`); g('도루', p, x.SB) || x.SB >= 64 && add(p, `${x.SB}도루`); x.HR >= 30 && x.SB >= 30 && add(p, `30홈런 30도루`); }
    const T = p.tot; if (T) for (const [k, a, n] of pit(p) ? [['W', [100, 150], '승'], ['SV', [150, 200], '세이브'], ['K', [1000, 1500], '탈삼진']] : [['H', [1000, 1500, 2000], '안타'], ['HR', [200, 300], '홈런'], ['SB', [200, 300], '도루']]) for (const v of a) if (T[k] < v && T[k] + x[k] >= v) add(p, `통산 ${v.toLocaleString()}${n}`); }
  // 리그 신기록은 그해 제일 잘한 한 사람만
  for (const k in T1) { const [p, v, low] = T1[k], o = h.sb[k]; if (o && !(low ? v < o[0] : v > o[0])) continue; h.sb[k] = [v, p.n, y, clean(G.names[p.t])]; if (!first) { const x = `${k} 리그 신기록, ${k === '타율' ? Sim.f3(v) : k === '평균자책' ? v.toFixed(2) : v}`, i = out.findIndex(z => z.n === p.n && !/신기록|30도루/.test(z.x)); i < 0 ? add(p, x) : out[i].x = x; } }
  for (const [day, t, id, op] of G.nh || []) { const p = G.ps[id]; if (p) out.push({y, n: p.n, t: clean(G.names[t]), x: `노히트 노런, ${clean(G.names[op])} 상대`}); } G.nh = []; return out;
}
// 시즌이 끝나면 한 해를 적는다
function close(s) {
  const h = his(s), G = s.G, c = s.ps.champ, T = G.teams[c], y = now(s), id2 = [...Object.values(T.bat), ...T.bench, ...T.sp, ...T.rp], ps = [...new Set(id2)].map(i => G.ps[i]).filter(Boolean), A = awards(s); h.aw.push(A); h.re.push(...feats(s)); ps.forEach(p => p.rg = (p.rg || 0) + 1);
  const org = c ? Club().rival(s, c) : Object.fromEntries(Object.entries(s.org || {}).map(([k, o]) => [k, o && Club().who(s, o.id)])), st = Object.entries(org).filter(x => x[1]); s.sr = s.sr || {}; st.forEach(([, p]) => { const k = p.id + '/' + p.b; s.sr[k] = (s.sr[k] || 0) + 1; }); const {L} = rate(s), best = ps.map(p => [p, war(p, L)]).sort((a, b) => b[1] - a[1])[0][0];
  h.ch.push({y, t: clean(G.names[c]), me: c === 0 ? 1 : 0, mgr: org.mgr ? org.mgr.n : '대행', co: st.filter(x => x[0] !== 'mgr').map(([k, p]) => [Club().ROLE[k][0], p.n]), ps: ps.map(p => [p.n, p.pos]), best: [best.n, Year().line(best)], w: T.w, l: T.l}); h.yr.push([y, s.ps.t.map(t => D.CLUBS.indexOf(G.names[t]))]); s.ord = s.ps.t.map(t => G.names[t]); G.ord = s.ord; return A;
}
// ── 명예의 전당 ── 은퇴한 날 통산 성적과 상, 반지를 더해 정한다
const score = p => (p.cw ?? seed0(p)) + Object.entries(p.aw || {}).reduce((a, [k, n]) => a + n * ({mvp: 5, cy: 4, hit: 3, glove: 2, gg: 1.2, ss: 1.2, as: .6, roy: 1}[k]), 0) + (p.rg || 0) * .8;
function retire(s, p) { const f = globalThis.__folk.fame(s, p); if (!f.ok) return false; const h = his(s); h.hof.push({n: p.n, y: now(s), pos: p.pos, t: clean(s.G.names[p.t] || p.home || ''), id: p.id, l: p.tot && Year().line(p, p.tot) !== '기록 없음' ? `${Y0}년부터 ` + Year().line(p, p.tot) : '', m: f.m, sv: f.sv, no: p.no, cw: Math.round(p.cw ?? seed0(p)), aw: p.aw || {}, rg: p.rg || 0}); return true; }
const medal = (aw, rg) => [rg && `우승 반지 ${rg}개`, ...Object.keys(AW).filter(k => aw && aw[k]).map(k => `${AW[k]}${aw[k] > 1 ? ` ${aw[k]}번` : ''}`)].filter(Boolean), rings = (s, p) => (s.sr || {})[p.id + '/' + p.b] || 0;
function titles(s, name) { const n = clean(name), h = his(s); return h.ch.filter(c => c.t === n).map(c => c.y); }
return {AW, his, START, war, rate, stars, close, retire, medal, rings, titles, score, seed0, clean};
})(...(typeof module !== 'undefined' ? [{...require('./rules.js')}, require('./sim.js'), require('./world.js'), () => require('./club.js'), () => require('./style.js'), () => require('./season.js')] : [{rng, remember, D}, Sim, World, () => globalThis.__club, () => globalThis.__style, () => Year]));
globalThis.__hist = Hist;
if (typeof module !== 'undefined') module.exports = Hist;
