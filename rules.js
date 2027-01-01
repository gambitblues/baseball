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
const best = w => ['L', 'x', 'M'][w];
const right = (s, id) => { const d = s.deal[id], w = s.w[id]; return w === 1 ? !ours(d) : d === best(w); };
D.PEOPLE.forEach(p => { p.cL = p.costL; p.cM = p.costM; });
if (typeof module !== 'undefined') module.exports = {rng, person, fresh, look, offer, close, right, ours, used, open, D};
