// 구단: 사람을 뽑고, 팀을 꾸리고, 시설에 투자하고, 캠프지를 정한다. 보고는 모두 5배수로 올라온다(docs/CLUB.md)
// 인력풀 3,200명은 씨앗으로 언제든 다시 만들어진다. 세이브에는 우리 조직과 은퇴 선수만 남는다
const Club = (({rng, remember, D}, Sim, World, C, Career, Year) => {
if (typeof module !== 'undefined') require('./resume.js');
const CLUBS = D.CLUBS, CITY = CLUBS.map(c => c.split(' ')[0]), H = World.H, g = Sim.gauss, pick = (r, a) => a[r() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (s, k) => rng(H(s.seed, s.y, k, 4242)), pit = p => 'st' in p.r, now = s => Y0 + s.y, HK = ['k', 'b', 'p', 'h'];
const ST = () => typeof module !== 'undefined' ? require('./style.js') : globalThis.__style;
const AB = {op: '경기 운영', disc: '기강', pit: '투수 코칭', bat: '타자 코칭', def: '수비 코칭', cat: '배터리 코칭', run: '주루 코칭', tac: '작전 코칭', phy: '체력과 재활', dev: '육성', eye: '선수 보는 눈', net: '해외 인맥', num: '데이터 분석', sci: '스포츠과학', nego: '섭외', pr: '홍보', adm: '살림'};
// 자리: [이름, 제일 중요한 능력, 그다음, 어디 소속, 누가 보고하나]
const ROLE = {
  mgr: ['감독', 'op', 'disc', 'field', 'ops'], head: ['수석코치', 'disc', 'op', 'field', 'ops'], pit: ['투수코치', 'pit', 'cat', 'field', 'ops'], bat: ['타격코치', 'bat', 'tac', 'field', 'ops'], def: ['수비코치', 'def', 'disc', 'field', 'ops'], cat: ['배터리코치', 'cat', 'def', 'field', 'ops'], run: ['주루코치', 'run', 'tac', 'field', 'ops'], tac: ['작전코치', 'tac', 'run', 'field', 'ops'], trn: ['트레이닝코치', 'phy', 'disc', 'field', 'dev'],
  fmgr: ['2군 감독', 'dev', 'disc', 'farm', 'dev'], fco: ['2군 코치', 'dev', 'pit', 'farm', 'dev'],
  ops: ['운영팀장', 'nego', 'adm', 'front', 'adm'], sct: ['스카우트팀장', 'eye', 'net', 'front', 'ops'], dev: ['육성팀장', 'dev', 'sci', 'front', 'ops'], ana: ['전력분석팀장', 'num', 'sci', 'front', 'ops'], pr: ['홍보팀장', 'pr', 'nego', 'front', 'adm'], adm: ['경영지원팀장', 'adm', 'nego', 'front', 'ops']
};
const FIELD = ['op', 'disc', 'pit', 'bat', 'def', 'cat', 'run', 'tac', 'phy', 'dev'], FRONT = ['dev', 'eye', 'net', 'num', 'sci', 'nego', 'pr', 'adm'], LEADS = ['ops', 'sct', 'dev', 'ana', 'pr', 'adm'], N = 3200;
const grade = v => Math.round(clamp(v, 20, 80) / 5) * 5;
// ── 사람 ──
const APT = {투수: ['pit', 'cat'], 포수: ['cat', 'op'], 내야수: ['def', 'tac'], 외야수: ['bat', 'run']};
function talent(r, field, ex) { const ab = {}; for (const k of field ? FIELD : FRONT) ab[k] = 45 + g(r) * 9; if (field) { const a = APT[ex] || ['bat', 'tac']; ab[a[0]] += 6 + r() * 12; ab[a[1]] += r() * 9; if (ex !== '투수') ab.pit -= 9; else { ab.bat -= 9; ab.def -= 4; } if (r() < .2) ab.phy += 14; if (r() < .22) { ab.op += 9; ab.disc += 7; } } else { const m = pick(r, ['dev', 'eye', 'num', 'nego', 'pr', 'adm']); ab[m] += 9 + r() * 10; ab[{dev: 'sci', eye: 'net', num: 'sci', nego: 'adm', pr: 'nego', adm: 'nego'}[m]] += r() * 10; if (ex) { ab.eye += 5; ab.dev += 4; ab.num -= 5; ab.adm -= 3; } } return ab; }
const wl = (n, w) => { const d = n * (2 + w[0] * 10), p = .36 + w[1] * .22; return `${Math.round(d * p)}승 ${Math.round(d * (1 - p))}패`; };
function human(seed, i, y) {
  const r0 = rng(H(seed, 31, i)); let b = Y0 - 70 + (r0() * 34 | 0), gen = 0; while (y - b >= 70) { b += 31 + (r0() * 5 | 0); gen++; }
  const r = rng(H(seed, 32, i, gen)), field = r() < .55, ex = r() < (field ? .95 : .3) ? pick(r, ['투수', '투수', '포수', '내야수', '내야수', '외야수', '외야수']) : null, age = y - b, yrs = ex ? 2 + (r() * 15 | 0) : 0, fem = !ex && !field && r() < .42, n0 = Sim.kname(r, b), n = fem ? n0.slice(0, -2) + pick(r, b < 1970 ? C.fem[0] : b < 1983 ? C.fem[1] : C.fem[2]) : n0, lab = field ? 'field' : 'front';
  // 난수를 쓰는 차례와 횟수를 지킨다. 바뀌면 능력치가 달라진다
  const w = [ex === '투수' ? r() : 0, r()], hs = !!ex && r() < .45, m0 = hs ? '' : pick(r, ex ? C.majorEx : C.major), V = globalThis.__resume, q = ex ? V.playing(b, hs, yrs, gen > 0 || b > 1962) : null; for (let k = 0; k < 6; k++) r();
  const ab = talent(r, field, ex), tr = r() * C.trait.length | 0, r2 = rng(H(seed, 38, i, gen)), uni = ex ? hs ? (q.from < V.PRO ? '고졸 실업팀 입단' : '고졸 프로 입단') : m0 : field ? pick(r2, ['체육교육과', '체육학과', '물리치료학과']) : V.major(r2, ab, b);
  const exl = !ex ? '' : !q.pro ? `실업야구 ${q.n}시즌` : ex === '투수' ? `프로 ${q.pro}시즌 ${wl(q.pro, w)}` : `프로 ${q.pro}시즌 통산 타율 .${228 + (w[1] * 72 | 0)}`; let hist;
  return {id: 'h' + i, n, b, age, fem, ex, exl, uni, field, ab, tr, get hist() { return hist || (hist = [...(q ? V.player(q) : []), ...(field ? ex ? V.field(r2, ex, q.pro, b, q.end, y, FIELD.every(k => k === 'phy' || ab[k] <= ab.phy)) : V.trainer(r2, b, y) : V.office(r2, ab, b, fem, y, q && q.end, uni))]); }};
}
function who(s, id) {
  if (!id) return null; let p; if (id[0] === 'r') { const q = (s.rt || []).find(q => q.id === id); if (!q) return null; const r = rng(H(s.seed, 33, +id.slice(1))); p = {...q, age: now(s) - q.b, ex: q.ex, field: r() < 2, uni: q.sch || '고졸 프로 입단', hist: [[q.y, `${q.team}에서 은퇴`], ...globalThis.__resume.field(rng(H(s.seed, 39, +id.slice(1))), q.ex, 9, q.b, q.y, now(s))], ab: {...talent(r, true, q.ex), ...talent(r, false, q.ex)}, tr: r() * C.trait.length | 0}; } else p = human(s.seed, +id.slice(1), now(s));
  const u = s.up && s.up[id]; if (u) { p.ab = {...p.ab}; for (const k in u) p.ab[k] = (p.ab[k] || 45) + u[k]; } return p;
}
// 은퇴한 선수도 지도자나 프런트가 될 수 있다
function retire(s, p) { s.rt = s.rt || []; const ex = pit(p) ? '투수' : p.pos === '포수' ? '포수' : /루수|유격|내야/.test(p.pos) ? '내야수' : '외야수', id = 'r' + (s.rn = (s.rn || 0) + 1); s.rt.push({id, n: p.n, b: now(s) - p.age, ex, exl: p.tot && Year().line(p, p.tot) !== '기록 없음' ? Year().line(p, p.tot) : '', y: now(s), team: s.G.names[p.t] ? s.G.names[p.t].split(' ')[0] : 'KBO', pid: p.id, own: p.t === 0 ? 1 : 0, sch: p.sch && p.sch + ' 졸업'}); if (s.rt.length > 40) { const keep = new Set(Object.values(s.org || {}).map(o => o && o.id)); s.rt = s.rt.filter((q, i) => keep.has(q.id) || q.own && now(s) - q.y < 9 || i > s.rt.length - 22).slice(-60); } return id; }
// 그 자리를 맡을 만한 사람인가: 나이와 선수 때 자리
const NEED = {pit: p => p.ex === '투수', cat: p => p.ex === '포수', bat: p => p.ex && p.ex !== '투수', def: p => p.ex && p.ex !== '투수', run: p => p.ex && p.ex !== '투수', tac: p => p.ex && p.ex !== '투수', trn: () => true, mgr: p => p.ex && p.age > 41, head: p => p.ex && p.age > 39, fmgr: p => p.ex && p.age > 39, fco: p => !!p.ex}, suits = (k, p) => NEED[k] ? !!NEED[k](p) : p.age > 36;
// 자리의 높이. 지금 있는 자리보다 높은 곳으로 부를 때만 온다
const HIGH = {mgr: 5, head: 4, fmgr: 4, fco: 2}, high = k => HIGH[k] || 3, rank = n => n === '감독' || n === '단장' ? 5 : n === '수석코치' || n === '2군 감독' ? 4 : /^2군|재활|^스카우트$|분석원/.test(n) ? 2 : 3;
const job = (s, id) => s.G && globalThis.__folk ? globalThis.__folk.where(s, id) : null, comes = (s, k, p) => { const j = job(s, p.id); return !j || rank(j.n) < high(k); };
// 구단마다 살펴보는 사람이 달라서(번호를 구단 수로 나눈 나머지) 한 사람이 두 팀에 있을 수 없다
const mineOf = (r, ct) => 'h' + ((r() * (N / CLUBS.length) | 0) * CLUBS.length + ct);
// 다른 팀의 조직. 세 해마다 조금씩 바뀐다
const memo = new Map();
// 열다섯 팀의 감독부터 정하고 나머지를 채운다. 그래야 감독이 다른 팀 코치로 또 나오지 않는다
const rival = (s, t) => { if (s.G && globalThis.__folk) for (let i = 1; i < NT; i++) globalThis.__folk.mgr(s, i); const o = rival0(s, t); return s.G && globalThis.__folk ? {...o, mgr: globalThis.__folk.mgr(s, t)} : o; };
function rival0(s, t) {
  const ct = CLUBS.indexOf(s.G ? s.G.names[t] : CLUBS[t]), y = now(s), out = new Set([...Object.values(s.org || {}), ...Object.values(s.bm || {})].map(o => o && o.id)), key = [s.seed, y, ct, [...out].join()].join(); if (memo.has(key)) return memo.get(key); const o = {};
  Object.keys(ROLE).forEach((k, j) => { const r = rng(H(s.seed, 35, ct, j, (y + j + ct) / 3 | 0)), [, a, b2, lab] = ROLE[k], max = k === 'pit' || k === 'cat' ? 2 : 4; let best = null; for (let i = 0, n = 0; i < 150 && n < max; i++) { const p = human(s.seed, +mineOf(r, ct).slice(1), y); if (p.field !== (lab !== 'front') || out.has(p.id) || !suits(k, p) || p.age > 65) continue; n++; const v = p.ab[a] + (p.ab[b2] || 40) * .4; if (!best || v > best.v) best = {v, p}; } o[k] = best ? best.p : null; if (best) out.add(best.p.id); });
  if (memo.size > 60) memo.clear(); memo.set(key, o); return o;
}
function jobOf(s, p) { const j = job(s, p.id); if (j) return `지금 ${s.G.names[j.t].split(' ')[0]} ${j.n}`; const h = p.hist.at(-1); if (!h || h[1] === '선수 은퇴' || /은퇴$/.test(h[1])) return h ? `${h[0]}년 은퇴` : '쉬는 중'; return (/^프로/.test(h[1]) ? '전 ' : '지금 ') + h[1]; }
// ── 능력이 실제로 하는 일 ── 50이 보통. z는 보통에서 얼마나 떨어졌는지
const main = (p, k) => p ? (p.ab[ROLE[k][1]] ?? 42) * .72 + (p.ab[ROLE[k][2]] || 42) * .28 : 36;
function str(s, k) { const o = s.org && s.org[k], p = o && who(s, o.id), m = main(p, k), t = s.tm && s.tm[k]; return t ? m * .64 + t.q * .36 + (t.n - 5) * 1.5 : m; }
const z = (s, k) => s.org ? clamp((str(s, k) - 52) / 10, -2.2, 2.6) : 0, fac = (s, k) => s.fac && s.fac[k] || 0;
const soft = o => { for (const k in o) o[k] *= .72; return o; };
function crew(s, t) { // 경기에 들어가는 몫
  if (!s.org) return null; if (t) { const o = rival(s, t), v = k => clamp((main(o[k], k) - 52) / 10, -2, 2.2); const up = Math.min(s.y, 8) * .0085 + .02; return soft({bat: v('bat') * .035 + v('mgr') * .02 + up, pit: v('pit') * .035 + v('cat') * .018 + v('mgr') * .02 + up, def: v('def') * .1 + (up - .02) * 1.6, run: v('run') * .02, tac: v('tac') * .025}); }
  const c = s.cmp && s.cmp.y === s.y ? s.cmp.v : 0, W = ST().weigh(s.G.names[0]), a = z(s, 'ana') * .012 * W.ana + (z(s, 'mgr') * .02 + z(s, 'head') * .008) * W.mgr + c * .02;
  return soft({bat: z(s, 'bat') * .035 * W.coach + a + fac(s, 'pm') * .008 + fac(s, 'cage') * .006, pit: z(s, 'pit') * .035 * W.coach + z(s, 'cat') * .018 + a + fac(s, 'bio') * .009 + fac(s, 'cage') * .004, def: z(s, 'def') * .1 + fac(s, 'turf') * .02, run: z(s, 'run') * .02, tac: z(s, 'tac') * .025});
}
const apply = s => s.org && s.G.teams.forEach((T, t) => T.co = ST().play(s, t, {...crew(s, t)}));
// 2군에서 크는 속도
const growth = (s, P) => s.org ? clamp(1 + z(s, 'dev') * .1 + z(s, 'fmgr') * .08 + z(s, 'fco') * .05 + z(s, P ? 'pit' : 'bat') * .03 + fac(s, 'farm') * .04 + (s.G && s.G.teams[0].mood || 0) * 1.2 + fac(s, 'gym') * .025 + (P ? fac(s, 'bio') * .035 : fac(s, 'pm') * .02), .6, 1.7) * ST().weigh(s.G.names[0]).grow : 1;
const slow = s => s.org ? clamp(1 - fac(s, 'med') * .05 - z(s, 'dev') * .03 - z(s, 'trn') * .04, .6, 1.12) * ST().weigh(s.G.names[0]).old : 1;   // 나이 든 선수가 나빠지는 속도
// ── 돈 ── 선수 연봉과 따로 쓰는 한 해 운영비(억)
const pay = (s, p, k) => { const m = main(p, k), d = 1 - clamp(z(s, 'adm'), -1.5, 2) * .03, v = k === 'mgr' ? 3 + Math.max(0, m - 42) * .11 : 1 + Math.max(0, m - 42) * .03; return Math.round(v * d * 10) / 10; };
const won = v => { const n = Math.round(v * 10), a = n / 10 | 0, b = n % 10; return (a ? a + '억' : '') + (b ? (a ? ' ' : '') + b + '천만' : '') + ' 원'.replace(' 원', '') || '0원'; };
const MEM = .5, fixed = s => Object.values(s.org).reduce((a, o) => a + (o ? o.a : 0), 0) + LEADS.reduce((a, k) => a + s.tm[k].n * MEM, 0), left = s => Math.round((s.ob - fixed(s) - (s.sp || 0)) * 10) / 10;
// ── 시작 ── 처음 맡은 팀에는 이미 사람들이 있다. 몇 자리는 계약이 끝나 있다
function init(s, t0 = 0) {
  const r = R(s, 1), y = now(s), org = s.org = {}; s.tm = {}; s.fac = {}; s.up = s.up || {}; s.rt = s.rt || [];
  Object.keys(ROLE).forEach(k => { let b = null; for (let i = 0, n = 0; i < 300 && n < 3; i++) { const p = human(s.seed, r() * N | 0, y); if (p.field !== (ROLE[k][3] !== 'front') || !suits(k, p) || p.age > 64 || Object.values(org).some(o => o && o.id === p.id)) continue; n++; if (!b || main(p, k) > main(b, k)) b = p; } if (k === 'mgr' && s.bm && s.bm[s.G.names[0].split(' ')[0]]) b = who(s, s.bm[s.G.names[0].split(' ')[0]].id); if (b) org[k] = {id: b.id, b: b.b, y: 1 + (r() * 3 | 0), a: 0, in: y - 1 - (r() * 3 | 0)}; else org[k] = null; });
  LEADS.forEach(k => s.tm[k] = {n: 4 + (r() * 3 | 0), q: 44 + r() * 10 | 0}); for (const k in org) if (org[k]) { org[k].b = who(s, org[k].id).b; org[k].a = pay(s, who(s, org[k].id), k); }
  const ks = Object.keys(ROLE).filter(k => k !== 'mgr').sort(() => r() - .5); org[ks[0]] = null; org[ks[1]] = null; if (r() < .5 && !(s.bm && s.bm[s.G.names[0].split(' ')[0]])) org.mgr = null; for (const k of ['pm', 'cage', 'bio', 'gym', 'med', 'farm', 'vid', 'turf', 'club']) s.fac[k] = Math.round(({low: .6, mid: 1.2, top: 2}[s.tier || 'low'] + g(r) * .5) * 10) / 10; for (const k in s.fac) s.fac[k] = clamp(s.fac[k], 0, 5);
  s.ob = Math.round(fixed(s) + {low: 13, mid: 18, top: 27}[s.tier || 'low'] + (s.ag ? s.ag.ob0 : ST().MARKET[ST().of(s.G.names[0]).market][2])); s.ob0 = s.ob; s.sp = 0; winter(s);
}
// ── 5배수 보고 ── 보고하는 팀장의 눈이 좋을수록 좋은 사람이 올라오고 적힌 숫자가 정확하다
const clear = (s, k) => clamp(9 - z(s, ROLE[k][4]) * 2.6, 2.5, 15);
function seen(s, p, k, e) { const o = s.org[k], r = rng(H(s.seed, 41, p.b, p.n.charCodeAt(1), p.n.charCodeAt(2), k.length * 7 + k.charCodeAt(0))), known = o && o.id === p.id && o.in < now(s); return a => grade((p.ab[a] ?? 42) + (known ? 0 : g(r) * (e ?? 8))); }
function report(s, k) {
  const c = (s.rp = s.rp || {})[k]; if (c) return c; const r = R(s, 100 + Object.keys(ROLE).indexOf(k) + (s.rx || 0) * 20), [, a, b2, lab, by] = ROLE[k], mine = new Set(Object.values(s.org).map(o => o && o.id)), pool = [], err = clear(s, k), reach = Math.max(7, (34 + clamp(z(s, by), -2, 2.5) * 10) * (k === 'cat' ? .24 : k === 'pit' ? .36 : .8) | 0);
  while (pool.length < reach) { const p = human(s.seed, r() * N | 0, now(s)); if (p.field === (lab !== 'front') && !(s.fr && now(s) - s.fr[p.id] > 3) && !mine.has(p.id) && !pool.some(q => q.id === p.id) && p.age < (k === 'mgr' ? 64 : 60) && suits(k, p) && comes(s, k, p)) pool.push(p); }
  for (const q of (s.rt || []).filter(q => now(s) - q.y < (k === 'mgr' ? 99 : 8) && (k !== 'mgr' || now(s) - q.y > 5)).slice(-14)) if (!mine.has(q.id)) { const p = who(s, q.id); if (lab === 'front' || suits(k, p)) pool.push(p); } if (k === 'mgr' || k === 'head') for (let t = 1; t < NT; t++) for (const j of ['head', 'pit', 'bat', 'fmgr']) { const p = rival(s, t)[j]; if (p && r() < .35 && suits(k, p) && comes(s, k, p) && !pool.some(q => q.id === p.id)) pool.push(p); }
  const v = pool.map(p => ({p, v: main(p, k) + g(r) * err * 1.3 + (p.own ? 3 : 0)})).sort((a, b) => b.v - a.v), five = v.slice(0, 5).map(x => x.p), old = v.find(x => x.p.id[0] === 'r' && !five.includes(x.p)); if (old && !five.some(p => p.id[0] === 'r') && r() < .7) five[4] = old.p; (s.seenP = s.seenP || {}); return s.rp[k] = five.map(p => [p.id, err]);
}
const cost = (s, id, k) => pay(s, who(s, id), k);
function hire(s, k, id, y = 2) { const p = who(s, id), a = pay(s, p, k); if (!p || a > left(s) + 1e-9 || Object.entries(s.org).some(([q, o]) => q !== k && o && o.id === id)) return false; for (const q in s.rp || {}) if (q !== k && s.rp[q].some(x => x[0] === id)) delete s.rp[q]; if (k === 'mgr' && s.G && globalThis.__media) globalThis.__media.mgr(s, p); s.org[k] = {id, b: p.b, y: k === 'mgr' ? 3 : y, a, in: now(s)}; if (s.rp) delete s.rp[k]; if (p.pid) { remember(s, p.pid, 'staff', `우리 팀 ${ROLE[k][0]}가 됨`.replace('감독가', '감독이').replace('팀장가', '팀장이'), 2); if (s.G && s.G.ps[p.pid]) s.G.ps[p.pid].job = `우리 팀 ${ROLE[k][0]}`; } return true; }
function fire(s, k) { const o = s.org[k]; if (!o) return; (s.fr = s.fr || {})[o.id] = now(s); if (o.y > 1) s.sp = Math.round(((s.sp || 0) + Math.max(0, Math.min(o.a / 2, left(s) + o.a))) * 10) / 10; s.org[k] = null; if (s.rp) delete s.rp[k]; }
const again = (s, k) => Math.round(pay(s, who(s, s.org[k].id), k) * 10.5) / 10;
function renew(s, k) { const o = s.org[k], a = again(s, k); if (a - o.a > left(s) + 1e-9) return false; o.a = a; o.y = k === 'mgr' ? 3 : 2; return true; }
const due = s => Object.keys(ROLE).filter(k => !s.org[k] || s.org[k].y <= 0);
// 비어 있는 자리는 보고서 첫 줄로 채운다. 돈이 모자라면 제일 싼 사람
function fill(s) { due(s).forEach(k => { const o = s.org[k]; if (o && renew(s, k)) return; if (o) s.org[k] = null; const a = report(s, k).map(x => x[0]); for (const id of [...a, ...[...a].sort((x, y) => cost(s, x, k) - cost(s, y, k))]) if (hire(s, k, id)) return; const r = R(s, 190 + k.length), id = a[0]; s.org[k] = {id, b: who(s, id).b, y: 1, a: .8, in: now(s)}; }); }
// 전체 명단에서 직접 찾기
// by: 능력 이름, cost 연봉 낮은 순, age 어린 순. 없으면 그 자리에 제일 중요한 능력 순
const order = (s, k, by, v) => { const e = clear(s, k), f = by === 'cost' ? p => pay(s, p, k) : by === 'age' ? p => p.age : p => -seen(s, p, k, e)(AB[by] ? by : ROLE[k][1]); return v.map(p => [p, f(p)]).sort((a, b) => a[1] - b[1] || a[0].b - b[0].b).map(x => x[0]); };
function browse(s, k, page = 0, by) { const lab = ROLE[k][3] !== 'front', mine = new Set(Object.values(s.org).map(o => o && o.id)), a = s.rt.filter(q => !mine.has(q.id)).map(q => who(s, q.id)); for (let i = 0; i < N; i++) { const p = human(s.seed, i, now(s)); if (p.field === lab && suits(k, p) && comes(s, k, p) && !mine.has(p.id) && !(s.fr && now(s) - s.fr[p.id] > 3)) a.push(p); } return {n: a.length, a: order(s, k, by, a).slice(page * 15, page * 15 + 15)}; }
// ── 한 줄 평 ── 화면에 보이는 숫자만 보고 쓴다. 가장 중요한 능력은 옆에 숫자로 나오니 그것 말고 잘하는 것 하나, 걱정되는 것 하나
const SAY = {
  op: ['경기 흐름을 빨리 읽어요', '투수 교체가 한 박자 늦어요'], disc: ['선수단 분위기를 잘 잡아요', '선수들이 느슨해질 수 있어요'], pit: ['투수를 키우는 솜씨가 좋아요', '투수 쪽은 잘 몰라요'], bat: ['타자 고치는 솜씨가 좋아요', '타격 쪽은 약해요'], def: ['수비 훈련을 꼼꼼하게 시켜요', '수비에는 관심이 적어요'], cat: ['포수와 투수 호흡을 잘 맞춰요', '볼 배합은 맡기기 어려워요'], run: ['뛰는 야구를 잘 가르쳐요', '주루는 잘 안 챙겨요'], tac: ['작전을 잘 짜요', '작전은 단순해요'], phy: ['선수 몸 관리를 잘해요', '체력 관리는 서툴러요'],
  dev: ['어린 선수를 잘 키워요', '신인에게는 잘 안 맞아요'], eye: ['될성부른 선수를 잘 알아봐요', '선수 보는 눈은 더 봐야 해요'], net: ['해외에 아는 사람이 많아요', '해외 쪽 인맥은 없어요'], num: ['기록 분석이 꼼꼼해요', '숫자에는 약해요'], sci: ['훈련에 과학을 잘 끌어와요', '새 장비는 낯설어해요'], nego: ['협상 자리에서 안 밀려요', '협상에서는 쉽게 져 줘요'], pr: ['팬과 기자를 잘 다뤄요', '말주변은 없어요'], adm: ['돈과 서류를 빈틈없이 챙겨요', '살림은 덜렁거려요']
};
function note(s, p, k) {
  const f = seen(s, p, k, clear(s, k)), [, m, m2, lab] = ROLE[k], L = lab === 'front' ? FRONT : FIELD, own = (APT[p.ex] || [])[0], rest = [...L].filter(a => a !== m).sort((a, b) => f(b) - f(a))[0], top = f(rest) >= 60 || f(rest) >= f(m) ? rest : m, low = [m, m2].filter(a => a !== top && f(a) < 45).sort((a, b) => f(a) - f(b))[0] || [...L].filter(a => a !== top && a !== own && f(a) <= 35).sort((a, b) => f(a) - f(b))[0];
  const good = f(top) >= 55 ? SAY[top][0] : ''; return good && low ? `${good}. ${SAY[low][1]}.` : good ? `${good}. 크게 모자란 데가 없어요.` : low ? `눈에 띄는 장점이 없어요. ${SAY[low][1]}.` : '두루 무난해요. 확 눈에 띄는 것은 없어요.';
}
// ── 팀원 ── 팀장이 뽑아 오고 단장이 결재한다
function paper(s, k) { const c = (s.pp = s.pp || {})[k]; if (c) return c; const o = s.org[k], r = R(s, 200 + LEADS.indexOf(k) * 9 + ((s.pn = s.pn || {})[k] || 0)), L = o ? main(who(s, o.id), k) : 45, v = clamp(47 + (L - 50) * .4 + g(r) * 9, 30, 78), fem = r() < .45; return s.pp[k] = {n: (n => fem ? n.slice(0, -2) + pick(r, C.fem[2]) : n)(Sim.kname(r, now(s) - 30)), ...((a, u, w) => { const age = 24 + (a * 14 | 0) + (fem ? 0 : 2), ok = C.was[k].filter(x => x[1] <= age), x = ok[w * ok.length | 0]; return {age, uni: x[2][u * x[2].length | 0], was: x[0]}; })(r(), r(), r()), v: Math.round(v), t: pick(r, C.why)}; }
function sign(s, k, v) { const c = paper(s, k), t = s.tm[k]; if (v === 'ok') { if (left(s) < MEM || t.n >= 12) return false; t.q = Math.round((t.q * t.n + c.v) / (t.n + 1) * 10) / 10; t.n++; } if (v === 'cut') { if (t.n <= 2) return false; t.n--; return true; } delete s.pp[k]; s.pn = s.pn || {}; s.pn[k] = (s.pn[k] || 0) + 1; return true; }
// ── 시설과 장비, 연수 ── 해마다 다섯 건이 올라온다
const FN = C.fac;
function plans(s) { if (s.pl && s.pl.y === s.y) return s.pl.a; const r = R(s, 300), q = z(s, 'ops'), all = C.plan.map((p, i) => ({...p, i})).filter(p => !(s.pu || []).slice(-10).includes(p.i) && (p.k === 'up' || fac(s, p.k) < 4.6) && (!p.min || fac(s, p.k) >= p.min)).sort(() => r() - .5), a = [], ks = new Set(); for (const p of all) if (a.length < 5 && !ks.has(p.k)) { ks.add(p.k); a.push(p); } for (const p of all) if (a.length < 5 && !a.includes(p)) a.push(p); s.pu = (s.pu || []).concat(a.map(p => p.i)).slice(-15); s.pl = {y: s.y, a: a.map(p => { const u = clamp(1 + q * .1 + g(r) * .22, .5, 1.6); return {i: p.i, c: Math.max(.5, Math.round(p.c * (1 - q * .04 + g(r) * .06) * 10) / 10), g: Math.round(p.g * u * 100) / 100, in: 0}; })}; return s.pl.a; }
function invest(s, j) { const x = plans(s)[j], p = C.plan[x.i]; if (x.in || x.c > left(s) + 1e-9 || p.k === 'up' && !s.org[p.who]) return false; x.in = 1; s.sp = Math.round(((s.sp || 0) + x.c) * 10) / 10; if (p.k === 'up') { const o = s.org[p.who]; if (o) { const u = s.up[o.id] = s.up[o.id] || {}; u[p.ab] = Math.min(18, (u[p.ab] || 0) + x.g); } } else s.fac[p.k] = clamp(fac(s, p.k) + x.g, 0, 5); return true; }
// ── 스프링캠프 ── 운영팀장이 다섯 곳을 들고 온다
function camps(s) { if (s.cm && s.cm.y === s.y) return s.cm.a; const r = R(s, 310), q = z(s, 'ops'), all = C.camp.map((c, i) => [c, i, c.q + g(r) * .9 + q * .55 * (c.q - 2.2)]).sort((a, b) => b[2] - a[2]), a = [all.filter(x => x[0].in === '국내')[r() * 3 | 0]]; for (const x of all) if (a.length < 5 && !a.includes(x) && a.filter(y => y[0].in === x[0].in).length < 2 && r() < .75) a.push(x); for (const x of all) if (a.length < 5 && !a.includes(x)) a.push(x); s.cm = {y: s.y, a: a.map(x => ({i: x[1], c: Math.max(1, Math.round(x[0].c * (1 - q * .05 + g(r) * .05) * 10) / 10), v: x[0].q + g(r) * .7 + q * .15, k: r() * 3 | 0}))}; return s.cm.a; }
function camp(s, j) { const a = camps(s), x = a[j]; if (s.cmp && s.cmp.y === s.y) { s.sp -= s.cmp.c; s.cmp = null; } if (x.c > left(s) + 1e-9) return false; s.sp = Math.round(((s.sp || 0) + x.c) * 10) / 10; s.cmp = {y: s.y, i: x.i, c: x.c, v: clamp(x.v - 2.2, -1.5, 2), j}; return true; }
function settle(s) { fill(s); if (!s.cmp || s.cmp.y !== s.y) { const a = camps(s), o = a.map((x, j) => [x.c, j]).sort((p, q) => p[0] - q[0]); for (const [, j] of o) if (camp(s, j)) break; if (!s.cmp || s.cmp.y !== s.y) s.cmp = {y: s.y, i: a[0].i, c: 0, v: -1, j: 0}; } }
// 겨울이 오면 계약이 한 해 줄고, 장비가 낡고, 새 운영비가 나온다
function winter(s, L) { if (L) { for (const k in s.org) { const o = s.org[k]; if (!o) continue; o.y--; const p = who(s, o.id); if (!p || p.b !== o.b || p.age >= 70) { if (p && p.age >= 70 && globalThis.__media) globalThis.__media.brief(s, `${ROLE[k][0]} ${p.n} 정년퇴임`, '일흔 살. 직원들이 구장 앞에 두 줄로 섰다.'); s.org[k] = null; }; } for (const k in s.fac) s.fac[k] = Math.max(0, Math.round((s.fac[k] - .25) * 100) / 100); s.ob = Math.round(clamp((s.ob0 || s.ob) * 1.012 + (s.ag ? s.ag.ob - (s.ag.obp || 0) : 0) + z(s, 'pr') * 1.2, 36, 150)); s.ob0 = s.ob; s.ob = Math.max(s.ob, Math.ceil(fixed(s) + 4)); s.sp = 0; } s.rp = {}; s.pp = {}; s.pn = {}; s.rx = 0; }
// ── 2군 ── 열여섯 팀이 102경기를 치른다. 봄에 적어 둔 명단으로 한 해를 계산한다
const cidx = (s, t) => CLUBS.indexOf(s.G.names[t]);
function farmList(s) { const r2 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100])); s.f2 = {y: s.y, me: cidx(s, 0), a: Object.values(s.G.ps).filter(p => p.farm && p.t >= 0).map(p => ({id: p.id, n: p.n, pos: p.pos, age: p.age, t: cidx(s, p.t), r: r2(p.r), z: (p.z || [0, 0, .2]).map(v => Math.round(v * 100) / 100)}))}; }
const fkeep = new Map();
function farm(s, day = s.G.day) { const f = s.f2; if (!f) return null; const d = Math.min(102, Math.floor(day * 102 / 144)), key = s.seed + '|' + f.y + '|' + f.me; let G = fkeep.get(key); if (!G || G.day > d) { G = World.build(s.seed, 'FUT', Y0 + f.y, {farm: f.a}); fkeep.clear(); fkeep.set(key, G); } World.play(G, d); return G; }
const fx = (s, id) => { const G = farm(s); return G && G.ps[id]; };
// 우리 2군을 서른 명쯤으로 꾸린다
function stock(s, n = 20) { const r = R(s, 320), M = Career().make, P = ['선발투수', '불펜투수', '선발투수', '포수', '유격수', '외야수', '선발투수', '3루수', '불펜투수', '중견수', '2루수', '선발투수', '1루수', '포수', '외야수', '불펜투수', '선발투수', '유격수', '불펜투수', '우익수']; for (let i = 0; i < n; i++) { const a = 19 + (r() * 6 | 0), p = M(s, r, 0, P[i % 20], a, -1.55 + (a - 19) * .06 + r() * .35, -1.1 + Math.pow(r(), 2.2) * 1.7); p.farm = 1; p.c = 7; } }
function trim(s, n = 30) { const a = Object.values(s.G.ps).filter(p => p.t === 0 && p.farm), v = p => p.pt * .5 + Sim.lvl(p) * .5 - Math.max(0, p.age - 23) * .16 + (p.dy !== undefined && s.y - p.dy < 2 ? 1 : 0); return a.sort((x, y) => v(x) - v(y)).slice(0, Math.max(0, a.length - n)); }
// 1군 스물여덟 자리에 없는 선수는 2군에 있다
function sweep(s) { const T = s.G.teams[0], on = new Set([...Object.values(T.bat), ...T.bench, ...T.sp, ...T.rp]); Object.values(s.G.ps).forEach(p => { if (p.t === 0) p.farm = on.has(p.id) ? 0 : 1; }); }
// ── 뎁스차트 ──
const IN = ['1루수', '2루수', '3루수', '유격수'], OUT = ['좌익수', '중견수', '우익수'], can = (p, pos) => { const at0 = p.pos === '지명타자' ? p.np || p.pos : p.pos; return !pit(p) && (pos === '지명타자' || at0 === pos || p.mp && p.mp[pos] >= .6 || pos !== '포수' && at0 !== '포수' && (IN.includes(pos) ? IN.includes(at0) || at0 === '내야수' : OUT.includes(at0) || at0 === '외야수')); };
function depth(s) { const G = s.G, T = G.teams[0], a = Object.values(G.ps).filter(p => p.t === 0), f = a.filter(p => p.farm), b = T.bench.map(i => G.ps[i]); return {bat: Sim.POS.map(pos => ({pos, a: [G.ps[T.bat[pos]], ...b.filter(p => can(p, pos) && pos !== '지명타자').slice(0, 2)], f: f.filter(p => p.pos === pos || (p.pos === '외야수' && OUT.includes(pos) && pos === '좌익수') || (p.pos === '내야수' && pos === '2루수')).sort((x, y) => x.age - y.age).slice(0, 2)})), sp: T.sp.map(i => G.ps[i]).filter(Boolean), rp: T.rp.map(i => G.ps[i]).filter(Boolean), fp: f.filter(pit)}; }
function slotOf(T, id) { for (const k in T.bat) if (T.bat[k] === id) return ['bat', k]; for (const k of ['bench', 'sp', 'rp']) { const i = T[k].indexOf(id); if (i >= 0) return [k, i]; } return null; }
const at = (T, [k, i], v) => v === undefined ? T[k][i] : (T[k][i] = v);
// 이 자리에 이 선수를 넣는다. 원래 있던 선수는 맞바꾸거나 2군으로 간다
function place(s, slot, id) { const G = s.G, T = G.teams[0], p = G.ps[id], o = G.ps[at(T, slot)], from = slotOf(T, id); if (!p || !o || p === o) return false; at(T, slot, id); if (from) at(T, from, o.id); else { p.farm = 0; if (o.dl) o.farm = 1; else o.farm = 1; remember(s, id, 'callup', '1군에 올림', .5); if (o.age >= 28) s.rel[o.id] = (s.rel[o.id] || 0) - .6; }
  const set = (q, [k, i]) => { if (k === 'bat') q.pos = i; if (k === 'sp') { q.pos = '선발투수'; q.r.st = Math.max(q.r.st, 13); } if (k === 'rp') { q.pos = i ? '불펜투수' : '마무리투수'; q.r.st = Math.min(q.r.st, 3.5); } if (k === 'bench' && IN.includes(q.pos)) q.pos = '내야수'; if (k === 'bench' && OUT.includes(q.pos)) q.pos = '외야수'; }; set(p, slot); if (from) set(o, from); return true; }
function options(s, slot) { const G = s.G, T = G.teams[0], cur = at(T, slot), P = slot[0] === 'sp' || slot[0] === 'rp'; return Object.values(G.ps).filter(p => p.t === 0 && p.id !== cur && !p.dl && !(p.dev && s.se && s.se.m < 1) && pit(p) === P && (P || slot[0] === 'bench' || can(p, slot[1]) && (Sim.hands(p)[0] === 'R' || !/포수|2루|3루|유격/.test(slot[1]))) && (slot[0] !== 'bench' || !slot[1] === (p.pos === '포수')) && !(slotOf(T, p.id) || [0])[0].toString().startsWith('bat' === slot[0] ? 'x' : 'bat')).filter(p => { const f = slotOf(T, p.id); return !f || P || (f[0] === 'bench' && can(G.ps[cur], p.pos === '내야수' ? '2루수' : p.pos === '외야수' ? '좌익수' : p.pos)) || (f[0] === 'bat' && can(G.ps[cur], f[1])); }); }
const nm = (s, k) => { const o = s.org && s.org[k], p = o && who(s, o.id); return p ? p.n : C.acting; };
return {order, note, suits, comes, rank, mineOf, again, AB, ROLE, LEADS, FIELD, FRONT, N, FN, who, retire, rival, jobOf, main, str, z, fac, crew, apply, growth, slow, pay, won, MEM, fixed, left, init, report, seen, clear, cost, hire, fire, renew, due, fill, browse, paper, sign, plans, invest, camps, camp, settle, winter, farmList, farm, fx, stock, trim, sweep, depth, place, options, slotOf, nm, grade};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, remember, D}, typeof module !== 'undefined' ? require('./sim.js') : Sim, typeof module !== 'undefined' ? require('./world.js') : World, typeof module !== 'undefined' ? require('./club_data.js') : CLUBDATA, () => typeof module !== 'undefined' ? require('./career.js') : Career, () => typeof module !== 'undefined' ? require('./season.js') : Year);
globalThis.__club = Club;
if (typeof module !== 'undefined') module.exports = Club;
