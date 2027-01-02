// 한 해의 흐름: 겨울에 정한 선수단을 시즌 엔진에 넣고, 달마다 경기를 치르고, 단장이 정할 일을 내놓는다. 화면과 상관없다.
const Year = (({rng, D, person, ours, remember}, Sim) => {
const ENDS = [28, 54, 78, 97, 122, 144], MONTH = ['4월', '5월', '6월', '7월', '8월', '9월'];
const R0 = (k, b, p, h, s, d, more) => ({k, b, p, h, s, d, ...more}), P0 = (k, b, p, h, st) => ({k, b, p, h, st});
const to = n => { const q = n.split(' ')[0], k = (q.charCodeAt(q.length - 1) - 0xAC00) % 28; return q + (k && k !== 8 ? '으로' : '로'); };
const jo = (n, a, b) => n + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 ? a : b);
const F = {say: [
  ['num', 2, '주자가 나가면 변화구 피안타율이 4할이에요. 주자 없을 땐 2할이 안 되는데.', '구속이랑 회전수는 작년 그대로예요. 기록으로는 이유를 모르겠어요.', '분석팀 문하린', '기록'],
  ['eye', 1, '불펜에서 팔꿈치를 자꾸 주물러요. 물어보면 괜찮다고는 하는데.', '공은 살아 있어요. 몸도 가벼워 보이고요.', '투수코치', '몸 상태'],
  ['say', 0, '공이 손에 감기는 느낌이 다르대요. 요즘 밤마다 공을 쥐고 자요.', '별말 안 해요. 숙소에서 게임만 해요.', '통역 담당', '속사정']],
  truth: ['공인구에 적응하는 중이었어요.', '팔꿈치가 아픈 걸 숨기고 있었어요.', '주자가 있을 때 던지는 습관을 읽히고 있었어요.']};
const give = (G, t, id, n, pos, age, r, pit) => { G.ps[id] = {id, n, pos, age, t, r: {...r}, x: Sim.zero(pit)}; return id; };
const newSe = s => ({m: -1, fw: rng(s.seed + s.y * 77)() < .5 ? -1 : rng(s.seed + s.y * 31 ^ 0x77)() * 3 | 0, dr: [], asked: [], news: [], did: {}, clips: [], ranks: []});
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
// ── 박스스코어 보관 ── 한 시즌 전 경기를 글자 한 줄씩으로 줄여 둔다. se.bp[경기 날짜 번호] = 줄, se.bn = ['번호 이름', …]
// 타자 한 칸: 이름 차례 두 자, 포지션 한 자, 기록 여덟 자(36진수), 타율,시즌 홈런. 투수 한 칸: 이름 두 자, 승패 한 자, 기록 여섯 자, 평균자책
const SPOT = ['포수', '1루수', '2루수', '3루수', '유격수', '좌익수', '중견수', '우익수', '지명타자', '대타', '대주자'], MARK = ['', '승', '패', '세', '홀'], c36 = v => Math.max(0, Math.min(35, v)).toString(36);
function keepBox(se, q) {
  if (se.bx) { const old = se.bx; delete se.bx; old.forEach(x => keepBox(se, x)); } if (!q || !q.box) return; const N = se.bn = se.bn || [], at = (id, n) => { const z = id + ' ' + n; let i = N.indexOf(z); if (i < 0) i = N.push(z) - 1; return i.toString(36).padStart(2, '0'); }, side = (a, f) => a.map(l => l.map(f).join(';')).join('/');
  (se.bp = se.bp || {})[q.d] = [q.h, q.a, q.us, q.sc.join(), q.line.map(l => l.join()).join('/'), [q.W, q.L, q.SV].join(), side(q.box.b, r => at(r[12], r[0]) + c36(SPOT.indexOf(r[1])) + r.slice(2, 10).map(c36).join('') + String(r[10]).replace(/^\./, '') + ',' + r[11]), side(q.box.p, r => at(r[9], r[0]) + c36(MARK.indexOf(r[1])) + r.slice(2, 8).map(c36).join('') + r[8])].join('|');
}
function boxAt(se, d) {
  if (se && se.bx) keepBox(se); const z = se && se.bp && se.bp[d]; if (!z) return null; const [h, a, us, sc, line, who, b, p] = z.split('|'), num = v => v !== '' && !isNaN(v) ? +v : v, [W, L, SV] = who.split(','), side = (x, f) => x.split('/').map(l => l.split(';').map(f)), N = r => { const v = se.bn[parseInt(r.slice(0, 2), 36)], i = v.indexOf(' '); return [v.slice(i + 1), v.slice(0, i)]; }, n36 = r => [...r].map(c => parseInt(c, 36));
  const bat = r => { const [n, id] = N(r), [v, hr] = r.slice(11).split(','); return [n, SPOT[parseInt(r[2], 36)], ...n36(r.slice(3, 11)), /^\d{3}$/.test(v) ? '.' + v : v, +hr, id]; }, pit = r => { const [n, id] = N(r); return [n, MARK[+r[2]], ...n36(r.slice(3, 9)), r.slice(9), id]; };
  return {d: +d, h: +h, a: +a, us: +us, sc: sc.split(',').map(Number), line: line.split('/').map(l => l.split(',').map(num)), W, L, SV, box: {b: side(b, bat), p: side(p, pit)}};
}
// 경기를 볼 때는 하이라이트에 몇 장면을 더 얹는다. 겹치는 것은 저장하지 않는다
const watched = q => q.more && q.more.length ? [...q.plays, ...q.more].sort((a, b) => (a.t === 'sv') - (b.t === 'sv') || a.i - b.i) : q.plays || [];
const boxDays = se => { if (se && se.bx) keepBox(se); return Object.keys((se && se.bp) || {}).map(Number).sort((a, b) => a - b); };
// ── 명장면 ──
const CLIP = e => e.t === 'bk' ? 'block-h' : e.t === 'k' || e.t === 'sv' || e.t === 'sp' ? 'k-' + (e.mine ? 'h' : 'a') : e.t === 'hr' ? 'hr-' + (e.mine ? 'a' : 'h') : e.t === 'cs' ? 'steal-' + (e.mine ? 'h' : 'a') : e.t === 'sb' ? 'safe-' + (e.mine ? 'a' : 'h') : e.t === 'e' && e.th && ['유격수', '3루수', '2루수'].includes(e.pos) ? 'err-' + (e.mine ? 'h' : 'a') : e.t === 'dp' && e.pos === '2루수' && e.mine ? 'dp-h' : e.t === 'go' && e.pos === '유격수' ? 'out-' + (e.mine ? 'h' : 'a') : null;
const HITS = n => ['', '솔로', '투런', '쓰리런', '만루'][n] + ' 홈런';
function tell(G, e) {
  const n = i => G.ps[i].n, at = `${G.names[e.op].split(' ')[0]}전 ${e.inn ? e.inn + '회' : ''}`, [a, b] = e.fin, end = `${a}-${b} ${a > b ? '승리' : a < b ? '패배' : '무승부'}.`, o = ['무사', '1사', '2사'][e.out] || '', they = G.names[e.op].split(/\s/)[1] + ' ';
  const T = {
    hr: () => e.mine ? `${at} ${o}, ${n(e.id)}의 ${e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : ''}${HITS(e.n)}! ${end}` : `${at} ${o}, ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 ${e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : ''}${jo(HITS(e.n), '을', '를')} 맞았어요. ${end}`,
    hit: () => { const H = `${e.n ? e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : e.lead ? '앞서 가는 ' : '' : ''}${e.n ? (e.h > 1 ? `적시 ${e.h}루타` : '적시타') : e.h > 1 ? `${e.h}루타` : '안타'}`, N = e.n > 1 ? ` ${e.n}점이 들어왔어요.` : ''; return e.mine ? `${at} ${o}, ${n(e.id)}의 ${H}!${N} ${end}` : `${at} ${o}, ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 ${jo(H, '을', '를')} 맞았어요.${N} ${end}`; },
    walk: () => { const H = `${e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : ''}밀어내기 ${e.hb ? '몸에 맞는 공' : '볼넷'}`; return e.mine ? `${at} ${o} 만루, ${jo(n(e.id), '이', '가')} ${H}으로 한 점을 냈어요. ${end}` : `${at} ${o} 만루, ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 ${jo(H, '을', '를')} 내줬어요. ${end}`; },
    out: () => e.mine ? `${at} ${o}, ${n(e.id)}의 땅볼 때 3루 주자가 들어왔어요. ${end}` : `${at} ${o}, ${they}${n(e.id)}의 땅볼 때 한 점을 내줬어요. ${end}`,
    fly: () => e.n ? e.mine ? `${at} ${o}, ${n(e.id)}의 ${e.off ? '끝내기 ' : ''}희생플라이로 한 점을 냈어요. ${end}` : `${at} ${o}, ${they}${n(e.id)}에게 희생플라이를 내줬어요. ${end}` : e.mine ? `${at} ${o}, ${n(e.id)}의 큰 타구가 ${e.pos}에게 잡혔어요. ${end}` : `${at} ${o}, ${jo(n(e.v), '이', '가')} ${they}${jo(n(e.id), '을', '를')} ${e.pos} 뜬공으로 막았어요. ${end}`,
    k: () => e.mine ? `${at} ${o || '2사'} ${e.men === 3 ? '만루' : '주자 ' + e.men + '명'}. ${jo(n(e.id), '이', '가')} ${jo(n(e.v), '을', '를')} 헛스윙 삼진으로 잡았어요. ${end}` : `${at} ${o || '2사'} ${e.men === 3 ? '만루' : '주자 ' + e.men + '명'}. ${jo(n(e.v), '이', '가')} ${they}${n(e.id)}에게 삼진을 당했어요. ${end}`,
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
// Keep only the selected play's broadcast details when the monthly event list is cleared.
const frame = ({i, t, d, op, home, fin, id, c, inn, n, off, turn, tie, full, cg, v, p, sec, pos, th, mine, sc, w, out, men, k, h, r, ip}) =>
  ({i, t, d, op, home, fin, id, c, inn, n, off, turn, tie, full, cg, v, p, sec, pos, th, mine, sc, w, out, men, k, h, r, ip});
// ── 한 경기의 하이라이트 ── 이길 확률이 크게 움직인 타석부터 넷에서 여섯(가을야구는 아홉까지), 일어난 순서로.
// 점수가 난 타석은 모두 넣고 위기를 막은 장면으로 채운다. 점수가 많이 난 경기는 크게 움직인 것부터(기획자 확정). 접전이면 마지막 세이브를 붙인다
const SHOWN = new Set(['hr', 'k', 'bk', 'cs', 'sb', 'e', 'dp', 'go', 'hit', 'fly', 'walk', 'out']), CAP = {k: 2, bk: 1, sp: 1, sv: 1, sb: 1, cs: 1, go: 2, dp: 2, e: 2}, BASE = {'1b': 1, '2b': 2, '3b': 3};
function scenes(g, max = 6) {
  const pb = g.pb || [], ev = g.ev || [], any = ev[0]; if (!pb.length || !any) return []; const us = any.home, by = {}, all = []; let wp = .5, sa = 0, sh = 0, f = [0, 0];
  for (const e of ev) if (SHOWN.has(e.t)) { const o = by[e.i]; if (!o || (e.w || 0) > (o.w || 0)) by[e.i] = e; }
  pb.forEach((x, i) => {
    if (x.length < 13) return; const [k, inn, t, out, b0, id, v, pos] = x, runs = x[10] + x[11] - sa - sh, dw = x[12] - wp, before = us ? [sh, sa] : [sa, sh]; wp = x[12]; sa = x[10]; sh = x[11]; const sc = us ? [sh, sa] : [sa, sh], mine = t === us, on = (b0 || []).map((b, j) => b ? j + 1 : 0).filter(Boolean);
    const base = {i, d: any.d, op: any.op, home: us, fin: any.fin, inn, out, mine, sc, on, run: runs}; let e = by[i], m = null;
    if (BASE[k]) { const d0 = mine ? before[0] - before[1] : before[1] - before[0], d1 = mine ? sc[0] - sc[1] : sc[1] - sc[0]; m = {...base, t: 'hit', id, v, pos, h: BASE[k], n: runs, turn: runs > 0 && d0 <= 0 && d1 > 0 && d0 < 0, lead: runs > 0 && d0 === 0, tie: runs > 0 && d1 === 0, off: runs > 0 && t === 1 && inn >= 9 && d1 > 0 && d0 <= 0}; }
    else if (k === 'fo' && /익수|견수/.test(pos || '') && (runs || Math.abs(dw) >= .05)) { const d0 = mine ? before[0] - before[1] : before[1] - before[0], d1 = mine ? sc[0] - sc[1] : sc[1] - sc[0]; m = {...base, t: 'fly', id, v, pos, n: runs, lead: runs > 0 && d0 === 0, tie: runs > 0 && d1 === 0, off: runs > 0 && t === 1 && inn >= 9 && d1 > 0 && d0 <= 0}; }
    else if (e) m = {...frame(e), run: runs, sc, on};
    else if (runs) { const d0 = mine ? before[0] - before[1] : before[1] - before[0], d1 = mine ? sc[0] - sc[1] : sc[1] - sc[0], walk = k === 'bb' || k === 'hb' || k === 'ibb'; m = {...base, t: walk ? 'walk' : 'out', hb: k === 'hb' ? 1 : 0, full: walk ? 1 : 0, id, v, pos: /^(1루수|2루수|3루수|유격수)$/.test(pos || '') ? pos : '2루수', n: runs, turn: d0 < 0 && d1 > 0, lead: d0 === 0, tie: d1 === 0, off: t === 1 && inn >= 9 && d1 > 0 && d0 <= 0}; }
    else if (k === 'k' && on.length && Math.abs(dw) >= .04) m = {...base, t: 'k', id: v, v: id, mine: !mine, men: on.length};
    if (m) { m.dw = Math.round(Math.abs(dw) * 1000) / 1000; m.w = 12 * m.dw + runs * .8 + (m.w || 0) * .3; all.push(m); }
  });
  const big = (a, b) => b.dw - a.dw || a.i - b.i, n = {}, ok = e => (n[e.t] = (n[e.t] || 0) + 1) <= (CAP[e.t] || 9) + (max > 6 ? 1 : 0), runs = all.filter(e => e.run > 0), many = runs.length > max - 1, run = many ? [...all].sort((a, b) => b.dw + (b.run ? .03 : 0) - a.dw - (a.run ? .03 : 0) || a.i - b.i).filter(ok).slice(0, max) : runs, got = new Set(run), close = Math.abs(any.fin[0] - any.fin[1]) <= 2, sv = ev.find(e => e.t === 'sv'), rest = all.filter(e => !got.has(e)).sort(big), room = max - (sv && close ? 1 : 0); if (!many) run.forEach(ok);
  for (const e of rest) { if (got.size >= room) break; if (got.size >= 4 && e.dw < .05) break; if (ok(e)) got.add(e); }
  const out = [...got].sort((a, b) => a.i - b.i), last = e => ({...frame(e), inn: e.inn || Math.ceil((e.ip || 27) / 3), w: 2}); if (sv && out.length < max && (close || out.length < 4)) out.push(last(sv)); const sp = ev.find(e => e.t === 'sp'); if (sp && out.length < 4) out.push(last(sp));
  // 세이브와 선발 호투는 경기가 끝나고 적힌다. 그때 점수 대신 바로 앞 장면의 점수를 쓴다
  out.forEach(e => { if (e.t === 'sp' || e.t === 'sv') { if (e.t === 'sp') e.inn = Math.max(e.inn, out.filter(x => x !== e && x.t !== 'sv').reduce((v, x) => Math.max(v, x.inn), 0)); e.sc = f; } else f = e.sc; }); return out;
}
// 여러 날을 한꺼번에 넘겼을 때: 그동안의 장면 가운데 여섯을 골라 날짜 순으로
function reel(a, max = 6) { const n = {}; return a.map((e, i) => ({e, i})).sort((x, y) => (y.e.w || 0) - (x.e.w || 0) || x.i - y.i).filter(x => (n[x.e.t] = (n[x.e.t] || 0) + 1) <= (CAP[x.e.t] || 6)).slice(0, max).sort((x, y) => x.i - y.i).map(x => x.e); }
function pickScene(s, ev, n = 1) {
  const G = s.G, se = s.se, WHO = known(s), near = e => [e.id, e.v, e.c, e.sec].some(i => WHO.has(i)) ? WHO.has(e.id) ? 4.5 : 2 : Object.values(G.ids).some(i => [e.id, e.c, e.sec].includes(i)) ? 1.6 : 0;
  return ev.map(e => ({e, c: CLIP(e)})).filter(x => x.c && (x.e.tx || G.ps[x.e.id])).map(x => ({...x, v: x.e.w + near(x.e) - se.clips.filter(c => c === x.c).length * 3.4 - (se.clips.at(-1) === x.c ? 3 : 0)})).sort((a, b) => b.v - a.v).slice(0, n).map(x => { se.clips.push(x.c); return {clip: x.c, play: frame(x.e), t: x.e.tx || tell(G, x.e), d: x.e.d}; });
}
// ── 신문 ── 그달에 실제로 있었던 일만
const snap = s => Object.fromEntries(s.cast.filter(p => s.G.ps[p.id]).map(p => [p.id, {...s.G.ps[p.id].x}]));
const diff = (a, b) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] - (b && b[k] || 0)]));
const line = (o, x = o.x) => 'O' in x ? (x.SV + x.BS + x.HD > x.GS ? [x.SV && `${x.SV}세이브`, x.HD && `${x.HD}홀드`, x.BS && `${x.BS}블론`].filter(Boolean).join(' ') : `${x.W}승 ${x.L}패`) + (x.O ? ` 평균자책 ${Sim.era(x).toFixed(2)}` : '') : x.AB ? `타율 ${Sim.f3(Sim.avg(x))} ${x.HR}홈런 ${x.R + x.RBI ? x.RBI + '타점' : ''}` : '기록 없음';
function lead(G, key, n = 3) {
  const all = Object.values(G.ps).filter(p => p.t >= 0), g = G.world ? ({HS: 20, NPB: 143, AAA: 150, MLB: 162}[G.lg] || Math.max(1, G.day)) : Math.max(1, G.day), hit = all.filter(p => 'PA' in p.x), pit = all.filter(p => 'O' in p.x), q = hit.filter(p => p.x.PA >= g * 3.1), qi = pit.filter(p => p.x.O >= g * 3);
  const K = {타율: [q, p => Sim.avg(p.x), v => Sim.f3(v)], 홈런: [hit, p => p.x.HR], 타점: [hit, p => p.x.RBI], OPS: [q, p => Sim.ops(p.x), v => v.toFixed(3).replace(/^0/, '')], 안타: [hit, p => p.x.H], 도루: [hit, p => p.x.SB], 다승: [pit, p => p.x.W], 평균자책: [qi, p => -Sim.era(p.x), v => (-v).toFixed(2)], 탈삼진: [pit, p => p.x.K], 세이브: [pit, p => p.x.SV], 홀드: [pit, p => p.x.HD], WHIP: [qi, p => -Sim.whip(p.x), v => (-v).toFixed(2)]}[key];
  return K[0].map(p => ({p, v: K[1](p)})).filter(x => x.v).sort((a, b) => b.v - a.v).slice(0, n).map(x => ({p: x.p, v: K[2] ? K[2](x.v) : x.v}));
}
const gap = (G, r) => { const t = Sim.div(G), d = (a, b) => ((a.w - b.w + b.l - a.l) / 2), me = t[r - 1], n = v => v === 0 ? '승차 없음' : v + '경기 차'; return r === 1 ? `2위와 ${n(d(me, t[1]))}.` : r <= 3 ? `선두와 ${n(d(t[0], me))}, 4위와 ${n(d(me, t[3]))}.` : `가을야구 막차인 3위와 ${n(d(t[2], me))}.`; };
function paper(s, from) {
  const G = s.G, L = G.teams[0].log.filter(x => x[0] >= from), w = L.filter(x => x[3] > x[4]).length, l = L.filter(x => x[3] < x[4]).length, d = L.length - w - l, r = Sim.rank(G), was = s.se.ranks.at(-1), N = [], se_ = s.se;
  let run = 0, best = 0, worst = 0; L.forEach(x => { const v = Math.sign(x[3] - x[4]); run = v === 0 ? run : Math.sign(run) === v ? run + v : v; best = Math.max(best, run); worst = Math.min(worst, run); });
  const nick = G.names[0].split(/\s/)[1];
  const head0 = best >= 7 && !se_.hot ? `${nick}, ${best}연승` : worst <= -7 && !se_.hot ? `${nick}, ${-worst}연패` : was && r < was ? `${nick}, ${was}위에서 ${r}위로` : was && r > was ? `${nick}, ${r}위로 내려앉아` : `${nick}, ${MONTH[s.se.m]} ${w}승 ${l}패`;
  N.push([head0, `${/승 \d+패$/.test(head0) ? '' : `${MONTH[s.se.m]} 성적은 ${w}승 ${l}패. `}${gap(G, r)}`]);
  se_.hot = /연[승패]$/.test(N[0][0]); const old = s.se.snap || {}, mo = s.cast.filter(p => G.ps[p.id] && G.ps[p.id].t >= 0).map(p => { const o = G.ps[p.id], x = diff(o.x, old[p.id]), pit = 'O' in x, ok = pit ? x.O >= (x.GS ? 54 : 18) : x.PA >= 55; return {p, o, x, ok, v: !ok ? 0 : pit ? (4.5 - Sim.era(x)) * (x.GS ? 1 : .7) : (Sim.ops(x) - .735) * 9}; }).filter(x => x.ok).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).filter(x => !s.se.news.includes(x.p.id + (x.v > 0)));
  if (mo[0] && Math.abs(mo[0].v) > 1) { const m = mo[0], us = m.o.t === 0; s.se.news.push(m.p.id + (m.v > 0)); N.push([`${us ? '' : G.names[m.o.t].split(' ')[0] + ' '}${m.p.n}, ${MONTH[s.se.m]} ${'O' in m.x ? `평균자책 ${Sim.era(m.x).toFixed(2)}` : `타율 ${Sim.f3(Sim.avg(m.x))}`}`, s.se.m ? `한 달 동안 ${line(m.o, m.x)}. 시즌 성적은 ${line(m.o)}.` : `한 달 동안 ${line(m.o, m.x)}.`]); }
  const key = ['홈런', '평균자책', '타율', '세이브', '다승', '타점'][s.se.m], t = lead(G, key, 2); if (t[0]) N.push([`${key} 1위는 ${t[0].p.n}`, `${G.names[t[0].p.t].split(' ')[0]} ${t[0].p.n} ${t[0].v}${key === '홈런' ? '개' : key === '다승' ? '승' : ''}, 2위 ${G.names[t[1].p.t].split(' ')[0]} ${t[1].p.n} ${t[1].v}${key === '홈런' ? '개' : key === '다승' ? '승' : ''}.`]);
  return N;
}
// 한 달은 하루씩 간다. begin으로 달을 열고, 하루마다 step, 마지막 날 저녁에 finish
function begin(s) { tick(s); TD().mend(s); globalThis.__folk.numbers(s); const se = s.se; se.m++; se.snap0 = snap(s); se.from = s.G.day; se.hx = {out: [], back: []}; se.evs = []; se.on = 1; se.today = null; }
function step(s) {
  const se = s.se, G = s.G, d = G.day; let hurt = null; if ((d - se.from) % 6 === 0) { hurt = injuries(s); se.hx.out.push(...hurt.out.map(x => ({...x}))); se.hx.back.push(...hurt.back.map(p => p.id)); } if (se.back && d === se.back.d) back(s);
  const g = Sim.day(G); if (se.fog) { const p = G.ps[se.fog.id]; if (!p || p.t !== 0) se.fog = null; else if (p.x.GS >= se.fog.gs) { out(G, p.id); p.dl = 1; (G.inj = G.inj || []).push({id: p.id, t: 0, d: 999, n: 99, w: '팔꿈치'}); se.hx.out.push({id: p.id, t: 0, d: 999, n: 99, w: '팔꿈치'}); se.fog = null; TD().mend(s); } } if ((!s.as || s.as.y !== s.y) && G.day >= DY().brk(s)) allstar(s); se.evs = se.evs.concat(g.ev).sort((a, b) => b.w - a.w).slice(0, 14); se.evs.forEach(e => { if (e.tx === undefined) e.tx = tell(G, e); }); const us = g.h === 0 ? 1 : 0, top = g.ev.filter(e => e.mine !== undefined).sort((a, b) => b.w - a.w), c = top.map(e => [e, CLIP(e)]).find(x => x[1] && x[0].w >= 4.6), tells = []; for (const e of top) { if (tells.length >= 2) break; const t = tell(G, e); if (t && !tells.includes(t)) tells.push(t); } const nm = i => i && G.ps[i] ? G.ps[i].n : '';
  se.today = {d, h: g.h, a: g.a, sc: g.sc, line: g.line, gust: g.gust, us, sp: g.sp.map(nm), W: nm(g.W), L: nm(g.L), SV: nm(g.SV), t: tells, clip: c && c[1] !== se.lastc ? c[1] : null, hurt: hurt ? hurt.out.filter(x => x.t === 0).map(x => [x.id, nm(x.id), x.w, x.n]) : [], back: hurt ? hurt.back.map(p => p.n) : []}; se.today.box = g.box; keepBox(se, se.today); if (se.today.clip) { se.lastc = se.today.clip; se.today.play = frame(c[0]); } se.today.pb = g.pb; se.today.plays = scenes(g); { const has = new Set(se.today.plays.map(e => e.i + e.t)); se.today.more = scenes(g, 9).filter(e => !has.has(e.i + e.t)); } { const best = [...se.today.plays].filter(e => e.t !== 'sp').sort((a, b) => (b.dw || .05) - (a.dw || .05)).slice(0, 2).sort((a, b) => a.i - b.i).map(e => tell(G, e)).filter(Boolean); if (best.length) se.today.t = best; }
  if (G.day >= ENDS[se.m]) finish(s); return se.today;
}
function finish(s) {
  const se = s.se, G = s.G, from = se.from, ev = se.evs, hurt_ = {out: se.hx.out, back: se.hx.back.map(i => G.ps[i]).filter(Boolean)}; se.on = 0; se.evs = null;
  se.paper = paper(s, from); se.snap = snap(s); se.ranks.push(Sim.rank(G)); se.scene = pickScene(s, ev)[0]; if (se.m === 3) { const q = s.as && s.as.y === s.y ? s.as : allstar(s), a = (q.mi || []).map(i => G.ps[i]).filter(Boolean); se.paper.push([`올스타전, ${LG().NAME[q.win]} ${Math.max(...q.sc)}-${Math.min(...q.sc)} 승리`, `한국시리즈 일곱 경기 가운데 네 경기를 ${LG().NAME[q.win]} 팀의 구장에서 한다.`], [a.length ? `올스타에 ${a.map(p => p.n).slice(0, 3).join(', ')}${a.length > 3 ? ` 등 ${a.length}명` : ''}` : '올스타에 우리 선수는 없어', '전반기 성적 순서대로 뽑았다.']); } derbyNews(s, from); ejected(s); if (se.m <= 3) se.paper.push(...TD().others(s).slice(0, 1)); se.card = card(s) || card(s, 4); if (s.org && se.m === 2) { const b = require2().discharge(s); if (b.length) se.paper.push([`${b.map(p => p.n).slice(0, 3).join(', ')} 전역`, '열여덟 달 만에 유니폼을 다시 입었다. 2군에서 몸을 만든다.']); }
  Career.midyear(s); se.mv = globalThis.__field ? globalThis.__field.month(s) : []; globalThis.__folk.numbers(s); MD().month(s, from, hurt_); Career.tidy(s);
}
function back(s) { const G = s.G, b = s.se.back; s.se.back = null; delete G.ps[b.id].dl; const T = G.teams[0], i = T.bench.indexOf(b.id); if (i >= 0) { T.bench[i] = T.bat[b.pos]; T.bat[b.pos] = b.id; } else if (G.ps[b.id].t === 0 && !Object.values(T.bat).includes(b.id) && T.bat[b.pos]) { const C = b.pos === '포수', j = T.bench.map((q, j) => [G.ps[q], j]).filter(([q, j]) => q && (j === 0) === C).sort((x, y) => Sim.lvl(x[0]) - Sim.lvl(y[0]))[0]; if (j) { j[0].farm = 1; T.bench[j[1]] = T.bat[b.pos]; T.bat[b.pos] = b.id; G.ps[b.id].farm = 0; G.ps[b.id].pos = b.pos; const o = G.ps[T.bench[j[1]]]; if (!C) o.pos = /루수|유격/.test(o.pos) ? '내야수' : '외야수'; } } if (b.r) Object.assign(G.ps[b.id].r, b.r); }
// ── 부상 ── 팀마다 한 달에 한 명쯤. 열흘짜리부터 시즌 아웃까지. 나으면 제자리를 다시 겨룬다
const HURT = {bat: ['햄스트링', '발목', '옆구리', '손목', '허리', '무릎'], pit: ['팔꿈치', '어깨', '옆구리', '손가락', '허리', '팔뚝']};
function injuries(s) {
  const G = s.G, r = rng(s.seed * 11 + s.y * 733 + G.day * 59 | 0), L = G.inj = G.inj || [], back = [], out_ = [], mine = s.org ? Math.max(.5, Math.min(1.6, 1 - CL().z(s, 'trn') * .14 - CL().fac(s, 'med') * .05)) : 1;
  for (const x of L.filter(x => x.d <= G.day)) { const p = G.ps[x.id]; if (p) { delete p.dl; if (p.t === 0) { back.push(p); TD().patch(s, [p.id]); } else if (p.t > 0) Career.relist(s, p.t); } } G.inj = L.filter(x => x.d > G.day && G.ps[x.id]);
  for (let t = 0; t < NT; t++) { if (r() > (t ? .125 : .125 * mine)) continue; const T = G.teams[t], on = [...Object.values(T.bat), ...T.sp, ...T.rp.slice(0, 4)].map(i => G.ps[i]).filter(p => p && !p.dl && !(s.se.back && s.se.back.id === p.id) && !(t === 0 && s.mk.some(m => m.id === p.id && s.w[p.id] === 1))); if (!on.length) continue; const p = on.map(p => [p, r() * (1 + Math.max(0, p.age - 29) * .12) * SO().risk(p) * (1 + .8 * Sim.tired(p, G.day))]).sort((a, b) => b[1] - a[1])[0][0], u = r(), n = Math.round((u < .58 ? 9 + (r() * 9 | 0) : u < .88 ? 22 + (r() * 24 | 0) : 99) * (t || u >= .88 ? 1 : Math.sqrt(mine))), P = 'O' in p.x; out(G, p.id); const x = {id: p.id, t, d: n > 90 ? 999 : G.day + n, n, w: HURT[P ? 'pit' : 'bat'][r() * 6 | 0]}; G.inj.push(x); out_.push(x); }
  TD().mend(s); if (s.org) CL().sweep(s); return {back, out: out_};
}
// ── 단장이 정할 일 ── t 상황, q 질문, o 선택지 [열쇠, 말, 덧붙임]
const require2 = () => typeof module !== 'undefined' ? require('./squad.js') : globalThis.__squad;
const TD = () => typeof module !== 'undefined' ? require('./trade.js') : globalThis.__trade, HS = () => typeof module !== 'undefined' ? require('./history.js') : globalThis.__hist;
const MD = () => typeof module !== 'undefined' ? require('./media.js') : globalThis.__media;
const DY = () => typeof module !== 'undefined' ? require('./days.js') : globalThis.__days;
const LG = () => typeof module !== 'undefined' ? require('./league.js') : globalThis.__lg, SO = () => typeof module !== 'undefined' ? require('./soul.js') : globalThis.__soul;
const CL = () => typeof module !== 'undefined' ? require('./club.js') : globalThis.__club;
const MGR = ['최창도', '문경식', '서동환', '백인호', '나상철', '구본혁'], mgr = s => s.org ? CL().nm(s, 'mgr') : MGR[(s.mg || 0) % MGR.length];
const track = (s, p) => { if (!s.cast.some(c => c.id === p.id)) s.cast.push({id: p.id, n: p.n}); };
const grid = (...a) => a;
const batGrid = o => grid(['타율', Sim.f3(Sim.avg(o.x))], ['홈런', o.x.HR], ['OPS', o.x.AB ? Sim.ops(o.x).toFixed(3).replace(/^0/, '') : '-'], ['타석', o.x.PA], ['삼진', o.x.K], ['인플레이 타율', Sim.f3((o.x.H - o.x.HR) / (o.x.AB - o.x.K - o.x.HR || 1))]);
const pitGrid = o => grid(['승-패', `${o.x.W}-${o.x.L}`], ['평균자책', o.x.O ? Sim.era(o.x).toFixed(2) : '-'], ['이닝', Sim.ip(o.x.O)], ['탈삼진', o.x.K], ['볼넷', o.x.BB], ['WHIP', o.x.O ? Sim.whip(o.x).toFixed(2) : '-']);
// 해마다 오는 일은 말을 돌려 가며 쓴다
const turn = (s, a) => a[(s.y + s.seed % 97) % a.length];
function card(s, m_) {
  const G = s.G, se = s.se, US = G.teams[0], m = m_ ?? se.m, WHO = known(s);
  { const c = Career.card(s, m); if (c) return c; }
  if (m === 0) { const c = Sim.POS.map(pos => G.ps[US.bat[pos]]).filter(o => o.x.PA > 60 && o.pos !== '포수').sort((a, b) => Sim.ops(a.x) - Sim.ops(b.x))[0]; if (!c) return card(s, 4); return {k: 'slump', id: c.id, who: '감독 ' + mgr(s), t: turn(s, [`“${c.n} 말인데요. 한 달 내내 이래요. 계속 쓸까요?”`, `“${jo(c.n, '이', '가')} 안 맞습니다. 연습 때는 괜찮은데 경기만 나가면 이래요.”`, `“${c.n} 타석이 돌아오면 벤치가 조용해져요. 손을 좀 써야겠습니다.”`, `“어제 ${jo(c.n, '이', '가')} 먼저 와서 빼 달라고 하더라고요. 어떻게 할까요?”`]), grid: batGrid(c), gt: `${c.pos} ${c.n}`, q: '어떻게 할까요?', o: [['keep', '계속 믿고 쓰죠'], ['farm', '2군에서 다시 만들어 오죠'], ['low', '타순만 뒤로 내리죠']]}; }
  if (m === 1 && !(se.fw >= 0 && G.ps[G.ids.fo] && G.ps[G.ids.fo].t === 0)) return card(s, 4);
  if (m === 1) { const o = G.ps[G.ids.fo]; return {k: 'foreign', id: o.id, who: '감독 ' + mgr(s), t: turn(s, [`“1선발이라고 데려온 외국인인데, 이 정도면 바꿔야 하지 않아요?”`, `“${o.n} 공이 처음 볼 때하고 달라요. 더 기다려야 합니까?”`, `“외국인 투수가 이렇게 던지면 불펜이 못 버팁니다. 결정해 주시죠.”`]), grid: pitGrid(o), gt: `외국인 투수 ${o.n}`, asks: 2, q: '어떻게 할까요?', o: [['wait', '조금만 더 기다려 보죠'], ['fix', '투수코치한테 맡겨 보죠'], ['swap', '다른 선수를 알아보죠']]}; }
  if (m === 2) {
    const c = G.ps[US.rp[0]]; return {k: 'pen', id: c.id, who: '투수코치', t: turn(s, [`“${jo(c.n, '이', '가')} 벌써 ${c.x.G}경기예요. 공이 조금씩 높아져요.”`, `“${c.n} 어깨에 얼음을 대는 시간이 길어졌어요. 벌써 ${c.x.G}경기 나갔고요.”`, `“불펜 전화가 울리면 ${jo(c.n, '이', '가')} 제일 먼저 일어나요. ${c.x.G}경기째예요. 말려야 할까요?”`]), grid: grid(['경기', c.x.G], ['세이브', c.x.SV], ['블론', c.x.BS], ['평균자책', Sim.era(c.x).toFixed(2)], ['이닝', Sim.ip(c.x.O)], ['탈삼진', c.x.K]), gt: `마무리 ${c.n}`, q: '어떻게 할까요?', o: [['care', '연투는 시키지 말죠'], ['push', '순위 싸움이니까 계속 가죠'], ['call', '2군에서 한 명 더 올리죠']]};
  }
  if (m === 3) {
    const a = TD().offers(s).slice(0, 3); if (!a.length) return null; const n = a => TD().brief(s, a);
    return {k: 'trade', of: a.map(({t, give, take}) => ({t, give, take})), who: '운영팀장 ' + CL().nm(s, 'ops'), t: (N => turn(s, [`“오늘이 트레이드 마감일이에요. 전화가 ${N} 통 왔어요.”`, `“마감까지 여섯 시간 남았어요. 제안이 ${N} 개 들어왔고요.”`, `“다들 밤새운 목소리예요. 전화 ${N} 통, 내용은 여기 적어 뒀어요.”`, `“점심 드시기 전에 봐 주세요. 마감 날이라 제안이 ${N} 개 왔어요.”`, `“마감일입니다. 받을 만한 제안만 추리니 ${N} 개예요.”`]))(['한', '두', '세'][a.length - 1]), q: `지금 ${Sim.rank(G)}위. 어떻게 할까요?`, o: [...a.map((x, i) => ['o' + i, `${G.names[x.t].split(' ')[0]}의 ${n(x.take)}`, `보낼 것: ${n(x.give)}`]), ['no', '우리 선수들로 갈게요']]};
  }
  if (m === 4) { const a = area(G, 0); return {k: 'area', who: '감독 ' + mgr(s), t: turn(s, ['“9월 전에 한 군데만 손보죠. 어디부터 할까요?”', '“남은 경기가 얼마 없습니다. 딱 한 군데만 고칩시다.”', '“코치들하고 밤새 얘기했는데 답이 셋이에요. 단장님이 골라 주시죠.”']), grid: grid(['팀 OPS', a.ops.toFixed(3).replace(/^0/, '')], ['선발 평균자책', a.sp.toFixed(2)], ['불펜 평균자책', a.rp.toFixed(2)], ['리그 OPS', a.L.ops.toFixed(3).replace(/^0/, '')], ['리그 선발', a.L.sp.toFixed(2)], ['리그 불펜', a.L.rp.toFixed(2)]), gt: '우리 팀과 리그 평균', q: '어디를 손볼까요?', o: [['ops', '타격코치를 바꿀게요'], ['sp', '선발을 여섯 명으로 돌릴게요'], ['rp', '2군 불펜 둘을 올릴게요']]}; }
  return Career.round(s);
}
// 도중에 옮겨 온 선수는 우리 팀에서 남긴 기록만 센다
function area(G, t) { const at = (p, k) => { let v = p.x[k] || 0; for (const q in p.tx || {}) if (+q !== p.t) v -= p.tx[q][k] || 0; return v; }, sum = (ids, k) => ids.reduce((a, i) => a + at(G.ps[i], k), 0), one = i => { const all = Object.values(G.ps).filter(p => p.t === i), b = all.filter(p => 'PA' in p.x).map(p => p.id), sp = all.filter(p => 'O' in p.x && p.x.GS > p.x.G / 2).map(p => p.id), rp = all.filter(p => 'O' in p.x && p.x.GS <= p.x.G / 2).map(p => p.id), X = {H: sum(b, 'H'), BB: sum(b, 'BB'), AB: sum(b, 'AB'), D: sum(b, 'D'), T: sum(b, 'T'), HR: sum(b, 'HR')}; return {ops: Sim.ops(X), sp: sum(sp, 'ER') * 27 / (sum(sp, 'O') || 1), rp: sum(rp, 'ER') * 27 / (sum(rp, 'O') || 1)}; }; const A = G.teams.map((_, i) => one(i)), av = k => A.reduce((a, x) => a + x[k], 0) / NT; return {...A[t], L: {ops: av('ops'), sp: av('sp'), rp: av('rp')}, all: A}; }
// 물어본다. 외국인 투수는 세 사람, 지명은 세 후보
const askList = s => F.say.map(x => [x[0], x[4], x[5]]);
function answer(s, k) { const x = F.say.find(q => q[0] === k); return [x[4], s.se.fw === x[1] ? x[2] : x[3]]; }
// 정한다. 결과는 남은 경기에 그대로 들어가고, 바로 생긴 일만 한두 문장으로 말한다
function decide(s, k) { const q = decide1(s, k); if (s.G) s.ho = TD().over(s, 0).length ? 1 : 0; return q; }
function decide1(s, k) {
  const G = s.G, se = s.se, c = se.card, US = G.teams[0], o = G.ps[c.id], up = (r, v, ks) => ks.forEach(q => r[q] += v), HK = ['k', 'b', 'p', 'h']; se.did[c.k] = k; se.card = null; s.cd[c.k] = s.y;
  // 결정을 미뤄 둔 사이에 그 선수가 팀을 떠났으면 없던 일이 된다
  if (!['ex', 'trade', 'draft', 'area'].includes(c.k)) for (const i of [c.id, c.two]) if (i && /\d/.test(i) && !(G.ps[i] && G.ps[i].t === 0)) return '그사이에 팀을 옮긴 선수라 결정할 일이 없어졌어요.';
  if (c.k === 'slump') {
    if (k === 'farm') { const pos = Sim.POS.find(p => US.bat[p] === c.id); out(G, c.id); se.back = {id: c.id, pos, d: G.day + 20}; up(o.r, .18, ['k', 'h']); return `${jo(o.n, '이', '가')} 짐을 싸서 2군으로 갔어요. 20경기 뒤에 다시 부르기로 했어요.`; }
    if (k === 'low') { up(o.r, .06, ['k', 'h']); return `${jo(o.n, '이', '가')} 8번으로 내려갔어요. 부담은 좀 덜었대요.`; }
    return o.r.h + o.r.k > -.2 ? `감독이 고개를 끄덕였어요. 다음 날 ${jo(o.n, '이', '가')} 2루타를 쳤어요.` : '감독이 한숨을 쉬었지만 그대로 쓰기로 했어요.';
  }
  if (c.k === 'foreign') {
    const w = se.fw; if (k === 'swap') { se.after = `${o.n}: ${F.truth[w]}`; TD().release(s, o.id, 0); TD().refill(s, 'P'); TD().patch(s, []); return `${o.n} 선수와 헤어졌어요. 스카우트팀장이 바로 다섯 명을 추려 왔어요.`; }
    if (k === 'wait') { if (w === 0) up(o.r, 1.25, HK); if (w === 1) se.fog = {id: o.id, gs: o.x.GS + 2}; return w === 0 ? '다음 등판에서 7이닝 1실점. 통역이 제일 좋아했어요.' : w === 1 ? '두 번 더 던지고 팔꿈치를 잡았어요. 올해는 끝이래요.' : '다음 등판도 비슷했어요. 주자만 나가면 맞아요.'; }
    if (w === 2) up(o.r, 1.35, HK); else if (w === 0) up(o.r, .5, HK); else up(o.r, -.3, HK); if (w === 1) se.fog = {id: o.id, gs: o.x.GS + 4};
    return w === 2 ? '글러브 위치를 바꿨더니 주자가 나가도 안 맞아요.' : w === 0 ? '폼은 그대로 두기로 했어요. 공에는 조금씩 익숙해지고 있어요.' : '폼을 바꿨는데 팔꿈치가 더 아프대요.';
  }
  if (c.k === 'hurt') return Career.hurt(s, c, k);
  if (c.k === 'pen') { if (k === 'care') return up(o.r, .25, HK), '마무리가 쉬는 날은 셋업맨이 9회를 맡아요.'; if (k === 'push') return up(o.r, -.55, HK), '감독이 좋아했어요. 투수코치는 말이 없었어요.'; const q = G.ps[US.rp[6]]; up(q.r, .7, HK); return `2군에서 ${jo(q.n, '을', '를')} 올렸어요. 첫날 직구가 151km까지 나왔어요.`; }
  if (c.k === 'trade') { const x = k !== 'no' && (c.of || TD().offers(s))[+k[1]], say = x && TD().make(s, x.t, x.give, x.take); return say ? `${say}. 새 선수들이 저녁 훈련부터 나왔어요.` : x ? '다시 전화하니 그쪽 생각이 바뀌었대요. 거래는 없던 일이 됐어요.' : '전화를 끊었어요. 선수단 단체방에 박수가 올라왔대요.'; }
  if (c.k === 'area') { const a = area(G, 0), gap = {ops: (a.L.ops - a.ops) / .03, sp: (a.sp - a.L.sp) / .4, rp: (a.rp - a.L.rp) / .5}[k], v = .12 + Math.max(0, Math.min(.35, gap * .14)); (k === 'ops' ? Object.values(US.bat) : k === 'sp' ? US.sp : US.rp).forEach(i => up(G.ps[i].r, v, HK)); return {ops: '새 타격코치가 첫날부터 배팅볼을 직접 던져요.', sp: '하루씩 더 쉬게 됐어요. 선발들이 반겼어요.', rp: '스물한 살 둘이 올라왔어요. 유니폼이 아직 커요.'}[k]; }
  if (c.k === 'draft') return Career.pick(s, k);
  return Career.decide(s, c, k);
}
// 늦게 드러나는 일
function tick(s) { const G = s.G, se = s.se; if (se.fout && G.day >= se.fout) { if (G.ps[G.ids.fo]) out(G, G.ids.fo); se.fout = 0; } }
// ── 올스타전 ── 두 리그가 7월에 만난다. 이긴 리그가 한국시리즈의 홈 이점을 가져간다
function allstar(s) {
  const G = s.G, q = HS().stars(s), side = k => { const a = q[k], pit = p => 'O' in p.x, by = pos => a.find(p => p.pos === pos), bat = {}, use = new Set(); for (const pos of Sim.POS) { const p = by(pos) || a.find(p => !pit(p) && !use.has(p.id)); bat[pos] = p.id; use.add(p.id); } const sp = a.filter(p => p.pos === '선발투수'), rp = a.filter(p => pit(p) && p.pos !== '선발투수'); return {bat, bench: a.filter(p => !pit(p) && !use.has(p.id)).map(p => p.id), sp: [sp[0].id], rp: [...rp, ...sp.slice(1)].map(p => p.id), w: 0, l: 0, d: 0, log: []}; };
  const ps = {}; for (const p of [...q.C, ...q.S]) ps[p.id] = {...p, x: Sim.zero('O' in p.x), u: undefined, u2: undefined, fl: undefined, dl: 0, r: {...p.r, ...(p.pos === '선발투수' ? {st: 6} : {})}}; const home = s.y % 2 ? 'S' : 'C', away = home === 'C' ? 'S' : 'C', g = Sim.game({world: 1, ps, teams: [side(home), side(away)], day: 0, env: G.env, park: [1, 1], names: []}, 0, 1, rng(G.seed + s.y * 997), {last: 40, sp: [0, 0]}), win = g.sc[1] > g.sc[0] ? home : away;
  s.as = {y: s.y, win, sc: g.sc, mi: q.mine.map(p => p.id)}; return {...s.as, mine: q.mine};
}
// ── 라이벌전 ──
const vs = (s, from = 0) => { const o = {}; for (const [d, t, , a, b] of s.G.teams[0].log) if (d >= from) { const q = o[t] = o[t] || [0, 0, 0]; q[a > b ? 0 : a < b ? 1 : 2]++; } return o; };
function derbyNews(s, from) { const G = s.G, o = vs(s, from), a = Object.entries(o).map(([t, q]) => ({t: +t, q, r: LG().rival(G.names[0], G.names[t])})).filter(x => x.r && x.r.v > 1 && x.q[0] + x.q[1] >= 3).sort((a, b) => b.r.v - a.r.v || Math.abs(b.q[0] - b.q[1]) - Math.abs(a.q[0] - a.q[1])); const x = a.find(x => !(s.se.dn || []).includes(x.t)) || a[0]; if (!x) return; (s.se.dn = s.se.dn || []).push(x.t); const c = G.names[x.t].split(' ')[0], [w, l, d] = x.q, n = w + l + d; s.se.paper.push([`${x.r.n}, ${c} 상대 ${w}승 ${l}패${d ? ` ${d}무` : ''}`, w > l ? [`${n}경기 모두 표가 일찍 끝났다.`, `원정 온 ${c} 팬들이 일찍 자리를 떴다.`, '이긴 날은 지하철역까지 응원가가 이어졌다.'][(s.se.m + x.t) % 3] : w < l ? [`${c} 팬들이 끝까지 남아 노래를 불렀다.`, '진 날은 구단 전화가 밤까지 울렸다.', '감독이 경기 뒤에 팬들 앞에서 고개를 숙였다.'][(s.se.m + x.t) % 3] : '한 경기씩 주고받았다.']); }
function derby(s) { const G = s.G, a = Object.entries(vs(s)).map(([t, q]) => ({t: +t, q, r: LG().rival(G.names[0], G.names[t])})).filter(x => x.r).sort((a, b) => b.r.v - a.r.v || a.t - b.t), e = a.reduce((v, x) => v + Math.sign(x.q[0] - x.q[1]) * [0, .4, 2.2, 1.6][x.r.v], 0); return {v: Math.max(-4, Math.min(4, Math.round(e * .7))), a: a.map(x => [G.names[x.t], x.r.n, ...x.q])}; }
// ── 퇴장과 말실수 ── 사람의 속이 밖으로 나오는 때
function ejected(s) {
  const G = s.G, se = s.se, a = (G.ej || []).filter(x => x[1] === 0 && G.ps[x[2]]); G.ej = []; if (a.length) { const p = G.ps[a[0][2]]; se.paper.push([`${p.n}, 판정에 항의하다 퇴장`, `심판 얼굴 앞까지 갔다. ${a.length > 1 ? `이달에만 ${a.length}번째 퇴장이다.` : '두 경기를 쉬었다.'}`]); s.tr = Math.max(0, s.tr - 1); }
  const r = rng(s.seed * 5 + s.y * 401 + se.m * 37 | 0), on = Object.values(G.ps).filter(p => p.t === 0 && !p.farm && !p.fx && !(se.talked || []).includes(p.id)), bad = on.filter(p => SO().of(p).press <= 34), good = on.filter(p => SO().of(p).press >= 67), L = se.ranks.at(-1) > 4;
  if (bad.length && r() < .16) { const p = bad[r() * bad.length | 0]; (se.talked = se.talked || []).push(p.id); se.paper.push([`${p.n}, 인터뷰 한마디에 시끌`, ['“벤치가 왜 그랬는지 저도 모르겠어요.” 홍보팀이 밤늦게까지 전화를 받았다.', '“관중이 많으면 좋고, 적으면 조용해서 좋죠.” 팬 게시판이 하루 종일 뜨거웠다.', '“그건 제 잘못은 아닌데요.” 다음 날 사과문이 올라왔다.'][r() * 3 | 0]]); s.tr = Math.max(0, s.tr - 1.5); }
  else if (good.length && L && r() < .3) { const p = good[r() * good.length | 0]; (se.talked = se.talked || []).push(p.id); se.paper.push([`${p.n}, 진 날에도 마이크 앞에`, ['“제가 쳤으면 이겼습니다. 내일 다시 오겠습니다.” 팬들이 박수를 보냈다.', '“오늘 오신 분들께 죄송하죠. 표값은 꼭 갚겠습니다.”'][r() * 2 | 0]]); s.tr = Math.min(100, s.tr + 1); }
}
// ── 가을야구 ── 리그마다 2위와 3위가 플레이오프(5판 3승), 이긴 팀이 1위와 챔피언십시리즈(7판 4승), 두 리그의 우승팀이 한국시리즈(7판 4승)
// 플레이오프는 2위가 3위보다, 챔피언십시리즈는 1위가 2위보다 세 경기 이상 앞섰으면 1승을 먼저 안고 시작한다
const STEP = ['플레이오프', '챔피언십시리즈', '한국시리즈'], lead3 = (G, a, b) => (G.teams[a].w - G.teams[b].w + G.teams[b].l - G.teams[a].l) / 2 >= 3 ? 1 : 0;
// 시리즈의 한 경기. c는 지금까지의 시리즈 {w: [위 팀, 아래 팀], k7: 승부가 난 경기 수, g: 점수, use: 우리 선발이 나온 경기}
function duel(s, q, c, how, r) {
  const G = s.G, keep = JSON.stringify(Object.fromEntries(Object.entries(G.ps).filter(([, p]) => p.t === q.hi || p.t === q.lo).map(([i, p]) => [i, p.x]))), log = [q.hi, q.lo].map(t => { const T = G.teams[t]; return [t, T.w, T.l, T.d, T.log.length, T.f]; }), HOME = q.n === 7 ? [1, 1, 0, 0, 0, 1, 1] : [1, 1, 0, 0, 1], us = q.hi === 0 ? 0 : q.lo === 0 ? 1 : -1, T = G.teams[0], n = c.g.length, hm = HOME[Math.min(c.k7, HOME.length - 1)] ? q.hi : q.lo, aw = hm === q.hi ? q.lo : q.hi, sv = us >= 0 ? T.sp.map(i => ({...G.ps[i].r})) : null, last = i => c.use[i] === undefined ? 99 : n - c.use[i];
  let mine = n % 4; if (us >= 0) { if (how === 'ace') { mine = [0, 1, 2].find(i => last(i) >= 3) ?? [0, 1, 2].sort((a, b) => last(b) - last(a))[0]; if (last(mine) < 4) for (const k of ['k', 'b', 'p', 'h']) G.ps[T.sp[mine]].r[k] -= last(mine) < 3 ? .5 : .22; } else if (how === 'keep') mine = [0, 1, 2, 3].sort((a, b) => last(b) - last(a) || a - b)[0]; if (how === 'pen') { mine = [0, 1, 2, 3].sort((a, b) => last(b) - last(a) || a - b)[0]; T.sp.forEach(i => G.ps[i].r.st -= 4); } c.use[mine] = n; }
  const o = t => t === 0 ? mine : n % 4, g = Sim.game(G, hm, aw, r, {sp: [o(aw), o(hm)], last: 15, big: 1}), sh = g.sc[hm === q.hi ? 1 : 0], sl = g.sc[hm === q.hi ? 0 : 1]; G.day += 2; if (sh > sl) c.w[0]++; else if (sl > sh) c.w[1]++; (s.ps.home = s.ps.home || []).push(hm); if (sh !== sl) c.k7++; c.g.push(us === 0 ? [sh, sl] : [sl, sh]);
  const x = JSON.parse(keep); for (const i in x) G.ps[i].x = x[i]; log.forEach(([t, w, l, d, k, f]) => { const Z = G.teams[t]; Z.f = f; Z.w = w; Z.l = l; Z.d = d; Z.log.length = k; }); if (sv) T.sp.forEach((i, k) => { G.ps[i].r = sv[k]; }); const need = (q.n + 1) / 2; return {g, hm, over: c.w[0] >= need ? q.hi : c.w[1] >= need ? q.lo : -1};
}
function series(s, q, salt) { const c = {w: [q.adv, 0], k7: 0, g: [], use: {}}, r = rng(s.seed ^ salt), d0 = s.G.day; for (let i = 0; i < 16; i++) { const z = duel(s, q, c, '', r); if (z.over >= 0) { s.G.day = d0; return {win: z.over, w: c.w, g: c.g}; } } s.G.day = d0; return {win: q.hi, w: c.w, g: c.g}; }
function autumn(s) { const G = s.G; if (!s.as || s.as.y !== s.y) allstar(s); const t = Sim.table(G).map(x => x.i), L = {}; for (const k of ['C', 'S']) L[k] = t.filter(i => LG().lg(G.names[i]) === k).slice(0, 3); s.ps = {t, L, st: 0, hist: [], win: {}, champ: null}; MD().autumn(s); roll(s); }
// st: 0·1 두 리그의 플레이오프, 2·3 챔피언십시리즈, 4 한국시리즈
function match(s) { const p = s.ps, G = s.G, k = p.st % 2 ? 'S' : 'C', L = p.L[k]; if (p.st < 2) return {k, hi: L[1], lo: L[2], n: 5, name: STEP[0], adv: lead3(G, L[1], L[2])}; if (p.st < 4) return {k, hi: L[0], lo: p.win[k], n: 7, name: STEP[1], adv: lead3(G, L[0], L[1])}; const h = s.as.win; return {k: '', hi: p.win[h], lo: p.win[h === 'C' ? 'S' : 'C'], n: 7, name: STEP[2], adv: 0}; }
const done = (s, q, r) => { const p = s.ps; Object.values(s.G.ps).forEach(z => { if (z.t === q.hi || z.t === q.lo) { delete z.u; delete z.u2; delete z.fl; } }); if (q.k) p.win[q.k] = r.win; else p.champ = r.win; p.hist.push([q.name, r.win, r.win === q.hi ? q.lo : q.hi, q.k, r.w]); p.st++; };
// 우리 차례가 올 때까지 다른 팀 경기를 치른다
function roll(s) { const p = s.ps; while (p.st < 5) { const q = match(s); if (q.hi === 0 || q.lo === 0) { p.now = {...q, op: q.hi === 0 ? q.lo : q.hi}; return; } done(s, q, series(s, q, 0x300 + p.st)); } p.now = null; }
// 우리 경기는 하루에 하나씩
function playoff(s, how) {
  const p = s.ps, q = p.now, c = p.live = p.live || {w: [q.adv, 0], k7: 0, g: [], use: {}}, d0 = s.G.day, z = duel(s, q, c, how, rng(s.seed ^ 0x700 + p.st * 13 + c.g.length * 7919)); s.G.day = d0 + 2; const G = s.G, us = z.hm === 0 ? 1 : 0, nm = i => i && G.ps[i] ? G.ps[i].n : ''; s.se.clips = s.se.clips.slice(-2); const sc = pickScene(s, z.g.ev)[0];
  p.today = {h: z.g.h, a: z.g.a, sc: z.g.sc, line: z.g.line, us, sp: z.g.sp.map(nm), W: nm(z.g.W), L: nm(z.g.L), SV: nm(z.g.SV), box: z.g.box, scene: sc, i: c.g.length, pb: z.g.pb, plays: scenes(z.g, 9)}; if (z.over < 0) return p.today; G.day = 144;
  done(s, q, {win: z.over, w: c.w}); p.last = {name: q.name, op: q.op, win: z.over === 0, g: c.g, scene: sc, plays: p.today.plays, n: q.n, hi: q.hi === 0, adv: q.adv}; p.live = null; roll(s); return p.last;
}
const yearOf = (s, id) => { const o = s.G.ps[id]; if (!o) return '1군 기록 없음'; return o.x.PA || o.x.O ? line(o) : '1군 기록 없음'; };
return {month(s) { begin(s); while (s.se.on) step(s); }, reel, begin, step, HURT, decide, askList, answer, allstar, derby, vs, autumn, playoff, yearOf, newSe, out, give, track, mgr, pitGrid, batGrid, line, lead, gap, area, tell, boxAt, boxDays, watched, CLIP, MONTH, ENDS, F, STEP, jo};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng, D, person, ours, remember}, typeof module !== 'undefined' ? require('./sim.js') : Sim);
if (typeof module !== 'undefined') { module.exports = Year; global.Career = require('./career.js'); }
