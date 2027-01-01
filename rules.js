// 화면과 상관없는 규칙만. 씨앗이 같으면 같은 겨울이 나온다.
const D = typeof module !== 'undefined' ? require('./data.js') : {PEOPLE, SRC, CLUBS};
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const person = id => D.PEOPLE.find(p => p.id === id);
function fresh(seed) {
  const r = rng(seed), w = {}; D.PEOPLE.forEach(p => w[p.id] = Math.floor(r() * 3));
  return {seed, w, act: 8, cash: 40, seen: {}, deal: {}, f: {}, step: 'owner', news: []};
}
const used = s => 8 - s.act;
const open = (s, p) => !s.deal[p.id];
function look(s, id, k, free) { (s.seen[id] = s.seen[id] || []).push(k); if (!free) spend(s); return person(id).s[k][s.w[id]]; }
function offer(s, id, how) {
  const p = person(id), cost = p[how === 'L' ? 'cL' : 'cM'];
  if (cost > s.cash) return null;
  const ok = how === 'L' || s.w[id] !== 0;
  s.deal[id] = ok ? how : 'no'; if (ok) s.cash -= cost;
  if (ok && id === 'dh' && how === 'L' && s.f.kid === 'yours') s.f.broke = 1;
  spend(s); return ok;
}
function spend(s) {
  s.act--;
  D.PEOPLE.forEach(p => { if (p.last && open(s, p) && used(s) >= p.last) { s.deal[p.id] = 'gone'; s.news.push(p.id); } });
}
function close(s) { D.PEOPLE.forEach(p => { if (open(s, p)) s.deal[p.id] = 'gone'; }); }
const ours = d => d === 'L' || d === 'M';
function gain(s) {
  let t = 0;
  D.PEOPLE.forEach(p => { const d = s.deal[p.id], w = s.w[p.id]; let v = d === 'L' ? p.v[w] : d === 'M' ? p.m[w] : 0; if (v < 0 && s.f.camp === 'care') v /= 2; t += v; });
  if (s.f.broke) t -= 2; if (s.f.camp === 'farm') t += 1; return t;
}
function season(s) {
  const r = rng(s.seed ^ 0x51ab), base = [61, 82, 71, 78, 74, 69, 76, 66, 72, 64];
  const p = base.map((b, i) => (i ? b + (r() - .5) * 8 : b + gain(s)) / 144), win = p.map(() => 0), path = [];
  for (let d = 0; d < 144; d++) {
    const k = d % 9, o = [0, ...[...Array(9)].map((_, i) => (i + k) % 9 + 1)];
    for (let i = 0; i < 5; i++) { const a = o[i], b = o[9 - i], x = p[a] * (1 - p[b]), y = p[b] * (1 - p[a]); win[r() < x / (x + y) ? a : b]++; }
    path.push(1 + win.filter((v, i) => i && v > win[0]).length);
  }
  return {win, path, rank: path[143]};
}
const best = w => ['L', 'x', 'M'][w];
const right = (s, id) => { const d = s.deal[id], w = s.w[id]; return w === 1 ? !ours(d) : d === best(w); };
function nights(s) {
  const score = p => (ours(s.deal[p.id]) ? 10 : s.deal[p.id] === 'no' ? 8 : 0) + (s.seen[p.id] || []).length * 2 + p.v[0] / 10;
  return [...D.PEOPLE].sort((a, b) => score(b) - score(a)).slice(0, 3).map(p => p.id);
}
const nightText = (s, id) => { const p = person(id), d = s.deal[id], w = s.w[id]; return d === 'L' ? p.ours[w] : d === 'M' ? (w === 2 ? p.mid : p.mid1 || p.ours[1]) : p.away[w]; };
const nightClip = (s, id) => { const c = person(id).clip, d = s.deal[id], w = s.w[id]; return (d === 'L' ? c.L[w] : d === 'M' ? (w === 2 ? c.M : p1(c, id)) : c.A[w]) || null; };
const p1 = (c, id) => person(id).mid1 ? 0 : c.L[1];
D.PEOPLE.forEach(p => { p.cL = p.costL; p.cM = p.costM; });
if (typeof module !== 'undefined') module.exports = {rng, person, fresh, look, offer, close, gain, season, nights, nightText, nightClip, right, ours, used, open, D};
