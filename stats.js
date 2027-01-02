// 기록을 읽기 쉽게: 최근 열 경기, 이달 요약, 리그 안 자리, 순위 막대. 규칙은 모르고 그리기만 한다
const Stats = (() => {
  // 최근 열 경기. 승은 찬 동그라미, 패는 빈 동그라미, 무는 줄. 색이 아니라 모양으로 가른다
  const form = T => { const g = T.w + T.l + T.d, f = (T.f || '').slice(-Math.min(10, g)); if (!f) return '';
    const n = c => f.split(c).length - 1, last = f.at(-1), run = f.length - f.replace(new RegExp(last + '+$'), '').length;
    const say = `최근 ${f.length}경기 ${n('W')}승 ${n('L')}패${n('D') ? ` ${n('D')}무` : ''}`, streak = last !== 'D' && run >= 2 ? `${run}연${last === 'W' ? '승' : '패'}` : '';
    const marks = [...f].map((c, i) => c === 'W' ? `<circle cx="${4 + i * 8}" cy="4" r="3" fill="currentColor"/>` : c === 'L' ? `<circle cx="${4 + i * 8}" cy="4" r="2.5" fill="none" stroke="currentColor"/>` : `<path d="M${1.5 + i * 8} 4h5" stroke="currentColor"/>`).join('');
    return `<span class="fm"><svg viewBox="0 0 ${f.length * 8} 8" width="${f.length * 8}" height="8" role="img" aria-label="${say}">${marks}</svg>${streak ? `<small>${streak}</small>` : ''}</span>`; };
  // 숫자 뒤에 깔리는 순위 막대. 1위가 가장 길다
  const rank = (r, n = 16) => `<span class="rk" style="--v:${(n + 1 - r) / n}">${r}위</span>`;
  // 이달 요약: 이달 성적, 순위와 지난달 대비, 가을야구 선까지
  const month = (s, cells) => { const G = s.G, T = G.teams[0], se = s.se, a = T.log.filter(x => x[0] >= se.from), w = a.filter(x => x[3] > x[4]).length, l = a.filter(x => x[3] < x[4]).length, d = a.length - w - l;
    const now = se.ranks.at(-1), was = se.ranks.at(-2), dv = was ? was - now : 0, k = Lg.lg(G.names[0]), t = Sim.table(G).filter(x => Lg.lg(G.names[x.i]) === k), me = t.find(x => x.i === 0), i = t.indexOf(me), gb = (x, y) => ((x.w - y.w + y.l - x.l) / 2);
    const gap = i <= 2 ? (t[3] ? ['4위와', gb(me, t[3])] : null) : ['3위와', gb(t[2], me)];
    return cells([['이달 성적', `${w}승 ${l}패${d ? ` ${d}무` : ''}`], ['리그 순위', `${now}위` + (was ? `<small class="dv">${dv > 0 ? `▲${dv} 올랐어요` : dv < 0 ? `▼${-dv} 내려갔어요` : '지난달과 같아요'}</small>` : '')], gap ? [gap[0], `${gap[1].toFixed(1)}경기` + `<small class="dv">${i <= 2 ? '앞서 있어요' : '뒤져 있어요'}</small>`] : ['가을야구', '3위 안']]); };
  // 규정을 채운 선수 가운데 몇 번째인지. 한 화면에 카드가 많아 하루에 한 번만 센다
  let memo = null;
  const place = (G, p) => { if (!G.day || p.t < 0) return ''; if (!memo || memo.G !== G || memo.d !== G.day) { const all = Object.values(G.ps).filter(q => q.t >= 0);
      memo = {G, d: G.day, b: all.filter(q => !('O' in q.x) && q.x.PA >= G.day * 3.1).sort((x, y) => Sim.ops(y.x) - Sim.ops(x.x)), p: all.filter(q => 'O' in q.x && q.x.O >= G.day * 3).sort((x, y) => Sim.era(x.x) - Sim.era(y.x))}; }
    const P = 'O' in p.x, a = P ? memo.p : memo.b, i = a.indexOf(p); if (i < 0) return P ? '' : p.x.PA >= 40 ? '<p class="dim">규정타석에 못 미쳐요.</p>' : '';
    return `<p class="dim">${P ? '규정이닝' : '규정타석'}을 채운 ${a.length}명 가운데 ${P ? '평균자책' : 'OPS'} <b>${i + 1}위</b></p>`; };
  // 그해의 값어치: WAR와 WPA
  let worth = null;
  const value = (G, p) => { if (!G.day || p.t < 0 || !(p.x.PA > 40 || p.x.O > 30)) return ''; const H = globalThis.__hist; if (!H) return ''; if (!worth || worth.G !== G || worth.d !== G.day) worth = {G, d: G.day, L: H.rate({G}).L}; const s1 = (v, n) => (v < 0 ? '-' : '') + Math.abs(v).toFixed(n), w = H.war(p, worth.L);
    return `<dl class="st two"><div><dt>WAR</dt><dd>${s1(w, 1)}</dd></div><div><dt>WPA</dt><dd>${p.x.WPA === undefined ? '-' : s1(p.x.WPA, 2)}</dd></div></dl>`; };
  // 불펜의 팔 상태
  const arm = (p, day) => { const t = Sim.tired(p, day), yes = p.u >= day - 1; return p.dl ? '부상' : t >= .45 ? '쉬어야 해요' : t >= .15 ? '무거워요' : yes ? '어제 던졌어요' : '쌩쌩해요'; };
  // 같은 값은 같은 순위
  const order = a => { let r = 0; return a.map((x, i) => (r = i && a[i - 1].v === x.v ? r : i + 1)); };
  return {form, rank, month, place, order, value, arm};
})();
