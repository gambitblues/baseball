{
const $ = id => document.getElementById(id), KEY = 'winter20-v1';
let s = null, sel = null, fresh1 = null, was = null, sure = false, last = 0;
const LOOK = {dg:['#c98f68','#2a2320',2],jh:['#e3b48d','#1f1b1a',0],dh:['#d9a47a','#3b2a20',1],mg:['#c48a62','#171412',3],so:['#d39d75','#4a3428',2],mj:['#ecc3a0','#2b211c',0],ga:['#e6b892','#1b1817',1],ow:['#dbab86','#c9c9c4',4]};
function face(k) {
  const [c, h, t] = LOOK[k], cap = t !== 4;
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 80Q10 58 32 56H48Q70 58 72 80Z" fill="${cap ? '#fff' : '#2b3140'}"/><path d="M33 48h14v12q-7 7-14 0z" fill="${c}"/><path d="M33 52q7 7 14 0v4q-7 5-14 0z" fill="#000" opacity=".16"/><path d="M21 30Q21 56 40 57 59 56 59 30Z" fill="${c}"/><path d="M20 34q-1-20 20-20t20 20l-4 8-1-10H25l-1 10z" fill="${h}"/>${cap ? '<path d="M19 30Q19 9 40 9t21 21Z" fill="#c3231c"/><path d="M17 29q23-8 46 0v5q-23-7-46 0z" fill="#8f1712"/><path d="M37 14h6l3 11H34z" fill="#fff"/>' : ''}<g fill="#1b1d1a"><circle cx="32" cy="39" r="2.1"/><circle cx="48" cy="39" r="2.1"/></g><path d="M28 34.5h8M44 34.5h8" stroke="${h}" stroke-width="2.2"/><path d="${t === 3 ? 'M35 49h10' : 'M34 47q6 5 12 0'}" stroke="#7a3b2c" stroke-width="2" fill="none"/>${t === 2 ? `<path d="M30 52q10 8 20 0-4 6-10 6t-10-6" fill="${h}" opacity=".5"/>` : ''}<path d="M36 60l4 6 4-6" stroke="#c3231c" stroke-width="2" fill="none"/></svg>`;
}
const SUB = {dg:'서이안', jh:'오지훈', dh:'윤가온', mg:'하성무', so:'임채호'};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
const btn = (a, t, r = '', c = '', d = '') => `<button class="go ${c}" data-a="${a}" ${d}><span>${t}</span>${r ? `<small>${r}</small>` : ''}</button>`;
const srcName = (p, k) => k === 'say' ? p.by : SRC[k].who;
const heard = (p, mark) => { const k = s.seen[p.id] || []; return k.length ? `<ul class="said">${k.map(x => `<li class="${mark && fresh1 === p.id + x ? 'new' : ''}"><b>${srcName(p, x)}</b>“${p.s[x][s.w[p.id]]}”</li>`).join('')}</ul>` : ''; };
const head = (k, t, d, h = 'h2') => `<div class="who">${face(k)}<div><${h} tabindex="-1">${t}</${h}><p class="dim">${d}</p></div></div>`;

function bar() {
  $('bar').innerHTML = !s ? '<span>군산 등대</span><span>12월</span>' : s.step === 'market' ? `<span>남은 일 <b>${s.act}번</b>${was && was.act > s.act ? ` <em>방금 ${was.act - s.act}번 씀</em>` : ''}</span><span>${was && was.cash > s.cash ? `<em>방금 ${was.cash - s.cash}억 씀</em> ` : ''}남은 돈 <b>${s.cash}억</b></span>` : `<span>군산 등대</span><span>${{owner:'12월',first:'12월',phone:'12월',kid:'1월',camp:'2월'}[s.step] || '시즌'}</span>`;
  const live = s && s.step === 'market' && !s.ring;
  $('spots').innerHTML = PEOPLE.map(p => {
    const d = s && s.deal[p.id], us = ours(d), off = d === 'no' || d === 'gone';
    const n = s ? (s.seen[p.id] || []).length : 0, left = live && !d && p.last ? p.last - used(s) : 0;
    const label = `${p.pos} ${p.n}` + (us ? ', 계약함' : off ? ', 다른 팀으로 감' : `, 들은 말 ${n}개` + (left ? `, 일 ${left}번 뒤 떠남` : ''));
    return `<button class="spot ${live && sel === p.id ? 'on' : ''} ${us ? 'ours' : ''} ${off ? 'away' : ''}" style="left:${p.x}%;top:${p.y}%" data-p="${p.id}" ${live ? '' : 'disabled'} aria-pressed="${!!live && sel === p.id}" aria-label="${label}"><i>${face(p.id)}${us ? '<u>계약</u>' : left ? `<u>${left}번 뒤</u>` : ''}${live && !d ? `<s>${[0, 1, 2].map(x => `<b class="${x < n ? 'y' : ''}"></b>`).join('')}</s>` : ''}</i><span>${!off ? p.n : p.id === 'mj' ? '떠남' : live ? '빈 자리' : SUB[p.id]}</span></button>`;
  }).join('');
}
const V = {
  title: () => `<h1 tabindex="-1">스무 번째 겨울</h1><p>당신은 군산 등대의 새 단장입니다. 작년 9위. 쓸 수 있는 돈은 40억, 겨울에 할 수 있는 일은 여덟 번입니다.</p><p>선수의 진짜 모습은 아무도 다 말해 주지 않습니다.</p>${btn('new', '단장실로 들어간다', '', 'main')}`,
  owner: () => head('ow', '구단주 노태석', '단장실, 첫날 아침') + `<p>“작년에 9위였소. 7월부터는 관중석에 갈매기가 더 많았고.”</p><p class="q">올해는 뭘 보여 주겠소?</p>` + btn('goal:five', '5위 안에 들겠습니다') + btn('goal:kid', '젊은 선수가 뛰는 팀을 만들겠습니다') + btn('goal:none', '겨울이 끝나면 말씀드리겠습니다'),
  first: () => { const p = PEOPLE[0]; return head('dg', p.n, '포수, 34세, 우리 팀에서 12년') + `<p>계약이 끝난 한도겸이 혼자 찾아왔습니다. “단장님, 저 더 뛸 수 있습니다.” 작년 8월부터 벤치에 자주 앉아 있던 선수입니다.</p><p class="q">누구에게 먼저 물어볼까요?</p>` + btn('ask:num', '분석팀 문하린', '숫자를 본다') + btn('ask:eye', '스카우트 조상구', '몸을 본다') + btn('ask:say', p.by, '곁에서 본다'); },
  market: () => {
    const p = person(sel), d = s.deal[sel], left = p.last ? p.last - used(s) : 0;
    let h = s.news.length ? s.news.map(i => `<div class="paper"><b>${person(i).n}, ${person(i).club}와 계약</b><br>${person(i).pos} ${person(i).n}의 다음 팀이 정해졌다.</div>`).join('') : '';
    h += head(p.id, p.n, `${p.pos}, ${p.age}세`) + `<p>${p.rec}</p>`;
    if (s.ring) return h + heard(p, 1) + (ours(d) ? `<p class="note">${p.n} 선수와 계약했습니다.</p>` : d ? `<p class="note">${p.n} 선수는 ${p.club}로 갔습니다.</p>` : '') + btn('ring', s.ring === 'phone' ? '전화가 울립니다. 받는다' : '누가 문을 두드립니다. 연다', '', 'main');
    if (d) h += heard(p, 1) + `<p class="note">${d === 'L' ? '계약했습니다. ' + p.tL + '.' : d === 'M' ? '계약했습니다. ' + p.tM + '.' : d === 'no' ? `“그 조건이면 다른 데로 가겠습니다.” ${p.n} 선수는 ${p.club}로 갔습니다.` : `${p.club}로 갔습니다.`}</p>`;
    else {
      h += `<p>${p.why}</p>` + (s.act && left ? `<p class="note">일을 ${left}번 더 하면 다른 팀과 계약합니다.</p>` : '') + heard(p, 1);
      const seen = s.seen[sel] || [];
      if (s.act && seen.length < 3) h += '<p class="q">더 알아볼까요?</p>' + ['num', 'eye', 'say'].filter(k => !seen.includes(k)).map(k => btn('look:' + k, SRC[k].t, srcName(p, k))).join('');
      if (s.act) h += '<p class="q">계약할까요?</p>' + ['L', 'M'].map(k => { const c = k === 'L' ? p.cL : p.cM; return btn('offer:' + k, p['t' + k], c > s.cash ? `한 해 ${c}억, 돈이 모자람` : `한 해 ${c}억`, '', c > s.cash ? 'disabled' : ''); }).join('') + '<p class="dim">제안은 한 번뿐입니다. 조건이 마음에 안 들면 다른 팀으로 갑니다.</p>';
    }
    const n = PEOPLE.filter(q => open(s, q)).length;
    const tip = s.act && n ? '<p class="dim">야구장에서 다른 선수를 누르면 옮겨 갑니다. 얼굴 옆 점은 들은 말의 수, 빨간 표시는 떠날 때입니다.</p>' : '';
    if (sure) return h + tip + `<p class="q" id="ask" tabindex="-1">일이 ${s.act}번 남았습니다. 겨울을 끝낼까요?</p><p>아직 계약하지 않은 ${n}명은 모두 다른 팀으로 갑니다.</p>` + btn('stay', '더 해 본다') + btn('end', '끝내고 캠프로 떠난다');
    return h + tip + (s.act && n ? btn('sure', '여기서 겨울을 끝낸다', '', 'quiet') : btn('end', '캠프로 떠난다', '', 'main'));
  },
  phone: () => head('ow', '구단주의 전화', '밤 열 시 십 분') + `<p>“배시온이 시장에 나왔다면서? 그 친구 유니폼이면 매장 줄이 등대까지 설 거요.”</p><p class="q">데려올 거요?</p>` + btn('own:y', '잡겠습니다') + btn('own:l', '알아보고 말씀드리겠습니다') + btn('own:n', '그 돈이면 두 명을 데려오겠습니다'),
  kid: () => { const d = s.deal.dh; return head('ga', '윤가온', '유격수, 22세') + (d === 'L' ? `<p>윤가온이 문 앞에 서 있습니다. 구도현의 계약 소식을 버스에서 봤다고 합니다.</p><p class="q">저는 이제 어디서 뛰나요?</p>` + btn('kid:race', '캠프에서 도현이하고 겨뤄 봐라') + btn('kid:wait', '올해는 2군에서 매일 뛰자') : `<p>윤가온이 문 앞에 서 있습니다. 손에 든 글러브가 새것입니다.</p><p class="q">내년 유격수, 저 맞습니까?</p>` + btn('kid:yours', '네 자리다') + btn('kid:race', '캠프에서 겨뤄서 정하자') + (d ? '' : btn('kid:dh', '구도현을 데려올까 생각하고 있다'))); },
  camp: () => `<h2 tabindex="-1">2월, 남쪽 캠프</h2><p>선수단이 떠났습니다. 구단에서 올해 쓸 돈 한 가지를 고르라고 합니다.</p><p class="q">어디에 쓸까요?</p>` + btn('camp:care', '트레이너를 한 명 더 데려온다') + btn('camp:farm', '2군 구장에 조명을 단다') + btn('camp:fan', '아이들 외야석을 공짜로 연다'),
  night: () => {
    const i = s.n, id = s.ids[i], p = person(id), day = [40, 88, 131][i];
    return `<div class="night"><p class="dim" tabindex="-1">${['5월 어느 금요일', '7월 어느 토요일', '9월 어느 수요일'][i]}, 지금 ${s.out.path[day]}위</p><p>${nightText(s, id)}</p></div>` + (i === 1 ? `<p class="q">오늘 밤 누구를 찾아갈까요?</p>` + (ours(s.deal[id]) ? btn('visit:p', p.n) : '') + btn('visit:g', '윤가온') + btn('visit:s', '아무도 없는 관중석') : btn('next', i ? '시즌 마지막 날로' : '7월로', '', 'main'));
  },
  visit: () => { const p = person(s.ids[1]), t = {p: `${p.n} 선수 방에 갔습니다. 야구 이야기는 하지 않았습니다. 나올 때 문 앞까지 따라 나왔습니다.`, g: '윤가온은 실내 훈련장에 혼자 있었습니다. 공을 서른 개쯤 올려 줬습니다. 고맙다는 말은 다음 날 문자로 왔습니다.', s: '맨 위 줄에 앉아 있었습니다. 청소하던 분이 옆에 와서 작년보다는 낫다고 했습니다.'}[s.f.visit]; return `<p class="say" tabindex="-1">${t}</p>` + btn('next', '9월로', '', 'main'); },
  end: () => {
    const o = s.out, tried = PEOPLE.filter(p => (s.seen[p.id] || []).length || ours(s.deal[p.id]) || s.deal[p.id] === 'no'), n = tried.filter(p => right(s, p.id)).length, f = s.f, kidOK = ours(s.deal.mj) || f.kid === 'yours' && !f.broke;
    const boss = f.goal === 'five' ? (o.rank <= 5 ? '“5위 안이라고 했지. 약속을 지켰소. 내년 돈 이야기는 편하게 합시다.”' : '“5위 안이라고 했소. 나는 그 말을 기억하고 있었고.” 구단주는 악수를 하고 먼저 나갔습니다.') : f.goal === 'kid' ? (kidOK ? '“젊은 애들 이름을 이제 나도 외우겠소. 그거면 됐소.”' : '“젊은 팀이라더니, 기억나는 젊은 이름이 없소.”') : (o.rank <= 5 ? '“말을 아끼더니 5위 안에 들었군. 내년에는 먼저 말해 주시오.”' : '“겨울이 끝나면 말해 준다더니, 가을이 다 갔소.”');
    const more = [f.own === 'y' && !ours(s.deal.so) ? '구단주가 덧붙였습니다. “배시온은 잡겠다고 하지 않았소?”' : f.own === 'y' && ours(s.deal.so) ? '매장에는 배시온 유니폼이 걸려 있습니다.' : '', f.broke ? '윤가온은 인사만 하고 지나갑니다. “네 자리다”라는 말을 듣고 한 달 만에 구도현이 왔습니다.' : f.kid === 'yours' ? '윤가온은 시즌이 끝난 날 새 글러브를 다 닳은 채로 들고 왔습니다.' : '', f.camp === 'fan' ? '외야석에서 여름을 보낸 아이들이 마지막 날 종이 등대를 흔들었습니다.' : ''].filter(Boolean);
    const st = CLUBS.map((c, i) => [c, o.win[i], i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]);
    return `<p class="dim">${o.win[0]}승 ${144 - o.win[0]}패</p><h1 class="big" tabindex="-1">${o.rank}위${o.rank <= 5 ? ', 가을야구' : ''}</h1><svg id="run" tabindex="0" role="slider" aria-label="경기마다의 순위" aria-valuemin="1" aria-valuemax="144"></svg><p class="dim" id="read"></p>` + head('ow', '구단주 노태석', '시즌이 끝난 날') + `<p>${boss}</p>${more.map(x => `<p>${x}</p>`).join('')}<h2 class="sub">그 겨울의 여섯 사람</h2><p>내가 살펴본 ${tried.length}명 가운데 ${n ? n + '명을 제대로 봤습니다.' : '제대로 본 사람은 없었습니다.'}</p>` +
      PEOPLE.map(p => { const d = s.deal[p.id]; return `<div class="truth">${head(p.id, p.n, d === 'L' ? '우리 팀, ' + p.tL : d === 'M' ? '우리 팀, ' + p.tM : d === 'no' ? '내 제안을 거절하고 ' + p.club : p.mine ? '붙잡지 않아 ' + p.club : p.club, 'h3')}<p>${p.truth[s.w[p.id]]}</p>${(s.seen[p.id] || []).length ? `<p class="dim">그때 들은 말</p>${heard(p)}` : '<p class="dim">아무에게도 물어보지 않았습니다.</p>'}</div>`; }).join('') +
      `<details><summary>올해 순위표</summary><table><thead><tr><th scope="col">순위</th><th scope="col">팀</th><th scope="col">승</th></tr></thead><tbody>${st.map((x, i) => `<tr class="${x[2] ? '' : 'me'}"><td>${i + 1}</td><td>${x[0]}${x[2] ? '' : ' (우리)'}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table></details>` + btn('new', '다른 겨울을 산다', '', 'main') + '<p class="dim">새 겨울에는 같은 이름이라도 다른 사정을 안고 있습니다.</p>';
  }
};
let at = 143;
function chart() {
  const g = $('run'); if (!g) return;
  const W = g.clientWidth, H = 144, L = 40, x = i => L + i / 143 * (W - L - 8), y = r => 12 + (r - 1) / 9 * (H - 44), p = s.out.path;
  g.setAttribute('viewBox', `0 0 ${W} ${H}`);
  g.innerHTML = [1, 5, 10].map(r => `<path d="M${L} ${y(r)}H${W - 8}" stroke="${r === 5 ? '#123c2c' : '#dcd8cc'}" ${r === 5 ? 'stroke-dasharray="4 4"' : ''}/><text x="0" y="${y(r) + 5}">${r}위</text>`).join('') + `<polyline fill="none" stroke="#c3231c" stroke-width="2.5" stroke-linejoin="round" points="${p.map((r, i) => x(i) + ',' + y(r)).join(' ')}"/><path d="M${x(at)} 8V${H - 28}M${L} ${y(p[at])}H${W - 8}" stroke="#1b1d1a"/><circle cx="${x(at)}" cy="${y(p[at])}" r="5" fill="#c3231c" stroke="#fff" stroke-width="2"/><text x="${L}" y="${H - 4}">1경기</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">144경기</text>`;
  const t = `${at + 1}번째 경기 뒤 ${p[at]}위`; $('read').textContent = t; g.setAttribute('aria-valuenow', at + 1); g.setAttribute('aria-valuetext', t);
}
const move = i => { at = Math.max(0, Math.min(143, Math.round(i))); chart(); };
const point = e => { const g = e.target.closest('#run'); if (!g) return; const r = g.getBoundingClientRect(); move((e.clientX - r.left - 40) / (r.width - 48) * 143); };
// 화면이 바뀌면 키보드 위치를 새 제목으로 옮긴다. 말을 들었을 때는 그 말만 읽어 준다
function draw(top, focus) {
  bar(); $('card').innerHTML = V[s ? s.step : 'title'](); chart();
  const f = focus && (sure ? $('ask') : document.querySelector('#card [tabindex="-1"]')); if (f) f.focus({preventScroll: true});
  if (top) { $('desk').scrollTop = 0; scrollTo(0, 0); }
}
// 두 번 일하면 구단주가 전화하고, 다섯 번 일하면 윤가온이 온다
function after() { if (used(s) >= 2 && !s.f.phoned && open(s, person('so'))) { s.f.phoned = 1; s.ring = 'phone'; } else if (used(s) >= 5 && !s.f.met) { s.f.met = 1; s.ring = 'kid'; } }
const $q = () => { const p = person(sel), k = s.seen[sel].at(-1); return srcName(p, k) + ', ' + p.s[k][s.w[sel]]; };
function act(a) {
  const [k, v] = a.split(':'); let top = true, tell = ''; was = s && {act: s.act, cash: s.cash}; sure = k === 'sure'; if (s && !['end', 'sure', 'stay'].includes(k)) s.news = [];
  if (k === 'new') { s = globalThis.fresh(Math.random() * 2 ** 31 | 0); sel = 'jh'; was = null; at = 143; }
  else if (k === 'sure' || k === 'stay') top = false;
  else if (k === 'goal') { s.f.goal = v; s.step = 'first'; }
  else if (k === 'ask') { look(s, 'dg', v, 1); fresh1 = 'dg' + v; sel = 'dg'; s.step = 'market'; }
  else if (k === 'look') { look(s, sel, v); fresh1 = sel + v; top = false; tell = $q(); after(); if (s.news.length) top = true; }
  else if (k === 'offer') { const ok = offer(s, sel, v); tell = ok ? '계약했습니다.' : '제안을 거절했습니다.'; after(); }
  else if (k === 'ring') { s.step = s.ring; s.ring = null; }
  else if (k === 'own') { s.f.own = v; s.step = 'market'; }
  else if (k === 'kid') { s.f.kid = v; s.step = 'market'; }
  else if (k === 'end') { close(s); s.news = []; s.step = 'camp'; }
  else if (k === 'camp') { s.f.camp = v; s.out = season(s); s.ids = nights(s); s.n = 0; s.step = 'night'; }
  else if (k === 'visit') { s.f.visit = v; s.step = 'visit'; }
  else if (k === 'next') { if (s.n === 2) s.step = 'end'; else { s.n++; s.step = 'night'; } }
  s.sel = sel; save(); draw(top, true); $('live').textContent = tell;
  if (sure) $('card').lastElementChild.scrollIntoView({block: 'end'});
  if (k === 'look') { const n = document.querySelector('.said .new'); if (n) n.scrollIntoView({block: 'nearest'}); }
}
$('card').addEventListener('click', e => { const b = e.target.closest('[data-a]'); const now = Date.now(); if (!b || b.disabled || now - last < 250) return; last = now; act(b.dataset.a); });
$('card').addEventListener('pointerdown', point);
$('card').addEventListener('pointermove', point);
$('card').addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -12, PageUp: 12, Home: -999, End: 999}[e.key]; if (d && e.target.id === 'run') { e.preventDefault(); move(at + d); } });
$('spots').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && s && s.step === 'market' && !s.ring) { sel = b.dataset.p; s.sel = sel; s.news = []; fresh1 = null; was = null; sure = false; save(); draw(); $('desk').scrollTop = 0; const again = document.querySelector(`[data-p="${sel}"]`); if (again) again.focus({preventScroll: true}); $('live').textContent = `${person(sel).pos} ${person(sel).n}`; } });
addEventListener('resize', chart);
const start = d => { try { s = d && d.s || JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; } if (s && !V[s.step]) s = null; if (s) sel = s.sel || 'jh'; draw(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({s})); if (hot && hot.ready) hot.ready(start); else start();
}
