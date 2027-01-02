// 단장실에서 밀어서 옆방으로, 다른 화면에서 옆으로 밀면 전 단계로. 손가락을 따라 종이가 넘어가고, 덜 밀면 되돌아온다. 게임 규칙은 모른다
const Turn = (() => {
  const WAY = {l: 'roster:1', r: 'fin', u: 'sched', d: 'org'}, BACK = {l: 'r', r: 'l', u: 'd', d: 'u'}, NAME = {l: '선수단', r: '재정', u: '일정', d: '조직도'};
  // 종이가 붙어 있는 변과 도는 쪽
  const EDGE = {l: ['left center', 'Y', -1], r: ['right center', 'Y', 1], u: ['center top', 'X', 1], d: ['center bottom', 'X', -1]};
  const $ = id => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const side = pg => Object.keys(WAY).find(k => WAY[k].split(':')[0] === pg.split(':')[0]);
  // 지금 화면에서 그쪽으로 밀면 어디로 가나
  const dest = (pg, w) => { if (pg === 'home') return WAY[w]; if (pg === '') return w === 'l' || w === 'r' ? go && go.home ? go.home() : 'home' : null; const k = /^roster:p/.test(pg) ? null : side(pg); if (k && BACK[k] === w) return 'home'; return (w === 'l' || w === 'r') && go && go.prev ? go.prev() : null; };
  let go = null, sheet = null, G = null;
  const drop = () => { if (sheet) sheet.remove(); sheet = null; };
  // 지금 화면을 한 장 베껴서 위에 덮는다
  function lift(w) {
    drop(); const main = document.querySelector('main'), box = main.getBoundingClientRect(), c = main.cloneNode(true), art = $('art'), ca = c.querySelector('#art'), st = getComputedStyle(art), park = $('park').getBoundingClientRect(), desk = $('desk');
    Object.assign(ca.style, {backgroundImage: st.backgroundImage, backgroundPosition: st.backgroundPosition, display: st.display, zIndex: st.zIndex}); c.querySelector('#park').style.height = park.height + 'px';
    c.inert = true; Object.assign(c.style, {position: 'absolute', left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', margin: 0, height: Math.max(box.height, innerHeight - box.top) + 'px'});
    sheet = document.createElement('div'); sheet.id = 'sheet'; sheet.setAttribute('aria-hidden', 'true'); sheet.dataset.w = w; const leaf = document.createElement('div'); leaf.className = 'leaf'; leaf.style.transformOrigin = EDGE[w][0]; leaf.append(c); const sh = document.createElement('i'); leaf.append(sh); sheet.append(leaf); document.body.append(sheet); c.querySelector('#desk').scrollTop = desk.scrollTop; return leaf;
  }
  const pose = (leaf, w, p) => { const [, ax, sg] = EDGE[w]; leaf.style.transform = `rotate${ax}(${(sg * p * 100).toFixed(2)}deg)${ax === 'Y' ? ` skewY(${(-sg * Math.sin(p * Math.PI) * 2.5).toFixed(2)}deg)` : ''}`; leaf.style.opacity = p > .85 ? (1 - p) / .15 : 1; leaf.lastChild.style.opacity = Math.min(1, p * 1.3); sheet.style.setProperty('--p', p); };
  let settle = null;                                     // 넘어가는 중에 또 밀면 지금 것을 바로 끝낸다
  function glide(leaf, w, from, to, end) { const done = () => { if (settle !== done) return; settle = null; end(); }; settle = done; const t0 = performance.now(), ms = Math.max(140, 460 * Math.abs(to - from)), mine = sheet; const f = t => { if (sheet !== mine) return; const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 2.4); pose(leaf, w, from + (to - from) * e); if (u < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); }
  // 단추로 넘길 때
  function play(w, to) { if (!go) return; if (calm()) return go.to(to, true); const leaf = lift(w); pose(leaf, w, 0); go.to(to, true); glide(leaf, w, 0, 1, drop); }
  // ── 전 단계로 ── 종이를 넘기지 않고 지금 화면만 손가락을 따라 밀린다. 손을 뗄 때까지 화면을 새로 그리지 않아서 긴 화면도 깨지지 않는다
  const body5 = () => [$('park'), $('desk')], isRoom = (pg, w) => { const k = /^roster:p/.test(pg) ? null : side(pg); return pg === 'home' || !!k && BACK[k] === w; };
  const push = (x, tall) => { document.documentElement.classList.toggle('sliding', x !== null); body5().forEach(e => { e.style.transform = x === null ? '' : `translate${tall ? 'Y' : 'X'}(${x.toFixed(1)}px)`; e.style.opacity = x === null ? '' : Math.max(.6, 1 - Math.abs(x) / innerWidth); }); };
  const ease5 = (from, o, done) => { const a = body5().map(e => e.animate([{transform: `translateX(${from}px)`, opacity: o}, {transform: 'none', opacity: 1}], {duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)'})); document.documentElement.classList.add('sliding'); a[0].onfinish = a[0].oncancel = () => { document.documentElement.classList.remove('sliding'); if (done) done(); }; };
  // ── 손가락 ──
  const atTop = () => scrollY <= 1 && $('desk').scrollTop <= 1, atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && $('desk').scrollTop + $('desk').clientHeight >= $('desk').scrollHeight - 2;
  // 옆으로 넘겨 보는 표 위에서는 표가 먼저 움직인다. 표가 맨 왼쪽이면 오른쪽으로 미는 것은 돌아가기다
  const alone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const slides = (e, w) => { for (let n = e; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) { if (w === 'r' ? n.scrollLeft > 1 : n.scrollLeft + n.clientWidth < n.scrollWidth - 2) return true; } return false; };
  function down(e) { G = null; if (settle) settle(); if (!go || sheet || e.touches.length > 1 || !go.ok() || e.target.closest('#run,input,textarea')) return; const t = e.touches[0]; G = {x: t.clientX, y: t.clientY, el: e.target, top: atTop(), end: atEnd(), side: t.clientX < 18, t: e.timeStamp};
    // 넘기는 동안 눌린 자리가 새로 그려지면 창까지 소식이 안 온다. 눌린 것에 직접 건다
    const q = e.target, off = () => { q.removeEventListener('touchmove', drag); q.removeEventListener('touchend', off); q.removeEventListener('touchcancel', stop); up(); }, stop = () => { if (G) { G.p = 0; G.d = 0; G.v = -1; } off(); }; q.addEventListener('touchmove', drag, {passive: false}); q.addEventListener('touchend', off); q.addEventListener('touchcancel', stop); }
  function drag(e) {
    if (!G) return; const t = e.touches[0], dx = t.clientX - G.x, dy = t.clientY - G.y;
    if (!G.w) { const far = Math.hypot(dx, dy); if (far < 10) return; const flat = Math.abs(dx) > Math.abs(dy) * 1.2, tall = Math.abs(dy) > Math.abs(dx) * 1.5 && far > 20; if (!flat && !tall && far < 40) return; const w = flat ? dx < 0 ? 'l' : 'r' : tall ? dy < 0 ? 'u' : 'd' : '', to = w && dest(go.at(), w);
      if (to === null || flat && (G.side && w === 'r' && !alone() || slides(G.el, w)) || w === 'u' && !G.end || w === 'd' && !G.top || e.touches.length > 1) { G = null; return; }
      G.w = w; G.from = go.at(); G.to = to; G.scroll = [scrollY, $('desk').scrollTop]; G.slide = 1; G.turn = isRoom(G.from, w); }
    if (e.cancelable) e.preventDefault(); const d = {l: -dx, r: dx, u: -dy, d: dy}[G.w], span = (G.w === 'l' || G.w === 'r' ? innerWidth : innerHeight * .6) * .8; G.p = Math.max(0, Math.min(1, (d - 12) / span)); if (G.slide && !calm()) push((G.w === 'l' || G.w === 'u' ? -1 : 1) * (G.turn ? Math.min(32, Math.max(0, d - 12) * .2) : Math.max(0, d - 12) * .5), G.w === 'u' || G.w === 'd'); G.v = (d - (G.d || 0)) / Math.max(1, e.timeStamp - (G.last || G.t)); G.d = d; G.last = e.timeStamp;
  }
  function up() {
    const g = G; G = null; if (!g || !g.w) return; const ms = Math.max(1, (g.last || g.t) - g.t), yes = g.v > -.15 && (g.p > .2 || g.d > 36 && g.d / ms > .22);
    // 방과 방 사이는 손을 뗀 뒤에 종이가 넘어간다. 손이 닿아 있는 동안 새 화면을 그리면 기기에 따라 빈 화면이 보인다
    if (g.slide && g.turn) { push(null); if (yes) play(g.w, g.to); return; }
    if (g.slide) { const x = (g.w === 'l' ? -1 : 1) * Math.max(0, g.d - 12) * .5; push(null); if (yes) go.to(g.to, true); if (!calm()) ease5(yes ? (g.w === 'l' ? 1 : -1) * 56 : x, yes ? .2 : .6); return; }
  }
  function init(o) { go = o; addEventListener('touchstart', down, {passive: true}); }
  return {stop: () => { if (settle) settle(); drop(); }, init, play, dest, side, WAY, BACK, NAME};
})();
if (typeof module !== 'undefined') module.exports = Turn;
