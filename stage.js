// 경기가 아닌 날의 장면: 1라운드 지명을 받은 아이, 영구결번을 받고 은퇴하는 선수. s.sh에 쌓인 것을 한 번만 보여 준다
const Stage = (() => {
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  let on = 0;
  const script = () => new Promise((ok, no) => { if (globalThis.Player3D?.Ceremony) return ok(); let e = document.querySelector('script[src="parks/players.min.js"]'); if (!e) { e = document.createElement('script'); e.src = 'parks/players.min.js'; document.head.append(e); } const t = setTimeout(no, 9000), f = () => { clearTimeout(t); globalThis.Player3D?.Ceremony ? ok() : no(); }; e.addEventListener('load', f); e.addEventListener('error', () => { clearTimeout(t); e.remove(); no(); }); });
  const image = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(undefined); i.src = src; });
  const first = p => `${p.sch ? p.sch + ' · ' : ''}${p.pos || ''}`;
  // 화면에 쓸 것만 추린다. 이미 떠난 사람이면 보여 주지 않는다
  function about(s, e) {
    const G = s.G, name = G.names[0], team = Face.letter(name), L = Lg.of(name), T = G.teams[0], ids = [...Object.values(T.bat || {}), ...(T.sp || [])];
    const mates = [...new Set(ids)].map(i => G.ps[i]).filter(p => p && p.t === 0 && p.id !== e.id && p.n !== e.n).slice(0, 8).map(p => ({name: p.n, no: p.no})), base = {kind: e.k, team, look: L.look, dome: !!L.dome, tone: '#' + ART.clubs[team][1], mates, seed: (s.seed % 97) + 3};
    if (e.k === 'pick') { const p = G.ps[e.id]; return p ? {...base, hero: {name: p.n, no: p.no}, small: `1라운드 전체 ${e.o}순위`, line: first(p)} : null; }
    return {...base, hero: {name: e.n, no: e.no}, small: `${e.no}번 영구결번`, line: e.l || ''};
  }
  async function play(m) {
    const box = document.createElement('div'); box.id = 'stage'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', `${m.small} ${m.hero.name}`);
    box.innerHTML = '<canvas width="960" height="540"></canvas><p><small></small><b></b><span></span></p><button type="button">건너뛰기</button>';
    const cap = box.querySelector('p'); cap.style.setProperty('--tone', m.tone); cap.children[0].textContent = m.small; cap.children[1].textContent = m.hero.name; cap.children[2].textContent = m.line;
    let d, raf = 0, end; const over = new Promise(ok => end = ok), c = box.querySelector('canvas').getContext('2d', {alpha: false}), b = box.querySelector('button'), back = document.activeElement;
    b.onclick = () => end(); box.onkeydown = e => { if (e.key === 'Escape') end(); if (e.key === 'Tab') { e.preventDefault(); b.focus(); } };
    try {
      const [, panorama] = await Promise.all([script(), m.dome ? undefined : image(`parks/skies/${m.look}.webp`)]);
      d = new Player3D.Ceremony({...m, panorama, caption: true}, ART, true); document.body.append(box); b.focus({preventScroll: true});
      let was = performance.now(); const tick = now => { try { d.step(Math.min(.05, (now - was) / 1000)); was = now; d.render(c); if (d.time > d.cue) cap.classList.add('on'); if (d.done) return end(); raf = requestAnimationFrame(tick); } catch (e) { end(); } }; raf = requestAnimationFrame(tick); await over;
    } catch (e) { /* 그릴 수 없는 기기에서는 글만 본다 */ } finally { cancelAnimationFrame(raf); d?.dispose(); box.remove(); back?.isConnected && back.focus({preventScroll: true}); }
  }
  async function check(s, save) {
    if (!s || !s.sh || !s.sh.length || on) return; const list = s.sh.slice(-2).map(e => about(s, e)).filter(Boolean); delete s.sh; if (save) save(); if (calm() || document.hidden) return;
    on = 1; try { for (const m of list) await play(m); } finally { on = 0; }
  }
  return {check, about, play};
})();
if (typeof module !== 'undefined') module.exports = Stage;
