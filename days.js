// 달력: 개막일, 경기가 있는 날, 가을야구 날짜, 비시즌의 주(docs/TIME.md)
const Days = (({rng}) => {
const WD = '일월화수목금토', ENDS = [28, 54, 78, 97, 122, 144], keep = new Map(), DAY = 864e5, utc = (y, m, d) => Date.UTC(y, m - 1, d), md = t => { const d = new Date(t); return [d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCDay()]; };
const say = t => { const [m, d, w] = md(t); return `${m}월 ${d}일 ${WD[w]}요일`; }, short = t => { const [m, d] = md(t); return `${m}월 ${d}일`; };
// 개막은 3월 25일에서 30일 사이. 금요일이 있으면 금요일, 없으면 화요일
function opening(y) { const a = [25, 26, 27, 28, 29, 30].map(d => utc(y, 3, d)); return a.find(t => md(t)[2] === 5) ?? a.find(t => md(t)[2] === 2); }
// 월요일은 쉰다. 달마다 남는 날은 비로 쉬거나, 7월에는 올스타 휴식기
function season(seed, y) {
  const k = seed + '|' + y; if (keep.has(k)) return keep.get(k); const r = rng(seed * 3 + y * 977 | 0), o = opening(y), from = [o, utc(y, 5, 1), utc(y, 6, 1), utc(y, 7, 1), utc(y, 8, 1), utc(y, 9, 1)], to = [utc(y, 4, 30), utc(y, 5, 31), utc(y, 6, 30), utc(y, 7, 31), utc(y, 8, 31), utc(y, 10, 20)], out = [];
  for (let m = 0; m < 6; m++) { const need = ENDS[m] - (m ? ENDS[m - 1] : 0); let a = []; for (let t = Math.max(from[m], out.length ? out.at(-1) + DAY : 0); t <= to[m]; t += DAY) if (md(t)[2] !== 1 || t === o) a.push(t); if (m === 3) a = a.filter(t => { const d = md(t)[1]; return d < 13 || d > 18; }); if (m === 5) a = a.slice(0, need + 4); while (a.length > need) a.splice(m || out.length ? r() * a.length | 0 : 1 + (r() * (a.length - 1) | 0), 1); for (let t = to[m] + DAY; a.length < need; t += DAY) if (md(t)[2] !== 1) a.push(t); a.sort((p, q) => p - q); out.push(...a); }
  if (keep.size > 6) keep.clear(); keep.set(k, out); return out;
}
// 올스타 휴식기 전까지 치르는 경기 수
const brk = s => season(s.seed, Y0 + s.y).filter(t => { const [m, d] = md(t); return m < 7 || m === 7 && d < 13; }).length;
const game = (s, d) => season(s.seed, Y0 + s.y)[Math.max(0, Math.min(143, d))];
// 시범경기 3월 8일~20일, 월요일은 쉰다
function spring(y) { const a = []; for (let d = 8; d <= 20; d++) { const t = utc(y, 3, d); if (md(t)[2] !== 1) a.push(t); } return a; }
// 가을야구. st 0·1 플레이오프, 2·3 챔피언십시리즈, 4 한국시리즈. i번째 경기
function fall(s, st, i) { const e = game(s, 143), base = e + DAY * [3, 3, 12, 12, 23][st]; return base + DAY * (i + (i >= 2 ? 1 : 0) + (i >= 5 ? 1 : 0)); }
const two = (a, b) => md(a)[0] === md(b)[0] ? `${short(a)}~${md(b)[1]}일` : `${short(a)}~${short(b)}`;
const week = (y, m, d) => { const a = utc(y, m, d); return two(a, a + 6 * DAY); };
// 지금이 언제인지
function label(s) {
  const y = Y0 + s.y; if (s.step === 'fcamp') return week(y - 1, 11, 1 + 7 * Math.min(2, s.cw ? s.cw.w : 0)); if (s.step === 'winter') return week(y - 1, 11, 22); if (s.step === 'office' || s.step === 'found') return week(y - 1, 11, 29); if (s.step === 'market' || s.step === 'event') { const w = Math.min(3, (8 - s.act) / 2 | 0); return week(y - 1, 12, 6 + 7 * w); } if (s.step === 'squad') return week(y, 1, 3); if (s.step === 'imports') return week(y, 1, 10); if (s.step === 'roster') return week(y, 1, 17);
  if (s.step === 'style' || s.step === 'camp') { const a = utc(y, 1, 25) + 7 * DAY * (s.cw ? Math.min(5, s.cw.w) : 0); return two(a, Math.min(a + 6 * DAY, utc(y, 3, 5))); } if (s.step === 'farm') return '3월 6일~7일'; if (s.step === 'exh') return short(spring(y)[Math.min(11, s.ex ? s.ex.i : 0)] ?? spring(y).at(-1));
  if (s.step === 'day') return short(game(s, s.se && s.se.watch && s.se.today ? s.se.today.d : s.G.day)); if (['month', 'card', 'told'].includes(s.step)) return short(game(s, s.G.day - 1)); if (s.step === 'fall') return s.ps && s.ps.now ? short(fall(s, s.ps.st, s.ps.live ? s.ps.live.g.length : 0)) : short(fall(s, 4, 6)); if (s.step === 'end') return '11월'; return '';
}
const year = s => Y0 + s.y - (['winter', 'office', 'found', 'fcamp'].includes(s.step) || ['market', 'event'].includes(s.step) ? 1 : 0);
return {brk, ENDS, opening, season, game, spring, fall, label, year, say, short, DAY};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng});
globalThis.__days = Days;
if (typeof module !== 'undefined') module.exports = Days;
