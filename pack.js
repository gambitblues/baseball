// 묶음 속 사진을 꺼내 주소를 바꿔 준다(tests/pack.cjs가 만든 파일)
(() => {
  const url = {}, P = /^photos\/(face|wear|emotion|game)\//, fix = e => { for (const k of ['href', 'src']) { const v = e.getAttribute && e.getAttribute(k); if (v && url[v]) e.setAttribute(k, url[v]); } };
  const all = () => document.querySelectorAll('image[href^="photos/"],img[src^="photos/"]').forEach(fix);
  new MutationObserver(L => { for (const m of L) { if (m.type === 'attributes') fix(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { fix(n); n.querySelectorAll('image,img').forEach(fix); } } }).observe(document, {childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'src']});
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', {...d, set(v) { d.set.call(this, url[v] || v); }});
  const load = async k => { for (let i = 0; i < 3; i++) try { const a = await (await fetch('pack/' + k + '.json')).json(); for (const [f, b] of a) { const s = atob(b), u = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) u[j] = s.charCodeAt(j); url[f] = URL.createObjectURL(new Blob([u], {type: 'image/webp'})); } all(); return; } catch (e) { await new Promise(r => setTimeout(r, 1500)); } };
  (async () => { for (const k of ["face","game1","game2","game3","game4","joy","anger","hurt"]) await load(k); })();
})();
