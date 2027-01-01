// 화면과 상관없는 규칙만. 씨앗이 같으면 같은 겨울이 나온다.
const D = typeof module !== 'undefined' ? require('./data.js') : {SRC, CLUBS};
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const person = (s, id) => s.mk.find(p => p.id === id) || s.old.find(p => p.id === id);
function fresh(seed) { return {seed, w: {}, mk: [], y: 0, act: 8, cash: 40, cap: 40, seen: {}, deal: {}, f: {}, step: 'offers', news: [], old: [], mem: [], rel: {}, ct: {}, tr: 55, hb: {ask: 0, sign: 0, kid: 0, cold: 0, warm: 0, bold: 0}, log: [], cast: [], cd: {}}; }
const remember = (s, id, k, t, v = 0) => { s.mem.push({y: s.y, id, k, t}); s.rel[id] = (s.rel[id] || 0) + v; };
const used = s => 8 - s.act;
const open = (s, p) => !s.deal[p.id];
function look(s, id, k, free) { (s.seen[id] = s.seen[id] || []).push(k); s.hb.ask++; if (!free) spend(s); return person(s, id).s[k][s.w[id]]; }
function offer(s, id, how, free) {
  const p = person(s, id), cost = p[how === 'L' ? 'cL' : 'cM'];
  if (cost > s.cash) return null;
  const pull = globalThis.__rec && s.G ? globalThis.__rec.pull(s, s.G.names[0]) * .8 : 0, like = s.rel[id] || 0, ok = like > -2 - pull && (how === 'L' || s.w[id] !== 0 || like + pull >= 2);
  s.deal[id] = ok ? how : 'no'; if (ok) { s.cash -= cost; s.ct[id] = {a: cost, y: how === 'L' ? p.yL : p.yM}; s.hb.sign++; }
  if (!free) spend(s); return ok;
}
function spend(s) {
  s.act--;
  s.mk.forEach(p => { if (p.last && open(s, p) && used(s) >= p.last) { s.deal[p.id] = 'gone'; s.news.push(p.id); } });
}
function close(s) { s.mk.forEach(p => { if (open(s, p)) s.deal[p.id] = 'gone'; }); }
const ours = d => d === 'L' || d === 'M';
const best = w => ['L', 'x', 'M'][w];
const right = (s, id) => { const d = s.deal[id], w = s.w[id]; return w === 1 ? !ours(d) : d === best(w); };
if (typeof module !== 'undefined') module.exports = {remember, rng, person, fresh, look, offer, close, right, ours, used, open, D};
