// 문자중계. 경기는 이미 끝나 있고, 타석마다 남긴 기록(s.se.today.pb)을 한 줄씩 들려준다. 큰 장면에서는 중계 화면이 나온다
const Live = (() => {
  const OUTF = {좌익수: '왼쪽', 중견수: '가운데', 우익수: '오른쪽'}, GAP = {좌익수: '왼쪽 담장까지 구르는', 중견수: '좌중간을 가르는', 우익수: '오른쪽 선상에 떨어지는', '1루수': '1루 선상을 타고 흐르는', '2루수': '우중간을 가르는', 유격수: '좌중간을 가르는', '3루수': '3루 선상을 뚫는'};
  const single = (pos, u) => OUTF[pos] ? pos + (u < .7 ? ' 앞 안타' : ' 앞에 떨어지는 안타') : u < .2 ? `${pos} 쪽 내야안타` : {'1루수': '1루수 옆을 뚫는 안타', '2루수': u < .6 ? '1루와 2루 사이를 빠지는 안타' : '2루수 옆을 지나는 안타', 유격수: u < .6 ? '유격수 옆을 지나는 안타' : '3루와 유격수 사이를 빠지는 안타', '3루수': '3루수 옆을 뚫는 안타'}[pos] || '안타';
  const watching = s => !!s && (s.step === 'day' ? s.se && s.se.watch : s.step === 'fall' ? s.ps && s.ps.watch : 0), game = s => s.step === 'fall' ? s.ps.today : s.se.today;
  const nm = (s, id) => id && s.G.ps[id] ? s.G.ps[id].n : '', tm = (s, i) => Lg.show(Lg.city(s.G.names[i])), rows = q => q.pb.map((x, i) => ({x, i})), J = (w, a, b) => Year.jo(w, a, b);
  // 홈에 들어온 사람: 앞선 주자부터
  const home = (x, n) => [x[4] && x[4][2], x[4] && x[4][1], x[4] && x[4][0], x[5]].filter(Boolean).slice(0, n);
  // 한 줄: {i, head, t 글, c 해설, big 점수가 남, sc, wp 우리 확률}
  function script(s, q) {
    const us = q.us, T = [q.a, q.h], out = [], used = {}, cast = {}, hits = {}, hrs = {}, zero = {}, seed = (q.d || q.i || 0) * 7 + s.y; let sa = 0, sh = 0, wp = .5, inn = 0, half = -1, runs0 = 0, seen = 0;
    const say = (k, a) => { const n = used[k] = (used[k] || 0) + 1; return n > a.length ? '' : a[(n - 1 + seed) % a.length]; };
    let i = 0, thrown = 0; const turn = (n, t) => { if (n === inn && t === half) return; inn = n; half = t; runs0 = t ? sh : sa; seen = 0; thrown = 0; const gap = us ? sh - sa : sa - sh; out.push({i, head: `${n}회${t ? '말' : '초'}, ${tm(s, T[t])} 공격`, c: n >= 9 && Math.abs(gap) <= 1 ? (gap ? say('last', [`한 점 차예요. 마지막까지 알 수 없어요.`, '한 점이면 돼요.', '여기서 경기가 갈려요.']) : say('tie9', ['아직 동점이에요.', '점수가 나는 순간 끝날 수도 있어요.'])) : ''}); };
    rows(q).forEach(z0 => { const x = z0.x; i = z0.i;
      const [k, n, t, o0, b0, id, pit, pos] = x; if (k === 'pc') { turn(n, 1 - t); cast[id] = 0; const f = T[t]; out.push({i, pc: 1, t: `${tm(s, f)} 투수 교체. ${J(nm(s, pit), '이', '가')} 내려가고 <b>${nm(s, id)}</b> 등판`, c: pos >= .3 ? say('tw', ['며칠 사이에 많이 던진 투수예요. 공에 힘이 남아 있을까요?', '어깨가 무거울 거예요. 요즘 자주 나왔거든요.', '쉬지 못하고 또 올라왔어요.']) : ''}); return; }
      turn(n, t); seen++; const [, , , , , , , , o1, b1, na, nh, w2] = x, d = na + nh - sa - sh, mine = T[t] === 0, who = `<b>${nm(s, id)}</b>`, in_ = home(x, d).filter(z => z !== id || k === 'hr'), D = (us ? w2 : 1 - w2) - wp, g0 = us ? sh - sa : sa - sh, g1 = us ? nh - na : na - nh; let u = '', c = ''; const [B, K, N] = [x[14] || 0, x[15] || 0, x[16] || 0], sd = (q.d ?? 0) * 131 + q.h, lk = Shape.look(sd, i), pre = N === 1 ? '초구에 ' : N >= 8 ? `${N}구까지 가서 ` : B === 3 && K === 2 ? '풀카운트에서 ' : B === 3 && k !== 'bb' ? '3볼에서 ' : ''; if (N) { cast[pit] = (cast[pit] || 0) + N; thrown += N; }
      if (k === 'bb') u = `${who} ${pre}볼넷`; else if (k === 'hb') u = `${who} 몸에 맞는 공`; else if (k === 'k') u = `${who} ${N >= 8 || B === 3 ? pre : ''}${lk ? '루킹 삼진' : '헛스윙 삼진'}`;
      else if (k === 'hr') { hrs[id] = (hrs[id] || 0) + 1; hits[id] = (hits[id] || 0) + 1; u = `${who} ${pre}${Shape.over(sd, i)} 넘기는 ${['', '솔로 홈런', '투런 홈런', '스리런 홈런', '만루 홈런'][d] || '홈런'}`; }
      else if (k === '1b') { hits[id] = (hits[id] || 0) + 1; u = `${who} ${pre}${single(pos, Shape.mixed(sd + 7, i))}`; }
      else if (k === '2b' || k === '3b') { hits[id] = (hits[id] || 0) + 1; u = `${who} ${pre}${GAP[pos]} ${k[0]}루타`; }
      else if (k === 'e') u = `${who} ${pos} ${nm(s, x[13])}의 실책으로 나가요`; else if (k === 'dp') u = `${who} ${pos} 앞 땅볼, 병살타`;
      else if (k === 'sb') u = `${who} 2루 도루 성공`; else if (k === 'cs') u = `${who} 2루에서 잡혀요`;
      else if (k === 'fo') u = `${who} ${pre}${d ? pos + ' 쪽 희생플라이' : pos + ' 뜬공'}`; else u = `${who} ${pre}${pos} 땅볼`;
      u += '.'; if (d && k !== 'hr') u += ` ${in_.length ? in_.map(z => nm(s, z)).join(', ') + ' 홈인.' : '주자 홈인.'}`;
      // 해설은 말할 거리가 있을 때만
      const three = b => b && b.every(Boolean);
      if (d && g0 < 0 && g1 > 0) c = say('up', ['경기를 뒤집었어요!', '역전이에요!', '순식간에 뒤집었어요.']); else if (d && g0 > 0 && g1 < 0) c = say('dn', ['역전을 허용했어요.', '리드가 사라졌어요.', '뼈아픈 역전이에요.']); else if (d && !g0 && g1 > 0) c = say('go', ['우리가 앞서 나가요.', '먼저 달아나요.', '귀한 점수예요.']); else if (d && !g0 && g1 < 0) c = say('gd', ['먼저 끌려가요.', '상대가 앞서 나가요.', '한발 뒤처졌어요.']); else if (d && g1 === 0) c = say('eq', ['다시 동점이에요.', '처음부터 다시예요.', '균형이 맞춰졌어요.']);
      else if (hrs[id] === 2 && k === 'hr') c = '오늘만 두 번째 홈런이에요.'; else if (/^[123]b$/.test(k) && hits[id] === 3) c = '오늘 세 번째 안타예요. 방망이가 뜨거워요.';
      else if (d >= 3) c = mine ? say('big', ['한꺼번에 점수가 났어요.', '승부의 추가 기울어요.']) : say('big2', ['한 번에 너무 많이 줬어요.', '투수를 바꿀 때가 늦었을까요?']);
      else if (o1 === 3 && (b0 || []).filter(Boolean).length >= 2 && !d) c = mine ? say('left', ['주자를 두고 물러나요. 아쉬워요.', '한 방이 안 나오네요.', '기회를 살리지 못했어요.']) : say('esc', ['위기를 넘겼어요!', '잘 버텼어요.', '큰 고비를 막아 냈어요.']);
      else if (three(b1) && !three(b0) && o1 < 3) c = mine ? say('full', ['만루예요. 외야로만 보내도 한 점이에요.', '주자가 꽉 찼어요.', '오늘 가장 큰 기회예요.']) : say('full2', ['만루예요. 여기서 끊어야 해요.', '던질 곳이 없어졌어요.', '땅볼 하나면 되는데요.']);
      else if (o1 === 3 && seen === 3 && !(b0 || []).some(Boolean)) c = thrown <= 9 ? say('quick', [`공 ${thrown}개로 끝냈어요.`, `공 ${thrown}개면 충분했어요.`]) : say('three', ['세 타자로 끝냈어요.', '삼자범퇴예요.', '깔끔한 이닝이에요.']);
      else if (k === 'k' && !lk && (i + seed) % 3 === 0 && s.G.ps[pit]) { const P = s.G.ps[pit], z = Found.thrown(P, Y0 + s.y, [s.y, q.d ?? q.i, i].join(':'), true), v = Found.pitches(P, Y0 + s.y).find(y => y.k === z); if (v) c = `${v.n} ${v.v}km에 방망이가 헛돌았어요.`; }
      else if (Math.abs(D) >= .11) c = D > 0 ? say('good', ['흐름이 우리 쪽으로 와요.', '이런 게 쌓이면 이겨요.', '더그아웃이 들썩여요.']) : say('bad', ['조금씩 밀리고 있어요.', '감독이 팔짱을 꼈어요.', '응원석이 조용해졌어요.']);
      if (o1 === 3) { const p = pit, r = (t ? nh : na) - runs0, z = zero[1 - t] = zero[1 - t] || {p: 0, n: 0, r: 0}; if (z.p !== p) Object.assign(z, {p, n: 0, r: 0}); z.n++; z.r += r; if (!c && z.n >= 5 && !z.r) c = say('zero' + t, [`${nm(s, p)}, ${z.n}이닝 동안 한 점도 안 줬어요.`]); }
      wp = us ? w2 : 1 - w2; sa = na; sh = nh; out.push({i, t: u, c, big: d > 0, good: d > 0 && mine, sc: [na, nh], wp, o: o1, b: b1, n, h: t, pit: nm(s, pit), np: cast[pit] || 0});
    });
    return out;
  }
  // ── 화면 ──
  const DIA = '<svg viewBox="0 0 44 34" width="44" height="34" aria-hidden="true">' + [[33, 20], [22, 9], [11, 20]].map(([x, y], i) => `<path data-b="${i}" d="M${x} ${y - 7}l7 7-7 7-7-7Z"/>`).join('') + '</svg>';
  const html = s => { const q = game(s), N = i => `<span class="lt">${Lg.show(Lg.city(s.G.names[i])).split(' ').at(-1)}</span>`;
    return `<h2 tabindex="-1" class="lvh">${s.step === 'fall' ? '가을야구' : Days.say(Days.game(s, q.d))}</h2><div class="lv"><div class="lvb">${N(q.a)}<b id="lva">0</b><span id="lvi">1회초</span><b id="lvh">0</b>${N(q.h)}</div><div class="lvs"><span id="lvo"></span>${DIA}<span id="lvw"></span></div><div id="lvp"></div><div id="lvr"></div></div><div class="tabs">${[['1', '보통'], ['2', '빠르게'], ['0', '멈춤']].map(([k, t]) => `<button type="button" data-lv="${k}" aria-pressed="${String(speed) === k}">${t}</button>`).join('')}</div><button class="go main" data-a="dy:x"><span id="lve">결과 바로 보기</span></button><ol id="lvf" role="log" aria-label="문자중계"></ol>`; };
  let speed = 1, key = '', pos = 0, timer = 0, L = [], shown = new Set(), held = new Set(), S = null, busy = false;
  const $ = id => document.getElementById(id);
  const board = x => { if (!x || !x.sc) return; $('lva').textContent = x.sc[0]; $('lvh').textContent = x.sc[1]; $('lvi').textContent = `${x.n}회${x.h ? '말' : '초'}`; const o = x.o === 3 ? 0 : x.o; $('lvo').textContent = `${o}아웃`; document.querySelectorAll('.lvs [data-b]').forEach((e, i) => e.classList.toggle('on', x.o < 3 && !!(x.b && x.b[i]))); $('lvp').textContent = `투수 ${x.pit}, ${x.np}구`; const e = x.o === 3 ? [0, null] : [x.o, x.b]; $('lvr').textContent = `${x.o === 3 ? '다음 공격' : '이 이닝'} 득점 확률 ${Math.round(__we.score(...e) * 100)}%, 기대 득점 ${__we.runs(...e).toFixed(1)}점`; $('lvw').textContent = `이길 확률 ${Math.round(x.wp * 100)}%`; };
  const item = x => { const li = document.createElement('li'); if (x.head) { li.className = 'hd'; li.innerHTML = `<b>${Lg.show(x.head)}</b>${x.c ? `<em>${x.c}</em>` : ''}`; } else { li.className = (x.big ? x.good ? 'up' : 'dn' : '') + (x.pc ? ' chg' : ''); li.innerHTML = `<span>${Lg.show(x.t)}${x.big ? ` <b class="s">${x.sc[0]}-${x.sc[1]}</b>` : ''}</span>${x.c ? `<em>${x.c}</em>` : ''}`; } return li; };
  const add = x => { const f = $('lvf'); if (!f) return; f.prepend(item(x)); board(x); };
  const tease = (x, q) => { const f = $('lvf'), r = q.pb[x.i]; if (!f || !r) return; const on = (r[4] || []).map((b, i) => b ? i + 1 : 0).filter(Boolean), li = document.createElement('li'), st = on.length === 3 ? '만루' : on.length ? on.map(b => b + '루').join(', ') : '주자 없음', run = r[0] === 'sb' || r[0] === 'cs'; li.className = 'key'; li.innerHTML = `<b>${r[1]}회${r[2] ? '말' : '초'} ${['무사', '1사', '2사'][r[3]]} ${st}</b><span>${run ? '주자가 리드를 길게 잡아요.' : `타석에 ${nm(S, r[5])}, 마운드에 ${nm(S, r[6])}.`}</span>`; f.prepend(li); };
  const over = () => { const e = $('lve'); if (e) e.textContent = '경기 결과 보기'; $('live').textContent = '경기가 끝났어요.'; };
  function tick() {
    clearTimeout(timer); if (!speed || busy || !S || !$('lvf')) return; const q = game(S), x = L[pos];
    // 이 타석이 큰 장면이면 글보다 화면이 먼저다
    const P5 = S.step === 'day' ? Year.watched(q) : q.plays || [], end = !x, j = P5.findIndex((e, i) => !shown.has(i) && (end || e.i === x.i && !x.head && !['sp', 'sv'].includes(e.t)));
    // 누가 나올지만 먼저 알리고 한 박자 쉰다
    if (j >= 0 && !end && !held.has(j)) { held.add(j); tease(x, q); timer = setTimeout(tick, speed === 2 ? 500 : 1500); return; }
    if (j >= 0) { const k5 = document.querySelector('#lvf .key'); if (k5) k5.remove(); shown.add(j); busy = true; if (!Broadcast.solo(S, j, () => { busy = false; tick(); })) busy = false; else return; return tick(); }
    if (end) return over(); add(x); pos++; const wait = (x.head ? 900 : 1250) + (x.c ? 900 : 0) + (x.big ? 500 : 0); timer = setTimeout(tick, speed === 2 ? wait * .3 : wait);
  }
  // 화면을 새로 그릴 때마다: 보던 데까지 채우고 이어서 간다
  function sync(s, page) {
    clearTimeout(timer); if (!watching(s) || page || !$('lvf')) { if (busy) { busy = false; Broadcast.solo(null); } S = null; return; }
    S = s; const q = game(s), k = s.seed + ':' + s.y + ':' + (s.step === 'fall' ? 'f' + s.ps.hist.length + ':' + q.i : q.d); if (k !== key) { key = k; pos = 0; shown = new Set(); held = new Set(); L = script(s, q); }
    for (let i = 0; i < pos; i++) add(L[i]); if (busy) { busy = false; } timer = setTimeout(tick, pos ? 300 : 700);
  }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lv]'); if (!b) return; speed = +b.dataset.lv; document.querySelectorAll('[data-lv]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (speed) tick(); else clearTimeout(timer); });
  // ── 끝난 뒤 ── 이길 확률의 흐름과 가장 크게 보탠 선수
  const heroes = q => { const w = {}; let b = .5; for (const x of q.pb || []) { if (x.length < 13) continue; const d = (x[2] ? 1 : -1) * (x[12] - b); b = x[12]; w[x[5]] = (w[x[5]] || 0) + d; const o = x[0] === 'e' ? x[13] : x[6]; w[o] = (w[o] || 0) - d; } return Object.entries(w).sort((a, b) => b[1] - a[1]); };
  const sign = v => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(2).replace(/^0/, '');
  const flow = (s, q) => { const a = (q.pb || []).filter(x => x.length > 12); if (!a.length) return ''; const W = 340, H = 96, v = [.5, ...a.map(x => q.us ? x[12] : 1 - x[12])], X = i => i / (v.length - 1) * W, Y = p => 6 + (1 - p) * (H - 12), top = heroes(q).filter(([id]) => s.G.ps[id]), best = top.slice(0, 3), inn = a.map((x, i) => [x[1], i + 1]).filter((x, i, z) => !i || z[i - 1][0] !== x[0]);
    return `<details class="bs"><summary>이길 확률의 흐름</summary><figure class="wp"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="우리 팀이 이길 확률. 가장 낮을 때 ${Math.round(Math.min(...v) * 100)}%, 가장 높을 때 ${Math.round(Math.max(...v) * 100)}%"><path class="mid" d="M0 ${Y(.5)}H${W}"/><polyline points="${v.map((p, i) => X(i).toFixed(1) + ',' + Y(p).toFixed(1)).join(' ')}"/></svg><div class="inn" aria-hidden="true">${inn.filter(x => x[0] % 3 === 1).map(x => `<span style="${x[1] / v.length > .8 ? 'right:' + (100 - X(x[1]) / W * 100).toFixed(1) : 'left:' + (X(x[1]) / W * 100).toFixed(1)}%">${x[0]}회</span>`).join('')}</div></figure><p class="dim">위로 갈수록 우리가 이길 확률이 높아요. 가운데 선이 반반이에요.</p>` + `<h3>승부를 움직인 선수</h3>${best.map(([id, w]) => `<p><b>${nm(s, id)}</b> ${tm(s, s.G.ps[id].t)}, WPA ${sign(w)}</p>`).join('')}</details>`; };
  return {watching, script, html, sync, flow, heroes, sign, reset: () => { key = ''; }};
})();
globalThis.__live = Live;
if (typeof module !== 'undefined') module.exports = Live;
