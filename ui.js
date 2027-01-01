{
const $ = id => document.getElementById(id), KEY = 'winter20-v5', GAP = navigator.webdriver ? 20 : 250;
let s = null, sel = null, fresh1 = null, sure = false, last = 0;
const LOOK = {dg:['#c98f68','#2a2320',2],jh:['#e3b48d','#1f1b1a',0],dh:['#d9a47a','#3b2a20',1],mg:['#c48a62','#171412',3],so:['#d39d75','#4a3428',2],mj:['#ecc3a0','#2b211c',0],ga:['#e6b892','#1b1817',1],ow:['#dbab86','#c9c9c4',4],cd:['#cf9a73','#8d8d89',2],pc:['#c98f68','#4b4b49',0],st:['#d8a780','#3a3a38',4],gm:['#e0b18c','#2b2826',4],o1:['#e6b892','#3b2a20',4],o2:['#cf9a73','#2b2826',4],o3:['#b97f57','#6b6b67',4],o4:['#e0b18c','#d8d8d3',4],o5:['#ecc3a0','#171412',4],o6:['#c48a62','#8d8d89',4],o7:['#ecc3a0','#2b211c',4],o8:['#d8a780','#e3e3de',4],o9:['#e3b48d','#4a3428',4]};
const SKIN = ['#e3b48d', '#d9a47a', '#c98f68', '#ecc3a0', '#c48a62', '#d39d75'], HAIR = ['#2a2320', '#1f1b1a', '#3b2a20', '#171412', '#4a3428'];
const lookOf = k => { if (LOOK[k]) return LOOK[k]; let n = 7; for (const c of String(k)) n = n * 31 + c.charCodeAt(0) >>> 0; return [SKIN[n % 6], HAIR[(n >> 4) % 5], (n >> 7) % 4]; };
function face(k) {
  const [c, h, t] = lookOf(k), cap = t !== 4;
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 80Q10 58 32 56H48Q70 58 72 80Z" fill="${cap ? '#fff' : '#3d3e3f'}"/><path d="M33 48h14v12q-7 7-14 0z" fill="${c}"/><path d="M33 52q7 7 14 0v4q-7 5-14 0z" fill="#000" opacity=".16"/><path d="M21 30Q21 56 40 57 59 56 59 30Z" fill="${c}"/><path d="M20 34q-1-20 20-20t20 20l-4 8-1-10H25l-1 10z" fill="${h}"/>${cap ? '<path d="M19 30Q19 9 40 9t21 21Z" fill="#545556"/><path d="M17 29q23-8 46 0v5q-23-7-46 0z" fill="#3d3e3f"/><path d="M37 14h6l3 11H34z" fill="#dcd1b7"/>' : ''}<g fill="#1b1d1a"><circle cx="32" cy="39" r="2.1"/><circle cx="48" cy="39" r="2.1"/></g><path d="M28 34.5h8M44 34.5h8" stroke="${h}" stroke-width="2.2"/><path d="${t === 3 ? 'M35 49h10' : 'M34 47q6 5 12 0'}" stroke="#7a3b2c" stroke-width="2" fill="none"/>${t === 2 ? `<path d="M30 52q10 8 20 0-4 6-10 6t-10-6" fill="${h}" opacity=".5"/>` : ''}<path d="M36 60l4 6 4-6" stroke="#a89c7e" stroke-width="2" fill="none"/></svg>`;
}
const SUB = {dg:'서이안', jh:'오지훈', dh:'윤가온', mg:'하성무', so:'임채호'};
const mk = () => s ? s.mk : PEOPLE, team = () => s && s.G ? s.G.names[0] : '군산 등대', year = () => 2027 + (s ? s.y : 0);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
const btn = (a, t, r = '', c = '', d = '') => `<button class="go ${c}" data-a="${a}" ${d}><span>${t}</span>${r ? `<small>${r}</small>` : ''}</button>`;
const srcName = (p, k) => k === 'say' ? p.by : SRC[k].who;
const heard = (p, mark) => { const k = s.seen[p.id] || []; return k.length ? `<ul class="said">${k.map(x => `<li class="${mark && fresh1 === p.id + x ? 'new' : ''}"><b>${srcName(p, x)}</b>“${p.s[x][s.w[p.id]]}”</li>`).join('')}</ul>` : ''; };
const asks = (p, a, seen) => ['num', 'eye', 'say'].filter(k => !seen.includes(k)).map(k => btn(a + ':' + k, srcName(p, k), SRC[k].t)).join('');
const stats = p => `<dl class="st" aria-label="작년 기록">${p.st.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const cells = g => `<dl class="st">${g.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const club = t => s.G.names[t].split(' ')[0];
// 시즌 화면의 네 칸
const TABS = {now: '이번 달', rank: '순위', team: '우리 팀', all: '리그'};
const tabs = () => `<div class="tabs" role="tablist">${Object.entries(TABS).map(([k, t]) => `<button role="tab" data-a="tab:${k}" aria-selected="${(s.tab || 'now') === k}">${t}</button>`).join('')}</div>`;
const tableOf = (h, rows, c = '') => `<div class="scroll"><table class="${c}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.me ? 'me' : ''}">${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const rows = (a, me) => Object.assign(a, {me});
const o3 = v => isFinite(v) ? v.toFixed(3).replace(/^0/, '') : '-';
const standing = () => { const t = Sim.table(s.G), top = t[0]; return tableOf(['팀', '승', '패', '무', '승률', '게임차'], t.map((x, i) => rows([`${i + 1} ${s.G.names[x.i]}`, x.w, x.l, x.d, Sim.f3(x.p), i ? ((top.w - x.w + x.l - top.l) / 2).toFixed(1) : '-'], x.i === 0))); };
const roster = () => { const a = Object.values(s.G.ps).filter(p => p.t === 0), b = a.filter(p => p.x.PA > 0).sort((x, y) => y.x.PA - x.x.PA), q = a.filter(p => p.x.O > 0).sort((x, y) => y.x.O - x.x.O), hot = p => s.cast.some(z => z.id === p.id); return `<h2 class="sub">타자</h2>` + tableOf(['이름', '타율', '홈런', '타점', '도루', 'OPS'], b.map(p => rows([`${p.n}<small>${p.pos}</small>`, Sim.f3(Sim.avg(p.x)), p.x.HR, p.x.RBI, p.x.SB, o3(Sim.ops(p.x))], hot(p)))) + `<h2 class="sub">투수</h2>` + tableOf(['이름', '평균자책', '승패', '세·홀', '이닝', '삼진'], q.map(p => rows([`${p.n}<small>${p.pos.replace('투수', '')}</small>`, Sim.era(p.x).toFixed(2), `${p.x.W}-${p.x.L}`, p.x.SV ? p.x.SV + '세' : p.x.HD ? p.x.HD + '홀' : '-', Sim.ip(p.x.O), p.x.K], hot(p)))); };
const leaders = (G = s.G, cl = t => club(t), me = 0) => `<div class="lead">${['타율', '홈런', '타점', 'OPS', '안타', '도루', '다승', '평균자책', '탈삼진', '세이브', '홀드', 'WHIP'].map(k => `<div><h3>${k}</h3><ol>${Year.lead(G, k).map(x => `<li class="${x.p.t === me ? 'me' : ''}"><span>${x.p.n}<small>${cl(x.p.t)}</small></span><b>${x.v}</b></li>`).join('')}</ol></div>`).join('')}</div>`;
// 다른 리그도 같은 표로 본다
const world = () => { const k = s.wv, tabs = `<div class="tabs">${Object.entries(World.LG).map(([i, l]) => `<button data-a="w:${i}" aria-pressed="${k === i}">${l.n}</button>`).join('')}</div>`; if (!k) return tabs; const G = World.season(s.seed, k, year(), Abroad.xs(s)), t = G.teams.map((T, i) => ({...T, i, p: T.w / (T.w + T.l || 1)})).sort((a, b) => b.p - a.p).slice(0, k === 'NPB' ? 12 : 10), ours = Object.values(G.ps).filter(p => s.mem.some(m => m.id === p.id));
  return tabs + (ours.length ? `<h3>우리와 인연이 있는 선수</h3>${ours.map(p => `<p><b>${p.n}</b> ${World.short(k, p.t)}, ${Year.line(p)}</p>`).join('')}` : '') + (k === 'HS' ? tableOf(['전국대회', '우승'], G.cups.map(c => rows([c[0], World.name('HS', c[1])]))) : tableOf(['팀', '승', '패', '무', '승률'], t.map((x, i) => rows([`${i + 1} ${G.names[x.i]}`, x.w, x.l, x.d, Sim.f3(x.p)])))) + leaders(G, i => World.short(k, i), -1); };
const sheet = k => k === 'rank' ? standing() : k === 'team' ? roster() : leaders();
const papers = a => a.map(([h, t]) => `<div class="paper"><b>${h}</b><br>${t}</div>`).join('');
const best = () => { const v = p => 'O' in p.x ? p.x.O / 27 * (5.3 - Sim.era(p.x)) : p.x.PA * (Sim.ops(p.x) - .64) * .28; return Object.values(s.G.ps).filter(p => p.t === 0 && (p.x.PA || p.x.O)).sort((a, b) => v(b) - v(a))[0]; };
const head = (k, t, d, h = 'h2') => `<div class="who">${face(k)}<div><${h} tabindex="-1">${t}</${h}><p class="dim">${d}</p></div></div>`;

// 경기 장면. 소리는 없고 한 번 나온 뒤 멈춘다. 못 트는 기기에서는 마지막 장면 그림이 보인다
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let on = null, spent = null;
function tv(c) {
  const v = $('clip'); $('tv').hidden = !c; if (c === on) return; on = c; v.pause();
  if (!c) { v.removeAttribute('src'); v.innerHTML = ''; return; }
  v.poster = `play/${c}.webp`; v.innerHTML = `<source src="play/${c}.mp4" type="video/mp4"><source src="play/${c}.webm" type="video/webm">`; v.load(); $('again').hidden = !calm.matches; if (!calm.matches) roll();
}
const roll = () => { const p = $('clip').play(); if (p) p.then(() => { $('again').hidden = true; }, () => { $('again').hidden = false; }); };
function bar() {
  const when = !s ? '' : (['final', 'fired', 'off', 'offers'].includes(s.step) ? '' : ['owner', 'first', 'phone', 'winter'].includes(s.step) ? `${year() - 1}년 ` : `${year()}년 `) + ({owner:'12월', first:'12월', phone:'12월', winter:'12월', kid:'1월', event:'1월', camp:'2월', farm:'2월', fall:'10월', end:'11월', fired:'11월', off:'11월', final:'', offers:'2026년 11월', imports:'1월'}[s.step] ?? (s.se ? Year.MONTH[s.se.m] : ''));
  $('bar').innerHTML = s && s.step === 'market' ? `<span><img class="b ${spent !== null && spent > s.act ? 'roll' : ''}" src="ball.webp" alt="">남은 기회 <b>${s.act}번</b></span><span>남은 돈 <b>${s.cash}억</b></span>` : `<span>${s && s.step === 'offers' ? '어느 팀으로' : s ? team() : '스무 번째 겨울'}</span><span>${when}</span>`;
  // 겨울에는 빈 구장, 경기 날에는 관중이 찬 구장, 7월에는 비
  const night = !!s && ['month', 'fall'].includes(s.step), wet = night && s.step === 'month' && s.se.m === 3, now = wet ? 'wet' : !s || night || ['end', 'fired', 'off', 'final'].includes(s.step) || s.se ? 'game' : 'clear';
  const FILE = {clear: 'park-clear.webp', game: 'park-game.webp', wet: 'park-rain.webp'}, need = k => { if (!$(k).getAttribute('src')) $(k).src = FILE[k]; };
  need(now); if (s && s.se && s.se.m === 2) need('wet');
  for (const k in FILE) $(k).hidden = k !== now;
  const sc = !s || (s.tab || 'now') !== 'now' ? null : s.step === 'month' ? s.se.scene : s.step === 'fall' && s.ps.last ? s.ps.last.scene : null; tv(sc ? sc.clip : null);
  $('rain').hidden = $('storm').hidden = !wet; $('park').className = !s ? 'tall' : ($('tv').hidden ? '' : 'tv') + (wet ? ' wet' : ''); $('spots').hidden = !$('tv').hidden || !!(s && s.se);
  spent = s ? s.act : null;
  const live = s && s.step === 'market' && !s.ring;
  $('spots').innerHTML = !s || ['offers', 'owner', 'first', 'winter', 'fired', 'off', 'final'].includes(s.step) ? '' : mk().map(p => {
    const d = s && s.deal[p.id], us = ours(d), off = d === 'no' || d === 'gone';
    const n = s ? (s.seen[p.id] || []).length : 0, left = live && !d && p.last ? p.last - used(s) : 0;
    const label = `${p.pos} ${p.n}` + (us ? ', 계약함' : off ? ', 다른 팀으로 감' : (n ? `, ${n}명에게 물어봄` : '') + (left ? `, 기회 ${left}번 뒤 떠남` : ''));
    return `<button class="spot ${live && sel === p.id ? 'on' : ''} ${us ? 'ours' : ''} ${off ? 'away' : ''}" style="left:${p.x}%;top:${p.y}%" data-p="${p.id}" ${live ? '' : 'disabled'} aria-pressed="${!!live && sel === p.id}" aria-label="${label}"><i>${face(p.id)}${us ? '<u>계약</u>' : left && left < 3 ? '<u>곧 떠남</u>' : ''}</i><span>${!off ? p.n : p.id === 'mj' || s && !opening(s) && !p.mine ? '떠남' : live || !opening(s) ? '빈 자리' : SUB[p.id]}</span></button>`;
  }).join('');
}
const pickOf = a => a[(s.seed + s.y * 7) % a.length], clampRank = v => Math.max(1, Math.min(10, v || 2));
const HANG = ['편의점에 갔어요. 야구 얘기는 안 하고 라면만 먹었어요.', '목욕탕에 갔어요. 등을 밀어 주는데 너무 세서 눈물이 났어요.', '탁구를 쳤어요. 일부러 져 주는 것 같아서 더 기분이 나빴어요.', '비가 그칠 때까지 더그아웃에 앉아 있었어요. 해바라기씨를 한 봉지 다 먹었고요.', '국밥을 먹었어요. 계산은 서로 하겠다고 하다가 사장님이 정해 주셨어요.'];
const VISIT = () => { const v = s.f.visit; return v === 'g' ? '윤가온이 혼자 연습하고 있었어요. 공을 서른 개쯤 던져 줬더니 다음 날 팔이 안 올라가요.' : v === 's' ? '빈 관중석에 앉아 있었어요. 청소하시던 분이 음료수를 하나 주셨어요.' : `${s.G.ps[v].n} 선수랑 ${HANG[s.y % 5]}`; };
const V = {
  title: () => `<h1 tabindex="-1">스무 번째 겨울</h1><p>야구팀 단장이 되어 다섯 해를 보내요. 잘하면 우승하고, 못하면 중간에 잘려요.</p><p>겨울마다 기회는 <b>여덟 번</b>. 누구한테 물어볼 때도, 계약할 때도 기회를 한 번씩 써요.</p>${btn('new', '시작하기', '', 'main')}`,
  offers: () => `<h2 tabindex="-1">세 팀에서 연락이 왔어요</h2><p>어느 팀으로 갈까요?</p>` + s.of.map(o => { const O = LINES.own[o.n]; return `<div class="truth">${head(O.f, o.n, `구단주 ${O.n}, ${O.d}`, 'h3')}${cells([['작년 순위', o.rk + '위'], ['승-패', `${o.w}-${o.l}`], ['올겨울 돈', o.cap + '억']])}<p>“${{low: O.hi, mid: O.hi, top: O.hi}[o.tier]}”</p><p>${{low: '성적이 나빠도 오래 기다려 주는 팀이에요.', mid: '가을야구에 못 가면 분위기가 나빠져요.', top: '우승을 바라요. 5위로는 만족하지 않아요.'}[o.tier]}</p>${btn('take:' + o.t, '이 팀으로 간다')}</div>`; }).join(''),
  owner: () => head('ow', '구단주 노태석', '단장실') + `<p>“작년엔 관중보다 갈매기가 더 많았어. 진짜로 세어 봤다니까.”</p><p class="q">올해는 어떻게 할 건가?</p>` + btn('goal:five', '5위 안에 들게요') + btn('goal:kid', '젊은 선수들을 키워 볼게요') + btn('goal:none', '겨울 지나고 말씀드릴게요'),
  first: () => { const p = PEOPLE[0]; return head('dg', p.n, '포수, 34세') + stats(p) + `<p>“단장님, 저 아직 더 뛸 수 있어요.” 그런데 작년 8월부터 선발로 거의 못 나왔거든요. 정말 괜찮은 걸까요?</p><p class="q">누구한테 물어볼까요?</p>` + asks(p, 'ask', []); },
  market: () => {
    const p = person(s, sel), d = s.deal[sel], left = p.last ? p.last - used(s) : 0, n = s.mk.filter(q => open(s, q)).length, seen = s.seen[sel] || [];
    let h = s.news.map(i => `<div class="paper"><b>${person(s, i).n}, ${person(s, i).club}로</b><br>기다리다 다른 팀과 계약했어요.</div>`).join('') + head(p.id, p.n, `${p.pos}, ${p.age}세`);
    const done = {L: `계약했어요! ${p.tL}.`, M: `계약했어요! ${p.tM}.`, no: `“그 조건이면 다른 팀에 갈게요.” ${p.club}로 갔어요.`, gone: `${p.club}로 갔어요.`}[d];
    if (!s.ring && !d) h += stats(p) + `<p>${p.why}</p>` + (s.act && left ? `<p class="note">기회를 ${left}번 더 쓰면 다른 팀으로 가요.</p>` : '');
    h += heard(p, 1);
    if (d && !(d === 'gone' && s.news.includes(sel))) h += `<p class="note">${done}</p>`;
    if (s.ring) return h + btn('ring', s.ring === 'phone' || s.ring === 'event' && s.now.tel ? '전화 받기' : '문 열어 주기', s.ring === 'phone' || s.ring === 'event' && s.now.tel ? '전화가 와요' : '누가 왔어요', 'main');
    if (!d && s.act) {
      if (seen.length < 3) h += `<p class="q">${seen.length ? '더' : '누구한테'} 물어볼까요?</p>` + asks(p, 'look', seen);
      h += '<p class="q">계약할까요?</p>' + ['L', 'M'].map(k => { const c = k === 'L' ? p.cL : p.cM, no = c > s.cash; return btn('offer:' + k, p['t' + k], `1년에 ${c}억${no ? ', 돈이 모자라요' : ''}`, '', no ? 'disabled' : ''); }).join('') + '<p class="dim">선수가 거절하면 다른 팀으로 가요.</p>';
    }
    if (s.act && n && !s.f.tour && !s.y) h += '<p class="note">야구장에서 다른 선수도 눌러 보세요.</p>';
    if (sure) return h + `<p class="q" id="ask" tabindex="-1">기회가 ${s.act}번 남았어요. 그만할까요?</p><p>계약 안 한 선수는 다른 팀으로 가요.</p>` + btn('stay', '더 할래요') + btn('end', '그만할게요');
    return h + (s.act && n ? btn('sure', '겨울 끝내기', '', 'quiet') : btn('end', '봄으로 넘어가기', '', 'main'));
  },
  phone: () => head('ow', '구단주 노태석', '밤 10시, 전화') + `<p>“배시온이 나왔다며? 우리 손녀가 걔 팬이야. 유니폼도 벌써 사 놨대.”</p><p class="q">데려올 거지?</p>` + btn('own:y', '꼭 데려올게요') + btn('own:l', '좀 더 알아볼게요') + btn('own:n', '그 돈으로 두 명을 데려올게요'),
  kid: () => { const d = s.deal.dh; return head('ga', '윤가온', '유격수, 22세') + (d === 'L' ? `<p>“도현이 형 온다는 거, 버스에서 기사로 봤어요.”</p><p class="q">저는 이제 어디서 뛰어요?</p>` + btn('kid:race', '도현이랑 겨뤄 보자') + btn('kid:wait', '올해는 2군에서 매일 뛰자') : `<p>“단장님, 저 글러브 새로 샀어요. 진짜 열심히 할게요.”</p><p class="q">내년 유격수, 저 맞죠?</p>` + btn('kid:yours', '그래, 네 자리야') + btn('kid:race', '잘하는 사람이 하는 거지') + (d ? '' : btn('kid:dh', '구도현도 생각하고 있어'))); },
  // 둘째 겨울부터
  winter: () => {
    const L = s.log.at(-1), O = Career.own(s), C = Object.entries(s.ct).filter(([i]) => s.G.ps[i] && s.G.ps[i].t === 0).sort((a, b) => b[1].a - a[1].a), fresh = !L || s.mem.some(m => m.k === 'newteam' && m.y === s.y - 1), t = fresh ? O.hi : s.tr < 36 ? pickOf(O.low) : pickOf(L.rk && L.rk <= 5 ? O.good : O.bad);
    return `<h2 tabindex="-1">${year() - 1}년 겨울</h2>` + (fresh ? `<p>${team()} 단장이 됐어요. ${L ? `작년 성적은 ${11 - clampRank(s.last9)}위예요.` : `작년 성적은 ${s.prev.rk}위, ${s.prev.w}승 ${s.prev.l}패예요.`}</p>` : '') + papers(s.nw.slice(0, 4).map(x => [x[0], x[1]])) + cells([['쓸 수 있는 돈', s.cash + '억'], ['이미 약속한 연봉', s.owed + '억'], ['계약한 선수', C.length + '명']]) +
      (C.length ? `<details><summary>계약한 선수 보기</summary>${tableOf(['이름', '1년', '남은 계약'], C.map(([i, c]) => rows([`${s.G.ps[i].n}<small>${s.G.ps[i].age}세</small>`, c.a + '억', c.y + '년'])))}</details>` : '') +
      head(O.f, '구단주 ' + O.n, O.d) + `<p>“${t}”</p><p class="q">${O.q}</p>` + btn('goal:five', '5위 안에 들게요') + btn('goal:win', '우승하겠습니다') + btn('goal:kid', '젊은 선수들을 키울게요') + btn('goal:none', '일단 해 보고 말씀드릴게요');
  },
  event: () => { const e = s.now; return head(e.face || e.id, e.who, e.sub || '단장실') + `<p>${e.t}</p>${e.t2 ? `<p>${e.t2}</p>` : ''}<p class="q">${e.q}</p>` + e.o.map(x => btn('ev:' + x[0], x[1])).join(''); },
  // 외국인 선수
  imports: () => {
    const im = s.im, o = im.slots[im.i], name = Abroad.SLOT[im.i][1], A = o.k === 'A', p = o.cur && s.G.ps[o.cur], money = A ? '' : `<p>외국인 연봉은 ${im.left}만 달러 남았고, 뽑을 자리는 ${im.slots.slice(im.i).filter(x => x.k !== 'A').length}명이에요.</p>`, T = `<h2 tabindex="-1">${name}</h2>`;
    if (p) return T + money + `<div class="truth">` + head(p.id, p.n, `${p.pos}, ${p.age}세${p.nat ? ', ' + p.nat : ''}`, 'h3') + '</div>' + (p.hx && p.hx.length ? `<ul class="past">${p.hx.slice(-3).map(x => `<li><b>${x[0]}</b> ${x[1]} ${x[2]}</li>`).join('')}</ul>` : '') + `<p class="q">내년에도 같이 할까요?</p>` + (A || o.pay <= im.left ? btn('im:stay', '재계약한다', o.pay + '만 달러') : `<button class="go" disabled><span>재계약한다</span><small>${o.pay}만 달러, 돈이 모자라요</small></button>`) + btn('im:go', '다른 선수를 찾는다');
    const asked = im.asked.map(i => im.c.find(c => c.id === i));
    return T + (o.lost ? `<p>${Year.jo(o.lost, '은', '는')} 미국에서 더 큰 계약을 받고 떠났어요.</p>` : '') + money + im.c.map(c => `<div class="truth">${head(c.pid, c.n, `${c.pos}, ${c.age}세, ${c.nat}`, 'h3')}<p class="dim">작년 ${c.lg} ${c.club}</p>${cells(c.grid)}</div>`).join('') + (asked.length ? `<ul class="said">${asked.map((c, i) => `<li class="${i === asked.length - 1 ? 'new' : ''}"><b>${c.n}, ${c.ask[0]}</b>“${c.ask[1]}”</li>`).join('')}</ul>` : '') +
      (asked.length < 2 && im.c.length > asked.length ? `<p class="q">${asked.length ? '한 명 더 알아볼까요?' : '누구를 더 알아볼까요?'}</p>` + im.c.filter(c => !im.asked.includes(c.id)).map(c => btn('im:ask:' + c.id, c.n, c.ask[0].replace(/ 말(로는|씀으로는)/, ''))).join('') : '') +
      `<p class="q">누구와 계약할까요?</p>` + im.c.map(c => A || c.cost <= im.left ? btn('im:' + c.id, c.n, c.cost + '만 달러') : `<button class="go" disabled><span>${c.n}</span><small>${c.cost}만 달러, 돈이 모자라요</small></button>`).join('') + btn('im:none', '이 자리는 비워 둔다');
  },
  farm: () => { const c = s.cp, p = s.G.ps[c.id], m = s.mem.filter(x => x.id === c.id).at(-1); return head(c.id, c.n, `2군 ${c.pos}, ${c.age}세`) + `<p>2군 감독이 보고서를 가져왔어요. ${c.t} ${c.t2}</p>` + (m ? `<p>${2027 + m.y}년, ${m.t}.</p>` : '') + `<p class="q">올해는 어디서 뛰게 할까요?</p>` + btn('farm:start', '1군 주전으로 쓴다') + btn('farm:bench', '1군에서 백업으로 쓴다') + btn('farm:stay', '2군에서 매일 뛰게 한다'); },
  fired: () => { const o = s.off1; return head(Career.own(s).f, '구단주 ' + Career.own(s).n, '단장실') + `<p>“${Career.own(s).fire}”</p><p>짐을 싸는데 전화가 왔어요. ${Year.jo(s.G.names[o.t], '이', '가')} 단장을 찾는대요.</p><p class="q">어떻게 할까요?</p>` + btn('fired:team', `${s.G.names[o.t]}로 간다`.replace(/(.)로 간다$/, (_, c) => { const k = (c.charCodeAt(0) - 0xAC00) % 28; return c + (k && k !== 8 ? '으로' : '로') + ' 간다'; })) + btn('fired:tv', '해설위원으로 1년 지낸다') + btn('fired:quit', '야구를 그만둔다'); },
  off: () => { const o = s.off; return `<h2 tabindex="-1">해설위원으로 보낸 한 해</h2><p>마이크 앞에 앉으니 단장실에서는 안 보이던 게 보였어요. ${year()}년 우승은 ${s.G.names[o.champ]}, ${Year.jo(o.old, '은', '는')} ${o.rk}위였어요.</p>` + papers(o.seen.map(x => [`${x[0]} ${x[1]}`, x[2]])) + (s.y + 1 >= Career.LIMIT ? btn('final', '돌아보기', '', 'main') : `<p>겨울이 되자 ${s.G.names[s.off1.t]}에서 연락이 왔어요.</p><p class="q">다시 단장을 해 볼까요?</p>` + btn('fired:team', '다시 해 본다') + btn('fired:quit', '해설이 더 재밌다')); },
  final: () => {
    const q = s.st || (s.st = Career.story(s)), L = s.log, n = L.length, t = q.top;
    return `<h1 class="big" tabindex="-1">${['', '한', '두', '세', '네', '다섯'][n]} 번의 겨울이 지나갔어요</h1><p>${q.champs ? `우승 ${q.champs}번, ` : ''}가을야구 ${q.fall}번.${q.teams.filter(x => x !== '해설위원').length > 1 ? ` ${q.teams.filter(x => x !== '해설위원').length}개 팀에서 일했어요.` : ''}</p>` +
      tableOf(['해', '팀', '순위', '승-패', '가을'], L.map(l => rows([2027 + l.y, l.rk ? l.team.split(' ')[0] : '해설', l.rk ? l.rk + '위' : '-', l.rk ? `${l.w}-${l.l}` : '-', { '와일드카드 결정전': 'WC', 준플레이오프: '준PO', 플레이오프: 'PO', 한국시리즈: 'KS' }[l.fall] || l.fall || '-'], l.fall === '우승'))) +
      `<h2 class="sub">어떤 단장이었나요</h2>${q.traits.map(x => `<p>${x}</p>`).join('')}${t ? `<p>제일 좋았던 해는 ${2027 + t.y}년이에요. ${t.best ? `그해 최고 선수는 ${t.best}.` : ''}</p>` : ''}` +
      `<h2 class="sub">함께한 사람들</h2>` + q.people.map(p => `<div class="truth">${head(p.id, p.n, p.now, 'h3')}<ul class="past">${p.a.map(a => `<li><b>${a[0]}</b> ${a[1]}</li>`).join('')}</ul><p>${p.last}</p></div>`).join('') + btn('new', '처음부터 다시 하기', '', 'main');
  },
  camp: () => `<h2 tabindex="-1">봄 훈련이 시작됐어요</h2><p>남은 예산으로 딱 하나만 할 수 있대요.</p><p class="q">뭘 할까요?</p>` + btn('camp:care', '트레이너 한 명 더 뽑기') + btn('camp:farm', '2군 구장에 조명 달기') + btn('camp:fan', '어린이는 공짜로 들여보내기'),
  month: () => {
    const se = s.se, T = s.G.teams[0], k = s.tab || 'now', top = `<h2 tabindex="-1">${Year.MONTH[se.m]}이 끝났어요</h2><p>${T.w}승 ${T.l}패${T.d ? ` ${T.d}무` : ''}, ${se.ranks.at(-1)}위</p>` + tabs();
    if (k !== 'now') return top + sheet(k);
    return top + `<div class="night"><p class="dim">${se.m === 3 ? '비 오는 날' : '이달의 장면'}</p><p>${se.scene.t}</p></div>` + papers(se.paper) + (se.m === 3 && !s.f.visit ? `<p class="q">경기 끝나고 누구를 만날까요?</p>` + s.cast.map(c => s.G.ps[c.id]).filter(p => p && p.t === 0 && !p.farm && p.n !== '윤가온' && !s.mem.some(m => m.k === 'hang' && m.id === p.id)).slice(0, opening(s) ? 1 : 2).map(p => btn('visit:' + p.id, p.n)).join('') + (!opening(s) ? '' : btn('visit:g', '윤가온')) + btn('visit:s', '혼자 있기') : (se.m === 3 ? `<p>${VISIT()}</p>` : '') + btn('card', '단장실로', '', 'main'));
  },
  card: () => {
    const c = s.se.card, A = s.se.asked, FACE = {'감독 최창도': 'cd', 투수코치: 'pc', '스카우트 조상구': 'st'};
    return head(c.face || FACE[c.who] || (/^감독/.test(c.who) ? 'cd' : 'gm'), c.who, c.sub || (c.k === 'hurt' ? (s.G.ps[c.id] || person(s, c.id)).pos : '단장실')) + `<p>${c.t}</p>${c.t2 ? `<p>${c.t2}</p>` : ''}` + (c.grid ? `<p class="dim">${c.gt}</p>${cells(c.grid)}` : '') + (c.cand ? c.cand.map(x => `<div class="truth">${head(x.id, x.n, x.d, 'h3')}${cells(x.grid)}</div>`).join('') : '') +
      (A.length ? `<ul class="said">${A.map((x, i) => { const [w, t] = Year.answer(s, x); return `<li class="${i === A.length - 1 ? 'new' : ''}"><b>${w}</b>“${t}”</li>`; }).join('')}</ul>` : '') +
      (c.asks && A.length < c.asks ? `<p class="q">${c.cand ? (A.length ? '한 명 더 알아볼까요?' : '누구를 더 알아볼까요?') : A.length ? '한 명 더 물어볼까요?' : '누구한테 물어볼까요?'}</p>` + Year.askList(s).filter(x => !A.includes(x[0])).map(x => btn('say:' + x[0], x[1], x[2])).join('') : '') +
      `<p class="q">${c.q}</p>` + c.o.map(x => btn('pick:' + x[0], x[1], x[2] || '')).join('');
  },
  told: () => `<p class="say" tabindex="-1">${s.se.told}</p>` + btn('go', s.se.card ? `${s.se.rd}라운드로` : s.se.m < 5 ? Year.MONTH[s.se.m + 1] + '로' : '시즌 끝으로', '', 'main'),
  fall: () => {
    const p = s.ps, q = p.now, L = p.last, me = 1 + p.t.indexOf(0);
    const games = L ? `<div class="paper"><b>${Year.jo(s.G.names[L.op], '과', '와')} ${L.name}, ${L.g.filter(g => g[0] > g[1]).length}승 ${L.g.filter(g => g[0] < g[1]).length}패</b><br>${L.g.map((g, i) => `<span class="nb">${i + 1}차전 ${g[0]}-${g[1]} ${g[0] > g[1] ? '승' : g[0] < g[1] ? '패' : '무'}</span>`).join(', ')}</div>` : '';
    if (!q) return `<h2 tabindex="-1">${p.champ === 0 ? '한국시리즈 우승!' : L ? `${L.name}에서 멈췄어요` : '가을야구는 못 갔어요'}</h2>` + (L && L.scene ? `<div class="night"><p>${L.scene.t}</p></div>` : '') + games + `<p>${p.champ === 0 ? `${club(0)}에 우승 트로피가 왔어요.` : `올해 우승은 ${s.G.names[p.champ]}.`}</p>` + btn('end2', '올해를 돌아보기', '', 'main');
    return `<h2 tabindex="-1">${q.name}</h2>` + (L && L.scene ? `<div class="night"><p>${L.scene.t}</p></div>` : '') + games + `<p>정규시즌 ${me}위로 ${L ? '올라왔고' : '마쳤고'}, 상대는 ${Year.jo(s.G.names[q.op], '이에요', '예요')}. ${q.n === 2 ? (q.hi === 0 ? '한 번만 이기거나 비기면 올라가요.' : '두 번 다 이겨야 올라가요.') : `먼저 ${(q.n + 1) / 2}승을 하면 돼요.`}</p>` + cells([['우리 1선발', Sim.era(s.G.ps[s.G.teams[0].sp[0]].x).toFixed(2)], ['4선발', Sim.era(s.G.ps[s.G.teams[0].sp[3]].x).toFixed(2)], ['마무리', s.G.ps[s.G.teams[0].rp[0]].x.O ? Sim.era(s.G.ps[s.G.teams[0].rp[0]].x).toFixed(2) : '-']]) + `<p class="q">감독이 물어요. 선발을 어떻게 쓸까요?</p>` + btn('ps:keep', '순서대로 네 명 다') + btn('ps:ace', '세 명으로, 사흘만 쉬고') + btn('ps:pen', '선발은 짧게, 불펜을 빨리');
  },
  end: () => {
    const G = s.G, o = {rank: Sim.rank(G)}, T0 = G.teams[0], f = s.f, hero = best(), se = s.se, tried = s.mk.filter(p => (s.seen[p.id] || []).length || ours(s.deal[p.id]) || s.deal[p.id] === 'no'), rest = s.mk.filter(p => !tried.includes(p)), n = tried.filter(p => right(s, p.id)).length, kidOK = s.kidOK;
    const O = Career.own(s), met = f.goal === 'win' ? s.ps.champ === 0 : f.goal === 'kid' ? kidOK : f.goal === 'five' ? o.rank <= 5 : o.rank <= 5, boss = `“${s.ps.champ === 0 ? O.win : f.goal === 'none' ? (o.rank <= 5 ? O.good[s.y % 2] : O.bad[s.y % 2]) : met ? O.ok : O.no}”`;
    const wantId = opening(s) ? 'so' : f.ownId, more = [!opening(s) && f.own === 'y' && person(s, wantId) ? (ours(s.deal[wantId]) ? `${Year.jo(person(s, wantId).n, '을', '를')} 데려온 걸 구단주가 여기저기 자랑하고 다녀요.` : `구단주가 ${person(s, wantId).n} 얘기를 또 꺼냈어요.`) : '', opening(s) && f.own === 'y' && !ours(s.deal.so) ? '“손녀가 아직도 배시온 안 오냐고 물어봐.”' : opening(s) && f.own === 'y' ? '“손녀가 배시온 유니폼을 안 벗어.”' : '', f.broke ? '윤가온은 인사만 하고 지나갔어요. 네 자리라고 해 놓고 구도현을 데려왔으니까요.' : f.kid === 'yours' ? '윤가온이 다 해진 글러브를 들고 왔어요. 겨울에 산 그 글러브예요.' : '', f.camp === 'fan' ? '공짜로 들어온 아이들이 마지막 날까지 응원해 줬어요.' : ''].filter(Boolean);
    const card = p => { const d = s.deal[p.id]; return `<div class="truth">${head(p.id, p.n, ours(d) ? '우리 팀, ' + (d === 'L' ? p.tL : p.tM) : d === 'no' ? '거절하고 ' + p.club : p.club, 'h3')}<p><b>올해 ${Year.yearOf(s, p.id)}</b></p><p>${p.truth[s.w[p.id]]}</p>${heard(p)}</div>`; };
    return `<h1 class="big" tabindex="-1">${o.rank}위${o.rank <= 5 ? '로 가을야구!' : '로 끝났어요'}</h1><p>${T0.w}승 ${T0.l}패${T0.d ? ` ${T0.d}무` : ''}, 승률 ${Sim.f3(Sim.pct(T0))}. ${s.ps.champ === 0 ? '한국시리즈까지 우승했어요.' : s.ps.last ? s.ps.last.name + '까지 갔어요.' : s.log.length > 1 ? (s.log.at(-2).rk ? `작년에는 ${s.log.at(-2).rk}위였어요.` : '') : `작년에는 ${s.prev ? s.prev.rk : 9}위였어요.`}</p><svg id="run" tabindex="0" role="slider" aria-label="경기마다 순위" aria-valuemin="1" aria-valuemax="144"></svg><p class="dim" id="read"></p>` + head(O.f, '구단주 ' + O.n, '시즌 마지막 날') + `<p>${boss}</p>${more.map(x => `<p>${x}</p>`).join('')}` +
      `<h2 class="sub">올해 우리 팀 최고 선수</h2><p><b>${hero.n}</b> ${Year.line(hero)}</p>` +
      (tried.length ? `<h2 class="sub">사실은 이랬어요</h2><p>${tried.length}명 중 ${n ? n + '명을 잘 봤어요.' : '잘 본 선수가 없어요. 사람 보는 거 어렵죠?'}</p>` + tried.map(card).join('') : '') +
      (rest.length ? `<details><summary>못 물어본 선수 ${rest.length}명</summary>${rest.map(card).join('')}</details>` : '') +
      `<h2 class="sub">올해 뽑은 신인</h2>${(se.picks || []).map((i, n) => G.ps[i] ? `<p>${n + 1}라운드 <b>${G.ps[i].n}</b> ${G.ps[i].sch}, ${G.ps[i].pos}</p>` : '').join('')}` +
      (se.after ? `<p>5월에 보낸 ${Year.jo(se.after.split(': ')[0], '은', '는')} ${se.after.split(': ')[1]}</p>` : '') +
      `<details><summary>전체 순위</summary>${standing()}</details><details><summary>우리 팀 기록</summary>${roster()}</details><details><summary>리그 기록</summary>${leaders()}</details><details id="wv"${s.wv ? ' open' : ''}><summary>고교, NPB, AAA, MLB 기록</summary>${world()}</details>` + (s.y + 1 >= Career.LIMIT ? btn('final', '지난 해들을 돌아보기', '', 'main') : btn('next', s.fired ? '구단주가 부른다' : '다음 겨울로', '', 'main'));
  }
};
let at = 143, touched = false;
function chart() {
  const g = $('run'); if (!g) return;
  const W = g.clientWidth, H = 144, L = 40, x = i => L + i / 143 * (W - L - 8), y = r => 12 + (r - 1) / 9 * (H - 44), p = s.G.path;
  g.setAttribute('viewBox', `0 0 ${W} ${H}`);
  g.innerHTML = [1, 5, 10].map(r => `<path d="M${L} ${y(r)}H${W - 8}" stroke="${r === 5 ? '#85868a' : '#dadada'}" ${r === 5 ? 'stroke-dasharray="4 4"' : ''}/><text x="0" y="${y(r) + 5}">${r}위</text>`).join('') + `<polyline fill="none" stroke="#545556" stroke-width="2.5" stroke-linejoin="round" points="${p.map((r, i) => x(i) + ',' + y(r)).join(' ')}"/>${touched ? `<path d="M${x(at)} 8V${H - 28}M${L} ${y(p[at])}H${W - 8}" stroke="#a89c7e"/>` : ''}<circle cx="${x(at)}" cy="${y(p[at])}" r="6" fill="#dcd1b7" stroke="#545556" stroke-width="2"/><text x="${L}" y="${H - 4}">1경기</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">144경기</text>`;
  const t = `${at + 1}번째 경기 뒤 ${p[at]}위`; $('read').textContent = touched ? t : '그래프를 누르면 그날 순위가 나와요'; g.setAttribute('aria-valuenow', at + 1); g.setAttribute('aria-valuetext', t);
}
const move = i => { touched = true; at = Math.max(0, Math.min(143, Math.round(i))); chart(); };
const point = e => { const g = e.target.closest('#run'); if (!g) return; const r = g.getBoundingClientRect(); move((e.clientX - r.left - 40) / (r.width - 48) * 143); };
// 화면이 바뀌면 키보드 위치를 새 제목으로 옮긴다. 말을 들었을 때는 그 말만 읽어 준다
function draw(top, focus) {
  bar(); $('card').innerHTML = V[s ? s.step : 'title'](); chart();
  const f = focus && (sure ? $('ask') : document.querySelector('#card [tabindex="-1"]')); if (f) f.focus({preventScroll: true});
  if (top) { $('desk').scrollTop = 0; scrollTo(0, 0); }
}
// 두 번 일하면 구단주가 전화하고, 다섯 번 일하면 윤가온이 온다
function after() { if (!opening(s)) { const n = (s.ev || []).length; if (used(s) >= [2, 5, 99][n]) { s.now = Career.event(s); if (s.now) s.ring = 'event'; else (s.ev = s.ev || []).push(''); } return; } if (used(s) >= 2 && !s.f.phoned && open(s, person(s, 'so'))) { s.f.phoned = 1; s.ring = 'phone'; } else if (used(s) >= 5 && !s.f.met) { s.f.met = 1; s.ring = 'kid'; } }
const $q = () => { const p = person(s, sel), k = s.seen[sel].at(-1); return srcName(p, k) + ', ' + p.s[k][s.w[sel]]; };
const spring = () => { Career.depthUs(s); Year.month(s); s.step = 'month'; s.tab = 'now'; };
function act(a) {
  const [k, v] = a.split(':'); let top = true, tell = ''; sure = k === 'sure'; if (s && !['end', 'sure', 'stay'].includes(k)) s.news = [];
  if (k === 'new') { s = globalThis.fresh(Math.random() * 2 ** 31 | 0); s.of = Career.open(s); s.step = 'offers'; sel = 'jh'; at = 143; touched = false; }
  else if (k === 'sure' || k === 'stay') top = false;
  else if (k === 'goal') { s.f.goal = v; s.step = opening(s) ? 'first' : 'market'; if (!opening(s)) sel = s.mk[0].id; }
  else if (k === 'take') { Career.take(s, +v); sel = s.sel || 'jh'; }
  else if (k === 'ev') { Career.answer(s, v); s.step = 'market'; }
  else if (k === 'im') { const q = a.split(':')[2]; if (q) { s.im.asked.push(q); top = false; const c = s.im.c.find(c => c.id === q); tell = `${c.ask[0]}, ${c.ask[1]}`; } else { Abroad.deal(s, v); if (s.im.done) { s.cp = Career.camp(s); if (s.cp) s.step = 'farm'; else spring(); } } }
  else if (k === 'w') { s.wv = s.wv === v ? '' : v; top = false; }
  else if (k === 'farm') { Career.place(s, s.cp.id, v); s.cp = null; spring(); }
  else if (k === 'next') { if (s.fired) { s.off1 = Career.offers(s); s.step = 'fired'; } else Career.rollover(s); sel = s.sel || sel; }
  else if (k === 'final') { s.step = 'final'; }
  else if (k === 'fired') { s.fired = 0; if (v === 'quit') s.step = 'final'; else if (v === 'team') { Career.move(s, s.off1.t); Career.rollover(s); sel = s.sel; } else { Career.rollover(s); Career.away(s); s.off1 = Career.offers(s); s.step = 'off'; } }
  else if (k === 'ask') { look(s, 'dg', v, 1); fresh1 = 'dg' + v; sel = 'dg'; s.step = 'market'; }
  else if (k === 'look') { look(s, sel, v); fresh1 = sel + v; top = false; tell = $q(); after(); if (s.news.length) top = true; }
  else if (k === 'offer') { const ok = offer(s, sel, v); tell = ok ? '계약했어요' : '거절했어요'; after(); }
  else if (k === 'ring') { s.step = s.ring; s.ring = null; }
  else if (k === 'own') { s.f.own = v; s.step = 'market'; }
  else if (k === 'kid') { s.f.kid = v; s.step = 'market'; }
  else if (k === 'end') { close(s); s.news = []; if (!opening(s)) { Career.settle(s); Abroad.imports(s); } else s.step = 'camp'; }
  else if (k === 'camp') { s.f.camp = v; Year.start(s); Year.month(s); s.step = 'month'; s.tab = 'now'; }
  else if (k === 'tab') { s.tab = v; top = false; }
  else if (k === 'visit') { s.f.visit = v; top = false; const id = v === 'g' ? s.G.ids.ga : v; if (v !== 's') remember(s, id, 'hang', '비 오는 날 같이 시간을 보냄', .7); s.hb.warm++; }
  else if (k === 'card') { s.step = 'card'; s.se.asked = []; }
  else if (k === 'say') { s.se.asked.push(v); top = false; tell = Year.answer(s, v).join(', '); }
  else if (k === 'pick') { s.se.told = Year.decide(s, v); s.step = 'told'; }
  else if (k === 'go') { s.tab = 'now'; if (s.se.card) { s.step = 'card'; s.se.asked = []; } else if (s.se.m < 5) { Year.month(s); s.step = 'month'; } else { Year.autumn(s); s.step = 'fall'; } }
  else if (k === 'ps') Year.playoff(s, v);
  else if (k === 'end2') { const h = best(); s.f.best = `${h.n} ${Year.line(h)}`; s.fired = Career.finish(s); s.step = 'end'; }
  s.sel = sel; save(); draw(top, true); $('live').textContent = tell;
  if (sure) $('card').lastElementChild.scrollIntoView({block: 'end'});
  if (k === 'look' || k === 'say' || k === 'im') { const n = document.querySelector('.said .new'); if (n) n.scrollIntoView({block: 'nearest'}); }
}
$('again').addEventListener('click', () => { $('clip').currentTime = 0; roll(); });
$('clip').addEventListener('ended', () => { $('again').hidden = false; });
$('card').addEventListener('click', e => { const b = e.target.closest('[data-a]'); const now = Date.now(); if (!b || b.disabled || now - last < GAP) return; last = now; act(b.dataset.a); });
$('card').addEventListener('pointerdown', point);
$('card').addEventListener('pointermove', point);
$('card').addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -12, PageUp: 12, Home: -999, End: 999}[e.key]; if (d && e.target.id === 'run') { e.preventDefault(); move(at + d); } });
$('spots').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && s && s.step === 'market' && !s.ring) { if (b.dataset.p !== sel) s.f.tour = 1; sel = b.dataset.p; s.sel = sel; s.news = []; fresh1 = null; sure = false; save(); draw(); $('desk').scrollTop = 0; const again = document.querySelector(`[data-p="${sel}"]`); if (again) again.focus({preventScroll: true}); $('live').textContent = `${person(s, sel).pos} ${person(s, sel).n}`; } });
addEventListener('resize', chart);
const start = d => { try { s = d && d.s || JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; } if (s && (!V[s.step] || !s.mk)) s = null; if (s) sel = s.sel || 'jh'; draw(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({s})); if (hot && hot.ready) hot.ready(start); else start();
}
