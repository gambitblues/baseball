// 한 해의 흐름: 겨울에 정한 선수단을 시즌 엔진에 넣고, 달마다 경기를 치르고, 단장이 정할 일을 내놓는다. 화면과 상관없다.
const Year = (({rng, D, person, ours, remember, opening}, Sim) => {
const {PEOPLE} = D;
const ENDS = [28, 54, 78, 97, 122, 144], MONTH = ['4월', '5월', '6월', '7월', '8월', '9월'];
const R0 = (k, b, p, h, s, d, more) => ({k, b, p, h, s, d, ...more}), P0 = (k, b, p, h, st) => ({k, b, p, h, st});
// 진짜 모습마다의 실력. L은 그 선수의 원래 자리, M은 다른 자리
const STAR = {
  dg: {L: [R0(.1, .1, -.35, .05, -1, .7), R0(-1, -.5, -1.9, -1, -1.6, -1.1), R0(-.2, .1, -.6, -.3, -1, -1.4)], M: R0(-.2, .1, -.6, -.3, -1, -1.2)},
  jh: {L: [P0(1, .9, .9, .7, 19.6), P0(-.7, -.7, -1, -.7, 14.5), P0(.1, .3, -.75, .1, 17)], M: P0(.4, .5, -.1, .3, 16.6)},
  dh: {L: [R0(.9, .4, -.4, 1.1, 1.3, 1.4), R0(-.7, -.4, -1.6, -1.1, .2, -.7), R0(.5, .3, -.6, .6, 1.1, -.9, {err: 1.5})], M: R0(.6, .4, -.3, .9, 1.1, 1.4, {err: .5})},
  mg: {L: [P0(1.7, .8, .9, .7, 3), P0(-.5, -1, -1.3, -.6, 3), P0(.6, -.5, -.8, 0, 3)], M: P0(1.2, .5, .6, .4, 3)},
  so: {L: [R0(.3, .6, 1.5, .4, .3, .5), R0(-1.3, -.2, 0, -.8, -.4, -.5), R0(.2, .5, 1.25, .3, -.9, -1.5)], M: R0(.3, .6, 1.4, .4, -.9, 0)},
  mj: {L: [P0(1.1, .2, .4, .3, 3.5), null, P0(.2, -2.3, -.8, -.2, 3)], M: R0(-.4, 0, .45, .05, 0, -.6)}
};
const to = n => { const q = n.split(' ')[0], k = (q.charCodeAt(q.length - 1) - 0xAC00) % 28; return q + (k && k !== 8 ? '으로' : '로'); };
const jo = (n, a, b) => n + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 ? a : b);
const F = {say: [
  ['num', 2, '주자가 나가면 변화구 피안타율이 4할이에요. 주자 없을 땐 2할이 안 되는데.', '구속이랑 회전수는 작년 그대로예요. 기록으로는 이유를 모르겠어요.', '분석팀 문하린', '기록'],
  ['eye', 1, '불펜에서 팔꿈치를 자꾸 주물러요. 물어보면 괜찮다고는 하는데.', '공은 살아 있어요. 몸도 가벼워 보이고요.', '투수코치', '몸 상태'],
  ['say', 0, '공이 손에 감기는 느낌이 다르대요. 요즘 밤마다 공을 쥐고 자요.', '별말 안 해요. 숙소에서 게임만 해요.', '통역 담당', '속사정']],
  truth: ['공인구에 적응하는 중이었어요.', '팔꿈치가 아픈 걸 숨기고 있었어요.', '주자가 있을 때 던지는 습관을 읽히고 있었어요.']};
const give = (G, t, id, n, pos, age, r, pit) => { G.ps[id] = {id, n, pos, age, t, r: {...r}, x: Sim.zero(pit)}; return id; };
// 여섯 사람을 계약한 대로 자리에 넣는다
function start(s) {
  const G = Sim.league(s.seed), US = G.teams[0], f = s.f;
  G.ids = {ga: US.bat.유격수, ian: US.bat.포수, lim: US.bat.중견수, oh: US.sp[3], ha: US.rp[0], fo: US.sp[0]};
  s.mk.forEach(p => {
    const d = s.deal[p.id], w = s.w[p.id], us = ours(d), t = us ? 0 : G.names.indexOf(p.club), T = G.teams[t], M = d === 'M', r = M && w === 2 ? STAR[p.id].M : STAR[p.id].L[w]; if (!r) { if (us) { give(G, 0, 'mj', p.n, M ? '외야수' : '선발투수', p.age, M ? R0(-1.3, -.9, -.6, -1, 0, -.5) : P0(-1.2, -1.2, -1, -.9, 14), M ? 0 : 1); Object.assign(G.ps.mj, {farm: 1, pt: .8}); } return; }
    const pit = 'st' in r, id = give(G, t, p.id, p.n, pit ? p.pos : p.pos, p.age, r, pit);
    if (p.id === 'dg') { if (M) { T.bench[0] = id; if (w === 2) { const q = G.ps[T.bat.포수].r; q.h += .45; q.b += .3; q.d += .7; q.k += .3; } } else { T.bench[0] = T.bat.포수; T.bat.포수 = id; } }
    if (p.id === 'jh') { if (M) { T.sp.splice(3, 0, id); T.sp.pop(); } else { T.sp.unshift(id); T.sp.pop(); } }
    if (p.id === 'dh') { const pos = M ? '2루수' : '유격수'; T.bench[1] = T.bat[pos]; T.bat[pos] = id; G.ps[id].pos = pos; }
    if (p.id === 'mg') { if (M) { T.rp.splice(2, 0, id); G.ps[id].pos = '불펜투수'; } else T.rp.unshift(id); T.rp.pop(); }
    if (p.id === 'so') { const pos = M ? '지명타자' : '중견수'; T.bench[2] = T.bat[pos]; T.bat[pos] = id; G.ps[id].pos = pos; }
    if (p.id === 'mj') { if (pit) { T.rp.splice(3, 0, id); T.rp.pop(); } else { const pos = T.bat.지명타자 === 'so' ? '좌익수' : '지명타자'; T.bench[3] = T.bat[pos]; T.bat[pos] = id; G.ps[id].pos = pos; } }
  });
  // 겨울에 쓴 돈
  if (f.camp === 'care') { US.sp.concat(US.rp).forEach(i => G.ps[i].r.st += .5); Object.values(US.bat).forEach(i => G.ps[i].r.k += .06); }
  if (f.camp === 'farm') ['ga', 'ian', 'lim', 'oh'].forEach(k => { const r = G.ps[G.ids[k]].r; r.h += .18; r.k += .15; });
  if (f.camp === 'fan') Object.values(US.bat).forEach(i => G.ps[i].r.h += .05);
  if (f.broke) { const r = G.ps[G.ids.ga].r; r.h -= .5; r.k -= .4; } else if (f.kid === 'yours') G.ps[G.ids.ga].r.h += .2; else if (f.kid === 'race') G.ps[G.ids.ga].r.k += .15;
  const fo = G.ps[G.ids.fo].r; for (const k of ['k', 'b', 'p', 'h']) fo[k] -= 1.15;
  G.ps.bo = {id: 'bo', n: '봉하준', pos: '선발투수', age: 21, t: 0, farm: 1, pt: .2 + rng(s.seed ^ 0x55)() * 1.3, c: 9, r: P0(-.7, -.9, -.6, -.6, 15), x: Sim.zero(1)};
  G.ps.mu = {id: 'mu', n: '문이건', pos: '외야수', age: 20, t: 0, farm: 1, pt: .2 + rng(s.seed ^ 0x56)() * 1.3, c: 9, r: R0(-.8, -.8, -.5, -.7, .8, .1), x: Sim.zero()};
  s.cast.push({id: 'bo', n: '봉하준'}, {id: 'mu', n: '문이건'}, {id: G.ids.ga, n: '윤가온'}); s.G = G; s.se = newSe(s); if (s.org) { CL().stock(s, 40); require2().init(s); CL().sweep(s); CL().apply(s); CL().farmList(s); }
  PEOPLE.forEach(p => { const d = s.deal[p.id]; if (ours(d)) remember(s, p.id, 'sign', `${d === 'L' ? p.tL : p.tM} 계약`, 1); else if (p.mine) remember(s, p.id, 'left', `계약을 안 해서 ${to(p.club)} 감`, d === 'gone' ? -1 : 0); else if (d === 'no') remember(s, p.id, 'no', `제안을 거절하고 ${to(p.club)} 감`); if (G.ps[p.id]) G.ps[p.id].c = ours(d) ? s.ct[p.id].y : 3; if (G.ps[p.id] && !G.ps[p.id].farm) G.ps[p.id].pt = Math.max(Sim.lvl(G.ps[p.id]), p.id === 'mj' ? .8 : -9); });
  if (f.broke) remember(s, G.ids.ga, 'broke', '“네 자리야”라고 하고 구도현을 데려옴', -2); else if (f.kid === 'yours') remember(s, G.ids.ga, 'talk', '“네 자리야”라고 말함', 1);
}
const newSe = s => ({m: -1, fw: !opening(s) && rng(s.seed + s.y * 77)() < .5 ? -1 : rng(s.seed + s.y * 31 ^ 0x77)() * 3 | 0, dr: [], asked: [], news: [], did: {}, clips: [], ranks: []});
// 선수를 빼고 그 자리를 채운다
function out(G, id) {
  const q = G.ps[id]; if (!q) return; q.dl = 1;                          // 1군에서 빠진 선수는 경기에 나오지 않는다
  const call = (t, pos) => { const n = G.nz = (G.nz || 0) + 1, nm = Sim.kname(rng(G.seed + n * 77), 2002), k = 'z' + n; give(G, t, k, nm, pos, 24, pos === '외야수' ? R0(-.7, -.6, -.6, -.6, .2, 0) : P0(-.5, -.5, -.5, -.4, 3), pos !== '외야수'); G.ps[k].c = 1; G.ps[k].pt = -.3; return k; };
  G.teams.forEach((T, t) => {
    for (const pos of Sim.POS) if (T.bat[pos] === id) { let i = T.bench.findIndex(b => b !== id && !G.ps[b].dl && (pos === '포수' ? G.ps[b].pos === '포수' : G.ps[b].pos !== '포수')); if (i < 0) { T.bench[3] = call(t, '외야수'); i = 3; } T.bat[pos] = T.bench[i]; T.bench[i] = id; }
    const a = T.sp.indexOf(id); if (a >= 0) { T.sp.splice(a, 1); const up = T.rp.pop(); T.sp.push(up); G.ps[up].r.st = 14; G.ps[up].pos = '선발투수'; T.rp.push(call(t, '불펜투수')); }
    const c = T.rp.indexOf(id); if (c >= 0) { T.rp.splice(c, 1); T.rp.push(call(t, '불펜투수')); }
  });
}
// ── 명장면 ──
const CLIP = e => e.t === 'bk' ? 'block-h' : e.t === 'k' || e.t === 'sv' || e.t === 'sp' ? 'k-' + (e.mine ? 'h' : 'a') : e.t === 'hr' ? 'hr-' + (e.mine ? 'a' : 'h') : e.t === 'cs' ? 'steal-' + (e.mine ? 'h' : 'a') : e.t === 'sb' ? 'safe-' + (e.mine ? 'a' : 'h') : e.t === 'e' && e.th && ['유격수', '3루수', '2루수'].includes(e.pos) ? 'err-' + (e.mine ? 'h' : 'a') : e.t === 'dp' && e.pos === '2루수' && e.mine ? 'dp-h' : e.t === 'go' && e.pos === '유격수' ? 'out-' + (e.mine ? 'h' : 'a') : null;
const HITS = n => ['', '솔로', '투런', '쓰리런', '만루'][n] + ' 홈런';
function tell(G, e) {
  const n = i => G.ps[i].n, at = `${G.names[e.op].split(' ')[0]}전 ${e.inn ? e.inn + '회' : ''}`, [a, b] = e.fin, end = `${a}-${b} ${a > b ? '승리' : a < b ? '패배' : '무승부'}.`, o = ['무사', '1사', '2사'][e.out] || '', they = G.names[e.op].split(/\s/)[1] + ' ';
  const T = {
    hr: () => e.mine ? `${at} ${o}, ${n(e.id)}의 ${e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : ''}${HITS(e.n)}! ${end}` : `${at} ${o}, ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 ${e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : ''}${jo(HITS(e.n), '을', '를')} 맞았어요. ${end}`,
    k: () => e.mine ? `${at} 2사 ${e.men === 3 ? '만루' : '주자 ' + e.men + '명'}. ${jo(n(e.id), '이', '가')} ${jo(n(e.v), '을', '를')} 헛스윙 삼진으로 잡았어요. ${end}` : `${at} 2사 ${e.men === 3 ? '만루' : '주자 ' + e.men + '명'}. ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 삼진을 당했어요. ${end}`,
    bk: () => `${at} 2사 만루. 땅에 꽂힌 변화구를 ${jo(n(e.c), '이', '가')} 몸으로 막았어요. 다음 공에 ${jo(n(e.id), '이', '가')} 삼진을 잡았고요. ${end}`,
    sv: () => e.mine ? `${at} ${e.n}점 차. ${jo(n(e.id), '이', '가')} ${e.k ? `삼진 ${e.k}개를 잡고 ` : ''}문을 닫았어요. ${end}` : `${at} ${e.n}점 차. ${they}${n(e.id)}에게 막혔어요. ${end}`,
    sp: () => `${at}${n(e.id)}, ${Sim.ip(e.ip)}이닝 ${e.h}피안타 ${e.k}탈삼진 ${e.r ? e.r + '실점' : '무실점'}${e.cg ? ' 완투' : ''}. ${e.mine ? '' : '꽁꽁 묶였어요. '}${end}`,
    cs: () => e.mine ? `${at} ${jo(n(e.id), '이', '가')} 뛰자 ${jo(n(e.c), '이', '가')} 앉은 채로 던졌어요. 도루 저지!${e.end ? ' 이닝 끝.' : ''} ${end}` : `${at} ${jo(n(e.id), '이', '가')} 2루를 노리다 ${they}${n(e.c)}에게 잡혔어요. ${end}`,
    sb: () => e.mine ? `${at} ${jo(n(e.id), '이', '가')} 2루를 훔쳤어요. 세이프! ${end}` : `${at} ${they}${n(e.id)}에게 도루를 내줬어요. ${jo(n(e.c), '의', '의')} 송구가 조금 늦었어요. ${end}`,
    e: () => e.mine ? `${at} ${e.pos} ${n(e.id)}의 송구가 빠졌어요.${e.off ? ' 끝내기 실책.' : e.n ? ` ${e.n}점을 그냥 줬어요.` : ''} ${end}` : `${at} ${they}${e.pos} ${n(e.id)}의 송구 실책${e.n ? `으로 ${e.n}점을 얻었어요` : '이 나왔어요'}. ${end}`,
    dp: () => `${at} ${e.full ? '1사 만루' : '위기'}에서 ${n(e.id)}, ${n(e.sec)}, 1루까지. 4-6-3 병살타! ${end}`,
    go: () => e.mine ? `${at} 안타가 될 타구를 ${jo(n(e.id), '이', '가')} 몸을 던져 잡았어요. 1루에서 아웃! ${end}` : `${at} 빠질 것 같던 ${n(e.v)}의 타구가 ${they}${n(e.id)}에게 잡혔어요. ${end}`
  }[e.t];
  return T ? T() : '';
}
const known = s => new Set(s.cast.map(p => p.id));
function pickScene(s, ev, n = 1) {
  const G = s.G, se = s.se, WHO = known(s), near = e => [e.id, e.v, e.c, e.sec].some(i => WHO.has(i)) ? WHO.has(e.id) ? 4.5 : 2 : Object.values(G.ids).some(i => [e.id, e.c, e.sec].includes(i)) ? 1.6 : 0;
  return ev.map(e => ({e, c: CLIP(e)})).filter(x => x.c).map(x => ({...x, v: x.e.w + near(x.e) - se.clips.filter(c => c === x.c).length * 3.4 - (se.clips.at(-1) === x.c ? 3 : 0)})).sort((a, b) => b.v - a.v).slice(0, n).map(x => { se.clips.push(x.c); return {clip: x.c, t: tell(G, x.e), d: x.e.d}; });
}
// ── 신문 ── 그달에 실제로 있었던 일만
const snap = s => Object.fromEntries(s.cast.filter(p => s.G.ps[p.id]).map(p => [p.id, {...s.G.ps[p.id].x}]));
const diff = (a, b) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] - (b && b[k] || 0)]));
const line = (o, x = o.x) => 'O' in x ? (x.SV + x.BS + x.HD > x.GS ? [x.SV && `${x.SV}세이브`, x.HD && `${x.HD}홀드`, x.BS && `${x.BS}블론`].filter(Boolean).join(' ') : `${x.W}승 ${x.L}패`) + (x.O ? ` 평균자책 ${Sim.era(x).toFixed(2)}` : '') : x.AB ? `타율 ${Sim.f3(Sim.avg(x))} ${x.HR}홈런 ${x.R + x.RBI ? x.RBI + '타점' : ''}` : '기록 없음';
function lead(G, key, n = 3) {
  const all = Object.values(G.ps), g = G.world ? {HS: 20, NPB: 143, AAA: 150, MLB: 162}[G.lg] : G.day, hit = all.filter(p => 'PA' in p.x), pit = all.filter(p => 'O' in p.x), q = hit.filter(p => p.x.PA >= g * 3.1), qi = pit.filter(p => p.x.O >= g * 3);
  const K = {타율: [q, p => Sim.avg(p.x), v => Sim.f3(v)], 홈런: [hit, p => p.x.HR], 타점: [hit, p => p.x.RBI], OPS: [q, p => Sim.ops(p.x), v => v.toFixed(3).replace(/^0/, '')], 안타: [hit, p => p.x.H], 도루: [hit, p => p.x.SB], 다승: [pit, p => p.x.W], 평균자책: [qi, p => -Sim.era(p.x), v => (-v).toFixed(2)], 탈삼진: [pit, p => p.x.K], 세이브: [pit, p => p.x.SV], 홀드: [pit, p => p.x.HD], WHIP: [qi, p => -Sim.whip(p.x), v => (-v).toFixed(2)]}[key];
  return K[0].map(p => ({p, v: K[1](p)})).sort((a, b) => b.v - a.v).slice(0, n).map(x => ({p: x.p, v: K[2] ? K[2](x.v) : x.v}));
}
const gap = (G, r) => { const t = Sim.table(G), d = (a, b) => ((a.w - b.w + b.l - a.l) / 2), me = t[r - 1], n = v => v === 0 ? '승차 없음' : v + '경기 차'; return r === 1 ? `2위와 ${n(d(me, t[1]))}.` : r <= 5 ? `선두와 ${n(d(t[0], me))}, 6위와 ${n(d(me, t[5]))}.` : `가을야구 막차인 5위와 ${n(d(t[4], me))}.`; };
function paper(s, from) {
  const G = s.G, L = G.teams[0].log.filter(x => x[0] >= from), w = L.filter(x => x[3] > x[4]).length, l = L.filter(x => x[3] < x[4]).length, d = L.length - w - l, r = Sim.rank(G), was = s.se.ranks.at(-1), N = [], se_ = s.se;
  let run = 0, best = 0, worst = 0; L.forEach(x => { const v = Math.sign(x[3] - x[4]); run = v === 0 ? run : Math.sign(run) === v ? run + v : v; best = Math.max(best, run); worst = Math.min(worst, run); });
  const nick = G.names[0].split(/\s/)[1];
  const head0 = best >= 7 && !se_.hot ? `${nick}, ${best}연승` : worst <= -7 && !se_.hot ? `${nick}, ${-worst}연패` : was && r < was ? `${nick}, ${was}위에서 ${r}위로` : was && r > was ? `${nick}, ${r}위로 내려앉아` : `${nick}, ${MONTH[s.se.m]} ${w}승 ${l}패`;
  N.push([head0, `${/승 \d+패$/.test(head0) ? '' : `${MONTH[s.se.m]} 성적은 ${w}승 ${l}패. `}${gap(G, r)}`]);
  se_.hot = /연[승패]$/.test(N[0][0]); const old = s.se.snap || {}, mo = s.cast.filter(p => G.ps[p.id]).map(p => { const o = G.ps[p.id], x = diff(o.x, old[p.id]), pit = 'O' in x, ok = pit ? x.O >= (x.GS ? 54 : 18) : x.PA >= 55; return {p, o, x, ok, v: !ok ? 0 : pit ? (4.5 - Sim.era(x)) * (x.GS ? 1 : .7) : (Sim.ops(x) - .735) * 9}; }).filter(x => x.ok).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).filter(x => !s.se.news.includes(x.p.id + (x.v > 0)));
  if (mo[0] && Math.abs(mo[0].v) > 1) { const m = mo[0], us = m.o.t === 0; s.se.news.push(m.p.id + (m.v > 0)); N.push([`${us ? '' : G.names[m.o.t].split(' ')[0] + ' '}${m.p.n}, ${MONTH[s.se.m]} ${'O' in m.x ? `평균자책 ${Sim.era(m.x).toFixed(2)}` : `타율 ${Sim.f3(Sim.avg(m.x))}`}`, s.se.m ? `한 달 동안 ${line(m.o, m.x)}. 시즌 성적은 ${line(m.o)}.` : `한 달 동안 ${line(m.o, m.x)}.`]); }
  const key = ['홈런', '평균자책', '타율', '세이브', '다승', '타점'][s.se.m], t = lead(G, key, 2); if (t[0]) N.push([`${key} 1위는 ${t[0].p.n}`, `${G.names[t[0].p.t].split(' ')[0]} ${t[0].p.n} ${t[0].v}${key === '홈런' ? '개' : key === '다승' ? '승' : ''}, 2위 ${G.names[t[1].p.t].split(' ')[0]} ${t[1].p.n} ${t[1].v}${key === '홈런' ? '개' : key === '다승' ? '승' : ''}.`]);
  return N;
}
// 한 달을 치른다
function month(s) {
  const se = s.se, G = s.G, from = G.day; se.m++; const ev = []; se.snap0 = snap(s);
  while (G.day < ENDS[se.m]) { if (se.back && G.day === se.back.d) { back(s); } if (opening(s) && G.day === 0) Object.values(G.ps).forEach(p => { if (p.t === 0) p.rs = {...p.r}; }); const g = Sim.day(G); ev.push(...g.ev); }
  se.paper = paper(s, from); se.snap = snap(s); se.ranks.push(Sim.rank(G)); se.scene = pickScene(s, ev)[0]; se.card = card(s) || card(s, 4); if (s.org && se.m === 2) { const b = require2().discharge(s); if (b.length) se.paper.push([`${b.map(p => p.n).slice(0, 3).join(', ')} 전역`, '열여덟 달 만에 유니폼을 다시 입었다. 2군에서 몸을 만든다.']); }
  // 다른 팀에 있는 사람들의 소식
  if (!opening(s)) { Career.midyear(s); return; }
  const gone = (id, m, t) => { if (se.m === m && G.ps[id] && G.ps[id].t !== 0 && s.w[id] === 1) { out(G, id); se.paper.push(t); } };
  gone('dg', 2, ['대구 한도겸, 무릎 수술', '올 시즌은 더 뛰지 못한다.']); gone('jh', 3, ['부산 민재후, 어깨 수술', '내년에도 던지기 어렵다.']); gone('dh', 3, ['광주 구도현, 은퇴', '“야구가 재미없어졌다”고 말했다.']); gone('mg', 2, ['원주 장무결, 2군으로', '팔꿈치가 아프다고 한다.']);
}
function back(s) { const G = s.G, b = s.se.back; s.se.back = null; delete G.ps[b.id].dl; const T = G.teams[0], i = T.bench.indexOf(b.id); if (i >= 0) { T.bench[i] = T.bat[b.pos]; T.bat[b.pos] = b.id; } if (b.r) Object.assign(G.ps[b.id].r, b.r); }
// ── 단장이 정할 일 ── t 상황, q 질문, o 선택지 [열쇠, 말, 덧붙임]
const require2 = () => typeof module !== 'undefined' ? require('./squad.js') : globalThis.__squad;
const CL = () => typeof module !== 'undefined' ? require('./club.js') : globalThis.__club;
const MGR = ['최창도', '문경식', '서동환', '백인호', '나상철', '구본혁'], mgr = s => s.org ? CL().nm(s, 'mgr') : MGR[(s.mg || 0) % MGR.length];
const track = (s, p) => { if (!s.cast.some(c => c.id === p.id)) s.cast.push({id: p.id, n: p.n}); };
const grid = (...a) => a;
const batGrid = o => grid(['타율', Sim.f3(Sim.avg(o.x))], ['홈런', o.x.HR], ['OPS', o.x.AB ? Sim.ops(o.x).toFixed(3).replace(/^0/, '') : '-'], ['타석', o.x.PA], ['삼진', o.x.K], ['인플레이 타율', Sim.f3((o.x.H - o.x.HR) / (o.x.AB - o.x.K - o.x.HR || 1))]);
const pitGrid = o => grid(['승-패', `${o.x.W}-${o.x.L}`], ['평균자책', o.x.O ? Sim.era(o.x).toFixed(2) : '-'], ['이닝', Sim.ip(o.x.O)], ['탈삼진', o.x.K], ['볼넷', o.x.BB], ['WHIP', o.x.O ? Sim.whip(o.x).toFixed(2) : '-']);
const HURT = {
  dg: ['한도겸이 계단을 못 내려가요. 무릎이 겨울부터 아팠대요.', '“단장님, 죄송해요. 말씀드리면 계약 못 할 것 같았어요.”', [['rest', '수술받고 푹 쉬자'], ['play', '주사 맞고 조금만 더 버텨 보자'], ['bench', '더그아웃에서 이안이를 도와줘']]],
  jh: ['민재후가 어깨를 못 들어요. 겨울부터 아팠대요.', '“던질 수 있어요. 한 번만 더 나가게 해 주세요.”', [['rest', '수술부터 받자'], ['play', '그럼 짧게만 던지자'], ['bench', '한 달 쉬고 다시 보자']]],
  dh: ['구도현이 훈련에 안 나왔어요. 집에 찾아갔더니 짐을 싸고 있어요.', '“야구가 재미가 없어요. 작년부터 그랬어요.”', [['bench', '한 달 쉬고 와. 기다릴게'], ['play', '계약했으면 끝까지 해야지'], ['rest', '그래, 여기까지 하자']]],
  mg: ['장무결이 연투한 다음 날 숟가락을 못 들어요. 팔꿈치래요.', '“하루씩만 쉬면 던질 수 있어요.”', [['bench', '이틀 연속은 절대 안 시킬게'], ['play', '마무리는 너밖에 없어'], ['rest', '수술받자']]],
  so: ['배시온이 직구를 못 따라가요. 본인도 알고 있어요.', '“눈은 보이는데 손이 안 나가요.”', [['bench', '벤치에서 대타로 나가자'], ['play', '네가 살아나야 우리가 살아'], ['rest', '타격폼을 바꿔 보자']]],
  mj: ['여민준이 2군에서 팔을 잡고 주저앉았어요.', '“엄마한테는 말하지 말아 주세요.”', [['rest', '수술비는 팀이 낼게'], ['play', '쉬면서 지켜보자'], ['bench', '어머니께는 내가 전화할게']]]
};
function card(s, m_) {
  const G = s.G, se = s.se, US = G.teams[0], m = m_ ?? se.m, WHO = known(s);
  if (!opening(s)) { const c = Career.card(s, m); if (c) return c; }
  if (m === 0) { const c = Sim.POS.map(pos => G.ps[US.bat[pos]]).filter(o => o.x.PA > 60 && o.pos !== '포수').sort((a, b) => Sim.ops(a.x) - Sim.ops(b.x))[0]; return {k: 'slump', id: c.id, who: '감독 ' + mgr(s), t: `“${c.n} 말인데요. 한 달 내내 이래요. 계속 쓸까요?”`, grid: batGrid(c), gt: `${c.pos} ${c.n}`, q: '어떻게 할까요?', o: [['keep', '계속 믿고 쓰죠'], ['farm', '2군에서 다시 만들어 오죠'], ['low', '타순만 뒤로 내리죠']]}; }
  if (m === 1 && !(se.fw >= 0 && G.ps[G.ids.fo])) return card(s, 4);
  if (m === 1) { const o = G.ps[G.ids.fo]; return {k: 'foreign', id: o.id, who: '감독 ' + mgr(s), t: `“1선발이라고 데려온 외국인인데, 이 정도면 바꿔야 하지 않아요?”`, grid: pitGrid(o), gt: `외국인 투수 ${o.n}`, asks: 2, q: '어떻게 할까요?', o: [['wait', '조금만 더 기다려 보죠'], ['fix', '투수코치한테 맡겨 보죠'], ['swap', '다른 선수를 알아보죠']]}; }
  if (m === 2) {
    const id = ['dh', 'jh', 'mg', 'dg', 'so', 'mj'].find(i => ours(s.deal[i]) && s.w[i] === 1);
    if (id) { const [t, w, o] = HURT[id]; return {k: 'hurt', id, face: id, who: person(s, id).n, t, t2: w, q: '뭐라고 할까요?', o}; }
    const c = G.ps[US.rp[0]]; return {k: 'pen', id: c.id, who: '투수코치', t: `“${jo(c.n, '이', '가')} 벌써 ${c.x.G}경기예요. 공이 조금씩 높아져요.”`, grid: grid(['경기', c.x.G], ['세이브', c.x.SV], ['블론', c.x.BS], ['평균자책', Sim.era(c.x).toFixed(2)], ['이닝', Sim.ip(c.x.O)], ['탈삼진', c.x.K]), gt: `마무리 ${c.n}`, q: '어떻게 할까요?', o: [['care', '연투는 시키지 말죠'], ['push', '순위 싸움이니까 계속 가죠'], ['call', '2군에서 한 명 더 올리죠']]};
  }
  if (m === 3) {
    const r = Sim.rank(G), mine = Sim.POS.filter(p => p !== '포수').map(pos => G.ps[US.bat[pos]]).filter(o => o.x.PA > 120 && !WHO.has(o.id)).sort((a, b) => Sim.ops(a.x) - Sim.ops(b.x))[0], pos = mine && Sim.POS.find(p => US.bat[p] === mine.id), low = Sim.table(G).filter(x => x.i && !(x.i === 0)).slice(-5).map(x => x.i);
    const kid = Object.values(G.ps).filter(p => p.t === 0 && p.farm).sort((a, b) => b.age - a.age)[0], want = low.map(i => G.ps[G.teams[i].bat[pos]]).filter(o => o && !WHO.has(o.id) && o.x.PA > 120).sort((a, b) => Sim.ops(b.x) - Sim.ops(a.x))[0], sell = [...Sim.POS.map(p => G.ps[US.bat[p]]), G.ps[US.rp[0]]].filter(o => o.age >= 29 && !o.fx && mine && o.id !== mine.id).sort((a, b) => ('O' in b.x ? .8 : Sim.ops(b.x)) - ('O' in a.x ? .8 : Sim.ops(a.x)))[0];
    if (!want || !mine) return null;
    return {k: 'trade', kid: kid && kid.id, id: want.id, mine: mine.id, pos, sell: sell && sell.id, who: `${G.names[want.t].split(' ')[0]} 단장의 전화`, t: `“${want.n} 어때요? ${kid ? `대신 2군에 있는 ${kid.pos} ${jo(kid.n, '을', '를')} 주세요.”` : '현금만 조금 주시면 돼요.”'}`, t2: `오늘이 트레이드 마감일이에요. 우리 ${pos} ${mine.n}의 OPS는 ${Sim.ops(mine.x).toFixed(3).replace(/^0/, '')}.`, grid: batGrid(want), gt: `${G.names[want.t].split(' ')[0]} ${pos} ${want.n}, ${want.age}세`, q: `지금 ${r}위. 어떻게 할까요?`, o: [['buy', kid ? `${jo(kid.n, '을', '를')} 보내고 데려올게요` : '돈을 주고 데려올게요'], ...(sell ? [['sell', `${jo(sell.n, '을', '를')} 팔고 유망주를 받을게요`]] : []), ['no', '우리 선수들로 갈게요']]};
  }
  if (m === 4) { const a = area(G, 0); return {k: 'area', who: '감독 ' + mgr(s), t: '“9월 전에 한 군데만 손보죠. 어디부터 할까요?”', grid: grid(['팀 OPS', a.ops.toFixed(3).replace(/^0/, '')], ['선발 평균자책', a.sp.toFixed(2)], ['불펜 평균자책', a.rp.toFixed(2)], ['리그 OPS', a.L.ops.toFixed(3).replace(/^0/, '')], ['리그 선발', a.L.sp.toFixed(2)], ['리그 불펜', a.L.rp.toFixed(2)]), gt: '우리 팀과 리그 평균', q: '어디를 손볼까요?', o: [['ops', '타격코치를 바꿀게요'], ['sp', '선발을 여섯 명으로 돌릴게요'], ['rp', '2군 불펜 둘을 올릴게요']]}; }
  return Career.round(s);
}
function area(G, t) { const sum = (ids, k) => ids.reduce((a, i) => a + (G.ps[i].x[k] || 0), 0), one = i => { const all = Object.values(G.ps).filter(p => p.t === i), b = all.filter(p => 'PA' in p.x).map(p => p.id), sp = all.filter(p => 'O' in p.x && p.x.GS > p.x.G / 2).map(p => p.id), rp = all.filter(p => 'O' in p.x && p.x.GS <= p.x.G / 2).map(p => p.id), X = {H: sum(b, 'H'), BB: sum(b, 'BB'), AB: sum(b, 'AB'), D: sum(b, 'D'), T: sum(b, 'T'), HR: sum(b, 'HR')}; return {ops: Sim.ops(X), sp: sum(sp, 'ER') * 27 / (sum(sp, 'O') || 1), rp: sum(rp, 'ER') * 27 / (sum(rp, 'O') || 1)}; }; const A = G.teams.map((_, i) => one(i)), av = k => A.reduce((a, x) => a + x[k], 0) / 10; return {...A[t], L: {ops: av('ops'), sp: av('sp'), rp: av('rp')}, all: A}; }
// 물어본다. 외국인 투수는 세 사람, 지명은 세 후보
const askList = s => F.say.map(x => [x[0], x[4], x[5]]);
function answer(s, k) { const x = F.say.find(q => q[0] === k); return [x[4], s.se.fw === x[1] ? x[2] : x[3]]; }
// 정한다. 결과는 남은 경기에 그대로 들어가고, 바로 생긴 일만 한두 문장으로 말한다
function decide(s, k) {
  const G = s.G, se = s.se, c = se.card, US = G.teams[0], o = G.ps[c.id], up = (r, v, ks) => ks.forEach(q => r[q] += v), HK = ['k', 'b', 'p', 'h']; se.did[c.k] = k; se.card = null; s.cd[c.k] = s.y;
  if (c.k === 'slump') {
    if (k === 'farm') { const pos = Sim.POS.find(p => US.bat[p] === c.id); out(G, c.id); se.back = {id: c.id, pos, d: G.day + 20}; up(o.r, .18, ['k', 'h']); return `${jo(o.n, '이', '가')} 짐을 싸서 2군으로 갔어요. 20경기 뒤에 다시 부르기로 했어요.`; }
    if (k === 'low') { up(o.r, .06, ['k', 'h']); return `${jo(o.n, '이', '가')} 8번으로 내려갔어요. 부담은 좀 덜었대요.`; }
    return o.r.h + o.r.k > -.2 ? `감독이 고개를 끄덕였어요. 다음 날 ${jo(o.n, '이', '가')} 2루타를 쳤어요.` : '감독이 한숨을 쉬었지만 그대로 쓰기로 했어요.';
  }
  if (c.k === 'foreign') {
    const w = se.fw; if (k === 'swap') { const r = rng(s.seed ^ 0x1234), nm = ['게이브 로드웰', '빅터 산타나', '헌터 맥코이', '라울 이바녜스타', '조나 켈러먼', '세사르 몬티엘'][s.y % 6], id = give(G, 0, 'fn' + s.y, nm, '선발투수', 30, {k: .5 + Sim.gauss(r) * .3, b: .35 + Sim.gauss(r) * .3, p: .3, h: .3, st: 16.2}, 1); const at = US.sp.indexOf(c.id); US.sp[at < 0 ? 4 : at] = id; Object.assign(G.ps[id], {fx: 1, c: 1, pt: .4}); if (at >= 0) { o.t = -1; o.why = '귀국'; } se.after = `${o.n}: ${F.truth[w]}`; return `${o.n} 선수와 헤어지고 ${jo(nm, '과', '와')} 계약했어요. 공항에서 바로 야구장으로 왔어요.`; }
    if (k === 'wait') { if (w === 0) up(o.r, 1.25, HK); if (w === 1) se.fout = G.day + 12; return w === 0 ? '다음 등판에서 7이닝 1실점. 통역이 제일 좋아했어요.' : w === 1 ? '두 번 더 던지고 팔꿈치를 잡았어요. 올해는 끝이래요.' : '다음 등판도 비슷했어요. 주자만 나가면 맞아요.'; }
    if (w === 2) up(o.r, 1.35, HK); else if (w === 0) up(o.r, .5, HK); else up(o.r, -.3, HK); if (w === 1) se.fout = G.day + 24;
    return w === 2 ? '글러브 위치를 바꿨더니 주자가 나가도 안 맞아요.' : w === 0 ? '폼은 그대로 두기로 했어요. 공에는 조금씩 익숙해지고 있어요.' : '폼을 바꿨는데 팔꿈치가 더 아프대요.';
  }
  if (c.k === 'hurt' && !opening(s)) return Career.hurt(s, c, k);
  if (c.k === 'hurt') { if (G.ps[c.id] && (k === 'rest' || k === 'bench')) G.ps[c.id].heal = 1; remember(s, c.id, 'hurt', {rest: '아플 때 쉬게 해 줌', play: '아픈데도 계속 뛰게 함', bench: '아플 때 무리시키지 않음'}[k], k === 'play' ? -1.5 : 1.2);
    const id = c.id, bat = ['dg', 'dh', 'so'].includes(id); if (id === 'mj') return {rest: '민준이가 한참 말을 못 했어요. 수술은 다음 주예요.', play: '일단 쉬기로 했어요.', bench: '어머니가 먼저 알고 계셨어요. 고맙다고 하셨어요.'}[k];
    if (k === 'rest' && id !== 'so') { out(G, id); return {dg: '수술이 잘 끝났어요. 내년 봄에 보자고 했어요.', jh: '수술 날짜를 잡았어요. 재후가 처음으로 푹 잤대요.', dh: '글러브 하나를 두고 갔어요. 윤가온 사물함에요.', mg: '수술하러 갔어요. 9회는 이제 다른 투수가 맡아요.'}[id]; }
    if (k === 'rest') { up(o.r, .45, ['k', 'h']); return '배트를 짧게 잡기 시작했어요. 홈런은 줄어도 맞히기는 한대요.'; }
    if (k === 'play') { up(o.r, -.3, HK); return {dg: '오늘도 선발 포수로 나갔어요. 이닝이 끝날 때마다 천천히 걸어와요.', jh: '5회까지만 던지기로 했어요.', dh: '다음 날 훈련에 나오긴 했어요.', mg: '오늘도 불펜에서 몸을 풀어요.', so: '감독이 계속 4번에 써요.'}[id]; }
    if (id === 'mg') { up(o.r, .7, HK); return '하루 던지면 하루 쉬기로 했어요. 무결이가 커피를 사 왔어요.'; }
    out(G, id); if (id === 'dh') { const pos = s.deal.dh === 'M' ? '2루수' : '유격수'; se.back = {id, pos, d: G.day + 22, r: STAR.dh.L[0]}; return '도현이가 바다에 간대요. 글러브는 챙겨 갔어요.'; } if (id === 'dg') up(G.ps[G.ids.ian].r, .4, ['k', 'h', 'd']); if (id === 'jh') se.fjh = G.day + 25;
    return {dg: '도겸이 더그아웃에서 사인을 내기 시작했어요. 이안이가 편해 보여요.', jh: '한 달 쉬고 캐치볼부터 다시 하기로 했어요.', so: '대타로 나가기로 했어요. 대신 임채호가 선발로 나가요.'}[id];
  }
  if (c.k === 'pen') { if (k === 'care') return up(o.r, .25, HK), '마무리가 쉬는 날은 셋업맨이 9회를 맡아요.'; if (k === 'push') return up(o.r, -.55, HK), '감독이 좋아했어요. 투수코치는 말이 없었어요.'; const q = G.ps[US.rp[6]]; up(q.r, .7, HK); return `2군에서 ${jo(q.n, '을', '를')} 올렸어요. 첫날 직구가 151km까지 나왔어요.`; }
  if (c.k === 'trade') {
    if (k === 'buy') { const t = o.t, mine = G.ps[c.mine]; G.teams[t].bat[c.pos] = mine.id; US.bat[c.pos] = o.id; o.t = 0; mine.t = t; const kid = c.kid && G.ps[c.kid]; if (kid) { kid.t = t; kid.farm = 0; const Z = G.teams[t]; if ('st' in kid.r) { Z.rp[6] = kid.id; kid.pos = '불펜투수'; } else Z.bench[3] = kid.id; track(s, kid); remember(s, kid.id, 'trade', `${to(G.names[t])} 트레이드`, -1); s.hb.bold++; } track(s, o); remember(s, o.id, 'come', `${G.names[t].split(' ')[0]}에서 트레이드로 옴`, .5); return `${jo(o.n, '이', '가')} 등번호 24번을 달고 첫 훈련에 나왔어요. ${jo(mine.n, '은', '는')} ${kid ? jo(kid.n, '과', '와') + ' 함께 ' : ''} ${to(G.names[t])} 갔어요.`; }
    if (k === 'sell') { const q = G.ps[c.sell], t = o.t; track(s, q); out(G, q.id); const i = US.bench.indexOf(q.id), j = US.rp.lastIndexOf(q.id); q.t = t; const pt = 'st' in q.r, id = 'n' + s.y, fam = ['류강민', '주태율', '신로빈', '하유찬', '도건형', '권이솔'][s.y % 6]; give(G, 0, id, fam, pt ? '선발투수' : '외야수', 20, pt ? P0(-.7, -.9, -.6, -.6, 15) : R0(-.8, -.8, -.5, -.7, .4, 0), pt); Object.assign(G.ps[id], {farm: 1, c: 9, pt: .2 + rng(s.seed + s.y * 3)() * 1.3}); track(s, G.ps[id]); if (i >= 0) { give(G, 0, id + 'b', '조' + ['은결', '승호', '민후', '라온', '재겸', '도담'][s.y % 6], '외야수', 23, R0(-.7, -.6, -.6, -.6, .3, 0)); US.bench[i] = id + 'b'; G.ps[id + 'b'].c = 1; } if (j >= 0) { give(G, 0, id + 'p', '노' + ['은결', '승호', '민후', '라온', '재겸', '도담'][s.y % 6], '불펜투수', 23, P0(-.5, -.6, -.5, -.4, 3), 1); US.rp[j] = id + 'p'; G.ps[id + 'p'].c = 1; } const Z = G.teams[t]; if (pt) Z.rp[6] = q.id; else Z.bench[3] = q.id; delete s.ct[q.id]; remember(s, q.id, 'sold', `${to(G.names[t])} 트레이드`, -1.2); s.hb.cold++; return `${jo(q.n, '이', '가')} 떠났어요. 대신 온 ${jo(fam, '은', '는')} 스무 살이에요.`; }
    return '전화를 끊었어요. 선수단 단체방에 박수가 올라왔대요.';
  }
  if (c.k === 'area') { const a = area(G, 0), gap = {ops: (a.L.ops - a.ops) / .03, sp: (a.sp - a.L.sp) / .4, rp: (a.rp - a.L.rp) / .5}[k], v = .12 + Math.max(0, Math.min(.35, gap * .14)); (k === 'ops' ? Object.values(US.bat) : k === 'sp' ? US.sp : US.rp).forEach(i => up(G.ps[i].r, v, HK)); return {ops: '새 타격코치가 첫날부터 배팅볼을 직접 던져요.', sp: '하루씩 더 쉬게 됐어요. 선발들이 반겼어요.', rp: '스물한 살 둘이 올라왔어요. 유니폼이 아직 커요.'}[k]; }
  if (c.k === 'draft') return Career.pick(s, k);
  return Career.decide(s, c, k);
}
// 늦게 드러나는 일
function tick(s) { const G = s.G, se = s.se; if (se.fout && G.day >= se.fout) { if (G.ps[G.ids.fo]) out(G, G.ids.fo); se.fout = 0; } if (se.fjh && G.day >= se.fjh) { const T = G.teams[0]; delete G.ps.jh.dl; T.rp.pop(); T.rp.splice(4, 0, 'jh'); G.ps.jh.r = P0(.2, 0, 0, 0, 3); se.fjh = 0; } }
// ── 가을야구 ── 와일드카드(4위는 한 번만 이기거나 비기면 된다) → 준플레이오프·플레이오프 5판 3승 → 한국시리즈 7판 4승
const STEP = ['와일드카드 결정전', '준플레이오프', '플레이오프', '한국시리즈'];
function series(s, hi, lo, n, how, salt) {
  const G = s.G, keep = JSON.stringify(Object.fromEntries(Object.entries(G.ps).map(([i, p]) => [i, p.x]))), log = JSON.stringify(G.teams.map(T => [T.w, T.l, T.d, T.log.length])), r = rng(s.seed ^ salt), need = n === 2 ? 1 : (n + 1) / 2, w = [n === 2 ? 1 : 0, 0], out = [], ev = [], HOME = n === 7 ? [1, 1, 0, 0, 0, 1, 1] : n === 5 ? [1, 1, 0, 0, 1] : [1, 1], us = hi === 0 ? 0 : lo === 0 ? 1 : -1, T = G.teams[0], sv = us >= 0 ? T.sp.map(i => ({...G.ps[i].r})) : null;
  if (us >= 0 && how === 'ace') T.sp.slice(0, 2).forEach(i => { for (const k of ['k', 'b', 'p', 'h']) G.ps[i].r[k] -= .22; }); if (us >= 0 && how === 'pen') T.sp.forEach(i => G.ps[i].r.st -= 4);
  const goal = n === 2 ? 2 : need; for (let g = 0; w[0] < goal && w[1] < goal && g < 12; g++) { const hm = HOME[Math.min(g, HOME.length - 1)] ? hi : lo, aw = hm === hi ? lo : hi, o = x => x === 0 && how === 'ace' ? [0, 1, 2, 0, 1, 2, 0][g % 7] : [0, 1, 2, 3, 0, 1, 2][g % 7], q = Sim.game(G, hm, aw, r, {sp: [o(aw), o(hm)], last: 15}), sh = q.sc[hm === hi ? 1 : 0], sl = q.sc[hm === hi ? 0 : 1]; G.day += 2; if (sh > sl) w[0]++; else if (sl > sh) w[1]++; else if (n === 2) w[0]++; out.push(us === 0 ? [sh, sl] : [sl, sh]); if (q.ev) ev.push(...q.ev); }
  const x = JSON.parse(keep); for (const i in x) G.ps[i].x = x[i]; JSON.parse(log).forEach((v, i) => { const Z = G.teams[i]; [Z.w, Z.l, Z.d] = v; Z.log.length = v[3]; }); G.day -= out.length * 2; if (sv) T.sp.forEach((i, k) => { G.ps[i].r = sv[k]; });
  const win = w[0] >= goal ? hi : lo; return {win, hi, lo, g: out, ev, us};
}
function autumn(s) { const t = Sim.table(s.G).map(x => x.i); s.ps = {t, st: 0, hist: [], champ: null}; roll(s); }
// 우리 차례가 올 때까지 다른 팀 경기를 치른다
function roll(s) { const p = s.ps; while (p.st < 4) { const hi = p.t[3 - p.st], lo = p.st === 0 ? p.t[4] : p.alive; if (hi === 0 || lo === 0) { p.now = {hi, lo, n: [2, 5, 5, 7][p.st], name: STEP[p.st], op: hi === 0 ? lo : hi}; return; } const r = series(s, hi, lo, [2, 5, 5, 7][p.st], '', 0x300 + p.st); p.alive = r.win; p.hist.push([STEP[p.st], r.win, r.win === hi ? lo : hi]); p.st++; } p.now = null; p.champ = p.alive; }
function playoff(s, how) { const p = s.ps, q = p.now, r = series(s, q.hi, q.lo, q.n, how, 0x700 + p.st * 13); s.se.clips = s.se.clips.slice(-2); const sc = pickScene(s, r.ev)[0]; p.alive = r.win; p.hist.push([STEP[p.st], r.win, r.win === q.hi ? q.lo : q.hi]); p.last = {name: q.name, op: q.op, win: r.win === 0, g: r.g, scene: sc, n: q.n, hi: q.hi === 0}; p.st++; roll(s); if (!p.last.win) p.now = null; return p.last; }
const yearOf = (s, id) => { const o = s.G.ps[id]; if (!o) return '1군 기록 없음'; return o.x.PA || o.x.O ? line(o) : '1군 기록 없음'; };
return {start, month(s) { tick(s); month(s); }, decide, askList, answer, autumn, playoff, yearOf, newSe, out, give, track, mgr, pitGrid, batGrid, line, lead, area, tell, CLIP, MONTH, ENDS, F, STEP, jo};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, D, person, ours, remember, opening}, typeof module !== 'undefined' ? require('./sim.js') : Sim);
if (typeof module !== 'undefined') { module.exports = Year; global.Career = require('./career.js'); }
