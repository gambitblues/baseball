{
const $ = id => document.getElementById(id), KEY = 'winter20-v12', GAP = navigator.webdriver ? 20 : 250;
let s = null, sel = null, fresh1 = null, sure = false, last = 0, lastA = [-99, -99, ''];
const face = (k, mood) => Reactions.portrait(Face.of(s, k), mood);
const mk = () => s ? s.mk : [], team = () => s && s.G ? s.G.names[0]   : '', year = () => Y0 + (s ? s.y : 0);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(s)); $('warning').hidden = true; }
  catch { $('warning').hidden = false; }
}
const btn = (a, t, r = '', c = '', d = '') => `<button class="go ${c}" data-a="${a}" ${d}><span>${t}</span>${r ? `<small>${r}</small>` : ''}</button>`;
const srcName = (p, k) => k === 'say' ? p.by : s.org ? `${k === 'num' ? '전력분석팀장' : '스카우트팀장'} ${Club.nm(s, k === 'num' ? 'ana' : 'sct')}` : SRC[k].who;
let pg = '';
// 메인 화면인 단장실에 있을 수 있는 때
const canHome = () => !!(s && s.G && s.org && !s.fd && !s.ho && !(s.rf && s.step !== 'card') && !['title', 'offers', 'found', 'imports', 'event', 'fired', 'off', 'final', 'heir', 'cent'].includes(s.step));
// ── 이어하기, 새로 하기, 저장 칸 ── kept: 처음 화면에서 기다리는 하던 판. scr: new 새로 하기 전에, load 불러오기, put:칸·get:칸 확인
let kept = null, scr = '', said = '', out = '', got = null;
// 예전 판에 남은 옛 연고지 이름을 지금 이름으로
const renamed = t => t && t.replaceAll('목포', '제주');
const ON = 'winter20-on', onair = v => { try { v ? sessionStorage.setItem(ON, 1) : sessionStorage.removeItem(ON); } catch (e) {} }, wasOn = () => { try { return !!sessionStorage.getItem(ON); } catch (e) { return false; } };
const tagOf = q => { const ended = ['final', 'heir', 'cent'].includes(q.step), g = (q.gens || []).length + (q.gd ? 0 : 1); return q.step === 'offers' ? '팀 고르는 중' : `${q.G.names[0]}, ${Y0 + q.y}년${ended ? ' 마침' : ''}${g > 1 ? `, ${g}대` : ''}`; };
const metaOf = q => ({t: tagOf(q), at: new Date().toLocaleString('ko-KR', {month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'})});
const slots = (a, f) => Saves.list.map((m, i) => btn(`${a}:${i + 1}`, `${i + 1}번 칸${f ? f(m) : ''}`, m ? `${m.t}<br>${m.at}` : '비어 있음', 'slot', a === 'get' && !m || !Saves.read() ? 'disabled' : '')).join('');
function shelf() {
  const [k, n] = scr.split(':'), m = n && Saves.list[n - 1], cur = s || kept, H = t => `<h2 tabindex="-1">${t}</h2>`, no = Saves.ok() ? '' : '<p class="note">이 브라우저에서는 저장 칸을 쓸 수 없어요. 하던 판은 저절로 저장돼요.</p>';
  if (k === 'new') return H('새로 하기') + `<p>하던 판: <b>${tagOf(cur)}</b></p><p>새로 시작하면 이 판은 사라져요. 칸에 남겨 둘까요?</p>` + (no || slots('keepnew', m => m ? '에 덮어쓰고 시작' : '에 남기고 시작')) + btn('new!', '남기지 않고 새로 하기') + btn('back', '돌아가기', '', 'main');
  if (k === 'put') return H(`${n}번 칸에 덮어쓸까요?`) + `<p>지금 들어 있는 판: <b>${m.t}</b></p><p>덮어쓰면 되돌릴 수 없어요.</p>` + btn('put!:' + n, '덮어쓴다') + btn('back', '그만둔다', '', 'main');
  if (k === 'get') return H(`${n}번 칸을 불러올까요?`) + `<p>불러올 판: <b>${m.t}</b></p><p>지금 하던 판: <b>${tagOf(cur)}</b></p><p>지금 하던 판은 사라져요. 아까우면 먼저 다른 칸에 저장해 주세요.</p>` + btn('get!:' + n, '불러온다') + btn('back', '그만둔다', '', 'main');
  if (k === 'send') return H('다른 기기로 옮기기') + (said ? `<p class="note" role="status">${said}</p>` : '') + `<p>내보낼 판: <b>${tagOf(cur)}</b></p><p>${Move.canFile() ? '파일로 내보내서 다른 기기로 보내거나, 글자로 복사해 붙여 넣을 수 있어요.' : '글자로 복사해서 옮길 곳에 붙여 넣어 주세요.'}</p>` + (out ? (Move.canFile() ? btn('mvfile', '파일로 내보내기', '', 'main') : '') + btn('mvcopy', '글자로 복사하기', '', Move.canFile() ? '' : 'main') : '<p>준비하고 있어요.</p>') + btn('back', '돌아가기');
  if (k === 'take') return H('다른 기기에서 가져오기') + (said ? `<p class="note" role="status">${said}</p>` : '') + `<p>내보낸 파일을 고르거나, 복사한 글자를 붙여 넣어 주세요.</p>${btn('mvpick', '파일 고르기', '', 'main')}<input id="mvf" type="file" accept=".txt,text/plain" hidden><label class="mv" for="mvt">복사한 글자</label><textarea id="mvt" rows="3" autocomplete="off" spellcheck="false"></textarea>` + btn('mvpaste', '붙여 넣은 글자로 가져오기') + btn('back', '돌아가기');
  if (k === 'got') return H('이 판을 가져올까요?') + `<p>가져올 판: <b>${tagOf(got)}</b></p>` + (cur ? `<p>지금 하던 판: <b>${tagOf(cur)}</b></p><p>지금 하던 판은 사라져요. 아까우면 먼저 칸에 저장해 주세요.</p>` : '') + btn('mvok', '가져온다', '', cur ? '' : 'main') + btn('back', '그만둔다', '', cur ? 'main' : '');
  if (k === 'load') return H('불러오기') + no + slots('get') + (Move.ok() ? btn('mvtake', '다른 기기에서 가져오기') : '') + btn('back', '돌아가기', '', 'main');
  return H('저장과 불러오기') + (said ? `<p class="note" role="status">${said}</p>` : '') + '<p>하는 판은 누를 때마다 저절로 저장돼요. 칸에 따로 남겨 두면 나중에 그때로 돌아갈 수 있어요.</p>' + (no || '<h3>저장하기</h3>' + slots('put') + '<h3>불러오기</h3>' + slots('get')) + (Move.ok() ? '<h3>다른 기기</h3>' + btn('mvsend', '다른 기기로 옮기기') + btn('mvtake', '다른 기기에서 가져오기') : '') + btn('home', '처음 화면으로') + btn('pg:menu', '돌아가기', '', 'main');
}
const enter = q => { s = q; kept = null; scr = pg = said = ''; sel = s.sel || null; fresh1 = null; sure = false; at = 143; touched = false; onair(1); if (canHome()) pg = 'home'; save(); draw(true, true); };
const fail = () => { scr = ''; said = '저장 칸을 쓰지 못했어요. 브라우저의 저장 공간을 확인해 주세요.'; draw(true, true); };
const take = t => Move.unpack(t).then(q => JSON.parse(renamed(JSON.stringify(q)))).then(q => { if (!V[q.step] || !q.mk) throw 0; got = q; scr = 'got'; draw(true, true); }).catch(() => { said = '이 게임에서 내보낸 판이 아니거나, 글자가 중간에 잘렸어요.'; draw(); });
// 판을 다루는 단추면 여기서 끝낸다
function keep(a) {
  const [k, n] = a.split(':'), cur = s || kept; if (k !== 'put!' && k !== 'put') said = '';
  if (k === 'cont') enter(kept);
  else if (k === 'home') { save(); kept = s; s = null; scr = pg = ''; onair(0); draw(true, true); }
  else if (k === 'new' && cur && cur.step !== 'offers') { scr = 'new'; draw(true, true); }
  else if (k === 'new' || k === 'new!') { kept = null; scr = pg = ''; onair(1); act('new'); }
  else if (k === 'keepnew') Saves.put(+n, metaOf(cur), JSON.stringify(cur)).then(() => keep('new!')).catch(fail);
  else if (k === 'load') { scr = 'load'; draw(true, true); }
  else if (k === 'mvsend') { scr = 'send'; out = ''; draw(true, true); Move.pack(cur).then(t => { out = t; if (scr === 'send') draw(); }).catch(() => { scr = ''; said = '이 판을 내보내지 못했어요.'; draw(true, true); }); }
  else if (k === 'mvfile') Move.send(out, '백 번의 겨울 ' + tagOf(cur).replace(/[,.]/g, '')).then(r => { said = r ? '내보냈어요. 옮길 기기에서 ‘다른 기기에서 가져오기’를 누르고 이 파일을 골라 주세요.' : ''; draw(); }).catch(() => { said = '파일로 내보내지 못했어요. 글자로 복사해 주세요.'; draw(); });
  else if (k === 'mvcopy') navigator.clipboard.writeText(out).then(() => { said = '복사했어요. 옮길 곳에서 ‘다른 기기에서 가져오기’를 누르고 붙여 넣어 주세요.'; draw(); }).catch(() => { said = '복사하지 못했어요. 다시 눌러 주세요.'; draw(); });
  else if (k === 'mvtake') { scr = 'take'; draw(true, true); }
  else if (k === 'mvpick') $('mvf').click();
  else if (k === 'mvpaste') take($('mvt').value);
  else if (k === 'mvok') { const q = got; got = null; enter(q); }
  else if (k === 'back') { scr = ''; draw(true, true); }
  else if (k === 'put' && Saves.list[n - 1]) { scr = a; draw(true, true); }
  else if (k === 'put' || k === 'put!') Saves.put(+n, metaOf(s), JSON.stringify(s)).then(() => { scr = ''; said = `${n}번 칸에 저장했어요.`; draw(true, true); }).catch(fail);
  else if (k === 'get' && cur) { scr = a; draw(true, true); }
  else if (k === 'get' || k === 'get!') Saves.get(+n).then(z => { const q = JSON.parse(renamed(z)); if (!V[q.step] || !q.mk) throw 0; enter(q); }).catch(fail);
  else return false; return true;
}
let Office = null;
const heard = (p, mark) => { const k = s.seen[p.id] || []; return k.length ? `<ul class="said">${k.map(x => `<li class="${mark && fresh1 === p.id + x ? 'new' : ''}"><b>${srcName(p, x)}</b>“${p.s[x][s.w[p.id]]}”</li>`).join('')}</ul>` : ''; };
const asks = (p, a, seen) => ['num', 'eye', 'say'].filter(k => !seen.includes(k)).map(k => btn(a + ':' + k, srcName(p, k), SRC[k].t)).join('');
const stats = p => `<dl class="st" aria-label="작년 기록">${p.st.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const cells = g => `<dl class="st">${g.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const club = t => s.G.names[t].split(' ')[0];
// 시즌 화면의 네 칸
const TABS = {now: '이번 달', rank: '순위', team: '우리 팀', ana: '분석', all: '리그'};
const tabs = () => `<div class="tabs" role="tablist">${Object.entries(TABS).map(([k, t]) => `<button role="tab" data-a="tab:${k}" aria-selected="${(s.tab || 'now') === k}">${t}</button>`).join('')}</div>`;
const tableOf = (h, rows, c = '') => `<div class="scroll"><table class="${c}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.me ? 'me' : ''}${r.cut ? ' cut' : ''}">${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const rows = (a, me) => Object.assign(a, {me});
const o3 = v => isFinite(v) ? v.toFixed(3).replace(/^0/, '') : '-';
const one = k => { const t = Sim.table(s.G).filter(x => Lg.lg(s.G.names[x.i]) === k), top = t[0]; return tableOf([Lg.NAME[k], '승', '패', '무', '승률', '게임차'], t.map((x, i) => Object.assign(rows([`${i + 1} ${s.G.names[x.i]}${Stats.form(s.G.teams[x.i])}`, x.w, x.l, x.d, Sim.f3(x.p), i ? ((top.w - x.w + x.l - top.l) / 2).toFixed(1) : '-'], x.i === 0), {cut: i === 2})), 'div'); };
const standing = () => { const k = Lg.lg(s.G.names[0]); return one(k) + one(k === 'C' ? 'S' : 'C') + `<p class="dim">굵은 선 위 세 팀이 가을야구에 가요.${s.G.teams[0].f ? ' 동그라미는 최근 열 경기예요. 찬 것이 승, 빈 것이 패, 줄은 무승부.' : ''}</p>`; };
const roster = () => { const a = Object.values(s.G.ps).filter(p => p.t === 0), b = a.filter(p => p.x.PA > 0).sort((x, y) => y.x.PA - x.x.PA), q = a.filter(p => p.x.O > 0).sort((x, y) => y.x.O - x.x.O), hot = p => s.cast.some(z => z.id === p.id); return `<h2 class="sub">타자</h2>` + tableOf(['이름', '타율', '홈런', '타점', '도루', 'OPS'], b.map(p => rows([`${p.n}<small>${p.pos}</small>`, Sim.f3(Sim.avg(p.x)), p.x.HR, p.x.RBI, p.x.SB, o3(Sim.ops(p.x))], hot(p)))) + `<h2 class="sub">투수</h2>` + tableOf(['이름', '평균자책', '승패', '세·홀', '이닝', '삼진'], q.map(p => rows([`${p.n}<small>${p.pos.replace('투수', '')}</small>`, Sim.era(p.x).toFixed(2), `${p.x.W}-${p.x.L}`, p.x.SV ? p.x.SV + '세' : p.x.HD ? p.x.HD + '홀' : '-', Sim.ip(p.x.O), p.x.K], hot(p)))) + (a.some(hot) ? '<p class="dim">노란 줄은 올해 소식에 나온 선수예요.</p>' : ''); };
const leaders = (G = s.G, cl = t => club(t), me = 0) => `<div class="lead">${['타율', '홈런', '타점', 'OPS', '안타', '도루', '다승', '평균자책', '탈삼진', '세이브', '홀드', 'WHIP'].map(k => `<div><h3>${k}</h3><ol>${(a => { const o = Stats.order(a); return a.map((x, i) => `<li class="${x.p.t === me ? 'me' : ''}"><i>${o[i]}</i><span>${x.p.n} <small>${cl(x.p.t)}</small></span><b>${x.v}</b></li>`).join(''); })(Year.lead(G, k))}</ol></div>`).join('')}</div>`;
// 다른 리그도 같은 표로 본다
const world = () => { const k = s.wv, tabs = `<div class="tabs">${Object.entries(World.LG).map(([i, l]) => `<button data-a="w:${i}" aria-pressed="${k === i}">${l.n}</button>`).join('')}</div>`; if (!k) return tabs; const G = k === 'FUT' && Club.farm(s) || World.season(s.seed, k, year(), Abroad.xs(s)), t = G.teams.map((T, i) => ({...T, i, p: T.w / (T.w + T.l || 1)})).sort((a, b) => b.p - a.p).slice(0, k === 'NPB' ? 12 : 10), ours = Object.values(G.ps).filter(p => s.mem.some(m => m.id === p.id));
  return tabs + (ours.length ? `<h3>우리와 인연이 있는 선수</h3>${ours.map(p => `<p><b>${p.n}</b> ${World.short(k, p.t)}, ${Year.line(p)}</p>`).join('')}` : '') + (k === 'HS' ? tableOf(['전국대회', '우승'], G.cups.map(c => rows([c[0], World.name('HS', c[1])]))) : tableOf(['팀', '승', '패', '무', '승률'], t.map((x, i) => rows([`${i + 1} ${G.names[x.i]}`, x.w, x.l, x.d, Sim.f3(x.p)])))) + leaders(G, i => World.short(k, i), -1); };
const sheet = k => k === 'rank' ? standing() : k === 'team' ? roster() : k === 'ana' ? Office.analysis() : leaders();
const papers = a => a.map(([h, t]) => `<div class="paper"><b>${h}</b><br>${t}</div>`).join('');
const best = () => { const v = p => 'O' in p.x ? p.x.O / 27 * (5.3 - Sim.era(p.x)) : p.x.PA * (Sim.ops(p.x) - .64) * .28; return Object.values(s.G.ps).filter(p => p.t === 0 && (p.x.PA || p.x.O)).sort((a, b) => v(b) - v(a))[0]; };
const head = (k, t, d, h = 'h2', mood = '') => `<div class="who">${face(k, mood)}<div><${h} tabindex="-1">${t}</${h}><p class="dim">${d}</p></div></div>`;

let spent = null;
// 위쪽 단추: 단장실에서는 구단의 방으로, 다른 화면에서는 단장실로
const clubTo = () => canHome() ? pg === 'home' ? ['menu', '구단'] : ['home', '단장실'] : [pg ? '' : 'menu', '구단'];
function bar() {
  const when = !s || ['final', 'fired', 'off', 'heir', 'cent'].includes(s.step) ? '' : s.step === 'offers' ? `${Y0 - 1}년 11월` : `${Days.year(s)}년 ${Days.label(s)}`;
  $('bar').innerHTML = Lg.show(s && s.step === 'market' ? `<span><img class="b ${spent !== null && spent > s.act ? 'roll' : ''}" src="ball.webp" alt="">${Days.label(s)}</span><span class="rt"><b>${s.cash}억</b><button data-club>${clubTo()[1]}</button></span>` : `<span>${s && s.step === 'offers' ? '어느 팀으로' : s ? team() : '백 번의 겨울'}</span><span class="rt">${when}${s && s.org && !['offers', 'final', 'fired', 'off', 'heir', 'cent'].includes(s.step) ? `<button data-club>${clubTo()[1]}</button>` : ''}</span>`);
  // 겨울에는 빈 구장, 경기 날에는 관중이 찬 구장, 7월에는 비. 지붕이 있으면 비가 와도 그대로다. 가을야구는 그 경기가 열리는 곳
  const night = !!s && ['month', 'day', 'fall'].includes(s.step), q = s && s.step === 'fall' && s.ps.now, home = s?.step === 'day' && s.se.today ? s.G.names[s.se.today.h] : q ? s.G.names[q.hi] : team() || '잠실', P = Lg.of(home), wet = night && (s.step === 'month' && s.se.m === 3) && !P.dome, day = !s || night || ['offers', 'end', 'fired', 'off', 'final', 'heir', 'cent'].includes(s.step) || s.se ? 'game' : 'clear', src = `parks/${P.look}-${wet ? 'rain' : day}.webp`;
  Broadcast.show(s, pg);
  if (s && $('tv').hidden && $('view').getAttribute('src') !== src) $('view').src = src; $('park').setAttribute('aria-label', P.park);
  $('rain').hidden = $('storm').hidden = !wet; $('park').className = !s ? 'tall' : ($('tv').hidden ? '' : 'tv') + (wet ? ' wet' : ''); $('spots').hidden = !$('tv').hidden || !!(s && s.se);
  spent = s ? s.act : null;
  const live = !pg && s && s.step === 'market' && !s.ring;
  $('spots').innerHTML = pg || !s || ['offers', 'winter', 'office', 'found', 'squad', 'imports', 'farm', 'style', 'fcamp', 'roster', 'camp', 'exh', 'fired', 'off', 'final', 'heir', 'cent'].includes(s.step) ? '' : mk().map(p => {
    const d = s && s.deal[p.id], us = ours(d), off = d === 'no' || d === 'gone';
    const n = s ? (s.seen[p.id] || []).length : 0, left = live && !d && p.last ? p.last - used(s) : 0;
    const label = `${p.pos} ${p.n}` + (us ? ', 계약함' : off ? ', 다른 팀으로 감' : (n ? `, ${n}명에게 물어봄` : '') + (left ? `, 곧 다른 팀으로 떠남` : ''));
    return `<button class="spot ${live && sel === p.id ? 'on' : ''} ${us ? 'ours' : ''} ${off ? 'away' : ''}" style="left:${p.x}%;top:${p.y}%" data-p="${p.id}" ${live ? '' : 'disabled'} aria-pressed="${!!live && sel === p.id}" aria-label="${label}"><i>${face(p.id, us ? 'joy' : d === 'no' ? 'anger' : '')}${us ? '<u>계약</u>' : left && left < 3 ? '<u>곧 떠남</u>' : ''}</i><span>${!off ? p.n : !p.mine ? '떠남' : '빈 자리'}</span></button>`;
  }).join('');
}
const pickOf = a => a[(s.seed + s.y * 7) % a.length], clampRank = v => Math.max(1, Math.min(8, v || 2));
const HANG = ['편의점에 갔어요. 야구 얘기는 안 하고 라면만 먹었어요.', '목욕탕에 갔어요. 등을 밀어 주는데 너무 세서 눈물이 났어요.', '탁구를 쳤어요. 일부러 져 주는 것 같아서 더 기분이 나빴어요.', '관중이 다 빠질 때까지 더그아웃에 앉아 있었어요. 해바라기씨를 한 봉지 다 먹었고요.', '국밥을 먹었어요. 계산은 서로 하겠다고 하다가 사장님이 정해 주셨어요.'];
const VISIT = () => { const v = s.f.visit; return v === 's' ? '빈 관중석에 앉아 있었어요. 청소하시던 분이 음료수를 하나 주셨어요.' : `${s.G.ps[v].n} 선수랑 ${HANG[s.y % 5]}`; };
const V = {
  title: () => scr ? shelf() : Panels.title(kept ? btn('cont', '이어하기', tagOf(kept), 'main') + btn('new', '새로 하기') + (Saves.list.some(Boolean) || Move.ok() ? btn('load', '불러오기') : '') : btn('new', '구단 선택하기', '', 'main') + (Saves.list.some(Boolean) ? btn('load', '불러오기') : Move.ok() ? btn('mvtake', '다른 기기에서 가져오기') : '')),
  offers: () => `<h2 tabindex="-1">어느 팀을 맡을까요?</h2><p>${Y0}년, 열여섯 팀이 두 리그로 나뉘어 함께 출발해요. 선수는 지명으로 똑같이 모아요.</p>` + ['C', 'S'].map(k => `<h3>${Lg.NAME[k]}</h3>` + s.of.filter(o => Lg.lg(o.n) === k).map(o => { const O = LINES.own[Lg.city(o.n)], q = Style.of(o.n); return Office.fold('of' + o.t, o.n, Style.MARKET[q.market][0], Office.parkOf(o.n) + head(O.f, '구단주 ' + O.n, O.d, 'h3') + `<p>“${O.hi}”</p><p>${Style.PHIL[q.phil][0]}. ${Style.PHIL[q.phil][1]} ${Style.LEAN[q.lean]}.</p>` + btn('take:' + o.t, '이 팀을 맡는다', '', 'main')); }).join('')).join(''),
  market: () => {
    const p = person(s, sel), d = s.deal[sel], left = p.last ? p.last - used(s) : 0, n = s.mk.filter(q => open(s, q)).length, seen = s.seen[sel] || [];
    if (draft) {
      const approval = Nod.got(s, sel, draft);
      const cost = /^(cut|no)$/.test(approval?.st) ? approval.a : p['c' + draft];
      return head(p.id, p.n, 'FA 계약 제안') +
        `<h3>${p['t' + draft]}</h3>` + cells([['연봉', cost + '억'], ['수락 후 예산', (Fin.r1(s.cash - cost)) + '억']]) +
        '<p>거절하면 다른 팀으로 가요. 제안한 뒤에는 되돌릴 수 없어요.</p>' +
        btn('confirm', '계약 제안하기', '', 'main') + btn('cancel', '조건 다시 보기');
    }
    let h = s.news.map(i => `<div class="paper"><b>${person(s, i).n}, ${person(s, i).club}로</b><br>기다리다 다른 팀과 계약했어요.</div>`).join('') + head(p.id, p.n, `${p.pos}, ${p.age}세`, 'h2', ours(d) ? 'joy' : d === 'no' ? 'anger' : '');
    const done = {L: `계약했어요! ${p.tL}.`, M: `계약했어요! ${p.tM}.`, no: `“그 조건이면 다른 팀에 갈게요.” ${p.club}로 갔어요.`, gone: `${p.club}로 갔어요.`}[d];
    if (!s.ring && !d) h += stats(p) + (q => q && 'O' in q.x ? `<p class="dim">던지는 공은 ${Found.pitches(q, year()).map(x => x.n).join(', ')}. 최고 ${Found.topVelo(q)}km.</p>` : '')(s.G.ps[p.id]) + `<p>${p.why}</p>` + (s.act && left ? `<p class="note">${Math.ceil(left / 2)}주쯤 뒤에는 다른 팀으로 가요.</p>` : '');
    h += heard(p, 1);
    if (d && !(d === 'gone' && s.news.includes(sel))) h += `<p class="note">${done}</p>`;
    const said = ['L', 'M'].map(k => [k, Nod.got(s, sel, k)]).filter(x => x[1]); if (said.length) { const O = Career.own(s); h += said.map(([, e]) => head(O.f, '구단주 ' + O.n, '', 'h3') + `<p>“${e.t}”</p>` + (e.st === 'no' && !d ? '<p class="dim">총액 60억 아래는 단장이 혼자 정할 수 있어요.</p>' : '')).join(''); }
    if (s.ring) return h + btn('ring', s.ring === 'event' && s.now.tel ? '전화 받기' : '문 열어 주기', s.ring === 'event' && s.now.tel ? '전화가 와요' : '누가 왔어요', 'main');
    if (s.nod && s.nod.id === sel && !d) { const O = Career.own(s), c = s.nod.how === 'L' ? p.cL : p.cM; return head(O.f, '구단주 ' + O.n, '구단주실') + `<p>${p.n}, ${s.nod.how === 'L' ? p.yL : p.yM}년에 총액 ${Nod.total(p, s.nod.how)}억이에요. 60억 이상 계약은 구단주가 도장을 찍어야 해요.</p><p class="q">뭐라고 설득할까요?</p>` + Object.entries(Nod.WHY).map(([k, t]) => btn('nod:' + k, t)).join('') + btn('nod:back', '조금 더 생각해 본다'); }
    if (!d && (s.act || said.length)) {
      if (s.act && seen.length < 3) h += `<p class="q">${seen.length ? '더' : '누구한테'} 물어볼까요?</p>` + asks(p, 'look', seen);
      if (p.sal && !p.mine ) h += `<p>작년 연봉은 ${Squad.won(p.sal)} 원. ${Squad.keepN(p.sal) ? `데려오면 ${Squad.keepN(p.sal)}명을 묶고, 나머지 가운데 한 명을 보상으로 줘야 해요.` : '보상선수는 없어요.'}</p>`;
      h += '<p class="q">계약할까요?</p>' + ['L', 'M'].map(k => { const e = Nod.got(s, sel, k), cut = e && /cut|no/.test(e.st), c = cut ? e.a : k === 'L' ? p.cL : p.cM, no = c > s.cash || !s.act && !e, N = Nod.need(p, k); return btn('offer:' + k, p['t' + k] + (cut ? ', 깎아서' : ''), `1년에 ${c}억${c > s.cash ? ', 돈이 모자라요' : !s.act && !e ? ', 시간이 없어요' : N && !e ? `, 총액 ${Nod.total(p, k)}억. 구단주 재가` : ''}`, '', no ? 'disabled' : ''); }).join('') + '<p class="dim">선수가 거절하면 다른 팀으로 가요.</p>';
    }
    if (s.act && n && !s.f.tour && !s.log.length) h += '<p class="note">야구장에서 다른 선수도 눌러 보세요.</p>';
    if (s.act) h += btn('wk', '이번 주를 이대로 보낸다', `남은 주 ${Math.ceil(s.act / 2)}번`);
    if (sure) return h + `<p class="q" id="ask" tabindex="-1">아직 ${Math.ceil(s.act / 2)}주가 남았어요. FA 시장을 떠날까요?</p><p>계약 안 한 선수는 다른 팀으로 가요.</p>` + btn('stay', '더 할래요') + btn('end', '그만할게요');
    return h + (s.act && n ? btn('sure', '겨울 끝내기', '', 'quiet') : btn('end', '봄으로 넘어가기', '', 'main'));
  },
  winter: () => {
    const L = s.log.at(-1), O = Career.own(s), C = Object.entries(s.ct).filter(([i]) => s.G.ps[i] && s.G.ps[i].t === 0).sort((a, b) => b[1].a - a[1].a), fresh = !L || s.mem.some(m => m.k === 'newteam' && m.y === s.y - 1) || s.g0 === s.y && s.y > 0, t = fresh ? O.hi : s.tr < 36 ? pickOf(O.low) : pickOf(L.rk && L.rk <= 3 ? O.good : O.bad);
    const one = !s.log.length && s.y === 0;
    return `<h2 tabindex="-1">${year() - 1}년 겨울</h2>` + (one ? `<p>${team()}의 첫 단장이 됐어요. 아직 선수도 기록도 없어요. 오늘부터 생기는 거예요.</p>` :
      (fresh ? `<p>${team()} 단장이 됐어요. 작년 성적은 ${9 - clampRank(s.last9)}위예요.</p>` : '') + (s.hand && s.hand.y === s.y ? papers([['책상 서랍에 있던 메모', s.hand.t.join('<br>')]]) : '') + papers(s.nw.slice(0, 4).map(x => [x[0], x[1]])) + cells([['쓸 수 있는 돈', s.cash + '억'], ['이미 약속한 연봉', s.owed + '억'], ['계약한 선수', C.length + '명']]) +
      (C.length ? `<details><summary>계약한 선수 보기</summary>${tableOf(['이름', '1년', '남은 계약'], C.map(([i, c]) => rows([`${s.G.ps[i].n}<small>${s.G.ps[i].age}세</small>`, c.a + '억', c.y + '년'])))}</details>` : '')) +
      ((s.rq || []).length ? btn('pg:num', `${s.rq[0].n}의 ${s.rq[0].no}번, 영구결번을 정해 주세요`, s.rq.length + '명') : '') + head(O.f, '구단주 ' + O.n, O.d) + `<p>“${t}”</p><p class="q">${O.q}</p>` + btn('goal:five', '3위 안에 들게요') + btn('goal:win', '우승하겠습니다') + btn('goal:kid', '젊은 선수들을 키울게요') + btn('goal:none', '일단 해 보고 말씀드릴게요');
  },
  event: () => { const e = s.now; return head(e.face || e.id, e.who, e.sub || '단장실') + `<p>${e.t}</p>${e.t2 ? `<p>${e.t2}</p>` : ''}<p class="q">${e.q}</p>` + e.o.map(x => btn('ev:' + x[0], x[1])).join(''); },
  imports: () => Office.imports(),
  office: () => Office.desk(),
  found: () => Office.found(),
  squad: () => Office.squad(),
  style: () => Office.style(),
  farm: () => { const c = s.cp, p = s.G.ps[c.id], m = s.mem.filter(x => x.id === c.id).at(-1); return head(c.id, c.n, `2군 ${c.pos}, ${c.age}세`) + `<p>2군 감독이 보고서를 가져왔어요. ${c.t} ${c.t2}</p>` + (m ? `<p>${Y0 + m.y}년, ${m.t}.</p>` : '') + `<p class="q">“${{start: '올해는 1군 주전으로 쓰겠습니다.', bench: '1군에서 백업으로 쓰겠습니다.', stay: '2군에서 매일 뛰게 하겠습니다.'}[Field.post(s, c)]}”</p><p class="dim">감독 ${Field.name(s)}의 결정이에요.</p>` + btn('farm:ok', '시범경기로', '', 'main'); },
  fired: () => { const o = s.off1; return head(Career.own(s).f, '구단주 ' + Career.own(s).n, '단장실', 'h2', 'anger') + `<p>“${Career.own(s).fire}”</p><p>짐을 싸는데 전화가 왔어요. ${Year.jo(s.G.names[o.t], '이', '가')} 단장을 찾는대요.</p><p class="q">어떻게 할까요?</p>` + btn('fired:team', `${s.G.names[o.t]}로 간다`.replace(/(.)로 간다$/, (_, c) => { const k = (c.charCodeAt(0) - 0xAC00) % 28; return c + (k && k !== 8 ? '으로' : '로') + ' 간다'; })) + btn('fired:tv', '해설위원으로 1년 지낸다') + btn('fired:quit', '야구를 그만둔다'); },
  off: () => { const o = s.off; return `<h2 tabindex="-1">해설위원으로 보낸 한 해</h2><p>마이크 앞에 앉으니 단장실에서는 안 보이던 게 보였어요. ${year()}년 우승은 ${s.G.names[o.champ]}, ${Year.jo(o.old, '은', '는')} ${o.rk}위였어요.</p>` + papers(o.seen.map(x => [`${x[0]} ${x[1]}`, x[2]])) + (Gen.over(s) ? btn('final', '돌아보기', '', 'main') : `<p>겨울이 되자 ${s.G.names[s.off1.t]}에서 연락이 왔어요.</p><p class="q">다시 단장을 해 볼까요?</p>` + btn('fired:team', '다시 해 본다') + btn('fired:quit', '해설이 더 재밌다')); },
  final: () => {
    Gen.close(s); const q = s.st || (s.st = Career.story(s)), L = Gen.log(s), n = L.length, t = q.top, me = Gen.gens(s).at(-1);
    return `<h1 class="big" tabindex="-1">${n}번의 겨울이 지나갔어요</h1><p class="dim">${me.n}대 단장, ${me.a === me.b ? me.a + '년' : `${me.a}년부터 ${me.b}년까지`}</p><p>${q.champs ? `우승 ${q.champs}번, ` : ''}가을야구 ${q.fall}번.${q.teams.filter(x => x !== '해설위원').length > 1 ? ` ${q.teams.filter(x => x !== '해설위원').length}개 팀에서 일했어요.` : ''}</p>` +
      tableOf(['해', '팀', '순위', '승-패', '가을'], L.map(l => rows([Y0 + l.y, l.rk ? l.team.split(' ')[0] : '해설', l.rk ? l.rk + '위' : '-', l.rk ? `${l.w}-${l.l}` : '-', {플레이오프: 'PO', 챔피언십시리즈: 'CS', 한국시리즈: 'KS'}[l.fall] || l.fall || '-'], l.fall === '우승'))) +
      `<h2 class="sub">어떤 단장이었나요</h2>${q.traits.map(x => `<p>${x}</p>`).join('')}${t ? `<p>제일 좋았던 해는 ${Y0 + t.y}년이에요. ${t.best ? `그해 최고 선수는 ${t.best}.` : ''}</p>` : ''}` +
      `<h2 class="sub">함께한 사람들</h2>` + q.people.map(p => `<div class="truth">${head(p.id, p.n, p.now, 'h3', /은퇴/.test(p.now) ? 'hurt' : '')}<ul class="past">${p.a.map(a => `<li><b>${a[0]}</b> ${a[1]}</li>`).join('')}</ul><p>${p.last}</p></div>`).join('') + (Gen.left(s) ? btn('heir', `${me.n + 1}대 단장으로 이어 가기`, '', 'main') : btn('cent', `${s.y + 1}년을 돌아보기`, '', 'main')) + btn('new', '처음부터 다시 하기');
  },
  heir: () => `<h2 tabindex="-1">${Gen.no(s) + 1}대 단장</h2><p>리그도, 기록도, 선수들도 그대로예요. 책상 주인만 바뀌어요.</p><p class="q">어디에서 시작할까요?</p>` + Gen.choices(s).map((c, i) => btn('take2:' + c.t, c.n, `${i ? '' : '앞 단장의 팀, '}올해 ${c.rk}위${c.c ? `, 우승 ${c.c}번` : ''}`)).join('') + btn('final', '돌아가기'),
  cent: () => { const c = Gen.century(s), ks = Object.keys(c.one).filter(k => c.one[k].length); return `<h1 class="big" tabindex="-1">${c.years}년이 지났어요</h1><p>다섯 단장이 일했고, 모두 ${(v => (v >= 1e4 ? Math.floor(v / 1e4) + '억 ' : '') + (v % 1e4).toLocaleString())(Math.round(c.att / 1e4))}만 명이 야구장에 왔어요.</p><h2 class="sub">다섯 단장</h2>${Gen.bosses(c.gens)}<h2 class="sub">우승</h2>${tableOf(['팀', '우승'], c.ch.map(([t, n]) => rows([t, n + '번'], c.gens.some(g => g.t.includes(t)))))}<h2 class="sub">아무도 못 깬 기록</h2><div class="hall">${ks.slice(0, 8).map(k => { const e = c.one[k][0]; return `<div><dt>${k}</dt><dd>${globalThis.__rec.say(k, e[0])}</dd><p><b>${e[1]}</b> ${e[2]}, ${e[3]}년</p></div>`; }).join('')}</div><p>명예의 전당에는 ${c.hof}명${c.hofm ? `, 그 가운데 감독이 ${c.hofm}명` : ''}이 있어요. 영구결번은 ${c.nums}개예요.</p>` + btn('pg:rbl:top', '기록실 둘러보기') + btn('new', '새 리그를 시작하기', '', 'main'); },
  camp: () => `<h2 tabindex="-1">봄 훈련이 시작됐어요</h2><p>남은 예산으로 딱 하나만 할 수 있대요.</p><p class="q">뭘 할까요?</p>` + btn('camp:care', '트레이너 한 명 더 뽑기') + btn('camp:farm', '2군 구장에 조명 달기') + btn('camp:fan', '어린이는 공짜로 들여보내기'),
  month: () => {
    const se = s.se, T = s.G.teams[0], k = s.tab || 'now', top = `<h2 tabindex="-1">${Year.MONTH[se.m]}이 끝났어요</h2><p>${T.w}승 ${T.l}패${T.d ? ` ${T.d}무` : ''}, ${Lg.NAME[Lg.lg(team())]} ${se.ranks.at(-1)}위</p>` + tabs();
    if (k !== 'now') return top + sheet(k);
    return top + Stats.month(s, cells) + (se.mv || []).map(x => `<p class="note">감독이 ${Year.jo(x[1], '을', '를')} 1군에 올리고 ${Year.jo(x[2], '을', '를')} 내렸어요.</p>`).join('') + `<div class="night"><p class="dim">${se.m === 3 ? (Lg.of(team()).dome ? '지붕에 빗소리가 나는 날' : '비 오는 날') : '이달의 장면'}</p><p>${se.scene.t}</p></div>` + papers(se.paper.slice(0, 3)) + (D => D.length ? btn('pg:box', '박스스코어', `올해 ${D.length}경기`) : '')(Year.boxDays(se)) + btn('pg:pr:news', '기사와 팬 반응', `${(s.md || []).filter(x => x.y === s.y && x.m === se.m).length}건`) + (Talk.open(s) ? btn('pg:rm:gm', '단장실에 손님이 와 있어요', Talk.open(s) + '명') : '') + (se.m === 3 && !s.f.visit ? `<p class="q">경기 끝나고 누구를 만날까요?</p>` + s.cast.map(c => s.G.ps[c.id]).filter(p => p && p.t === 0 && !p.farm && !s.mem.some(m => m.k === 'hang' && m.id === p.id)).slice(0, 2).map(p => btn('visit:' + p.id, p.n)).join('') + btn('visit:s', '혼자 있기') : (se.m === 3 ? `<p>${VISIT()}</p>` : '') + btn('card', se.m === 5 ? '신인 지명 회의로' : '이번 달 결정하기', '', 'main'));
  },
  card: () => {
    if (s.se.card.k === 'draft') return Office.draft(s.se.card);
    const c = s.se.card, A = s.se.asked, FACE = {'감독 최창도': 'cd', 투수코치: 'pc', '스카우트 조상구': 'st'};
    return head(c.face || FACE[c.who] || (/^감독/.test(c.who) ? 'cd' : 'gm'), c.who, c.sub || (c.k === 'hurt' ? (s.G.ps[c.id] || person(s, c.id)).pos : '단장실'), 'h2', ({word:'anger', clash:'anger', mgrhot:'hurt'})[c.k]) + `<p>${c.t}</p>${c.t2 ? `<p>${c.t2}</p>` : ''}` + (c.grid ? `<p class="dim">${c.gt}</p>${cells(c.grid)}` : '') +
      (A.length ? `<ul class="said">${A.map((x, i) => { const [w, t] = Year.answer(s, x); return `<li class="${i === A.length - 1 ? 'new' : ''}"><b>${w}</b>“${t}”</li>`; }).join('')}</ul>` : '') +
      (c.asks && A.length < c.asks ? `<p class="q">${A.length ? '한 명 더 물어볼까요?' : '누구한테 물어볼까요?'}</p>` + Year.askList(s).filter(x => !A.includes(x[0])).map(x => btn('say:' + x[0], x[1], x[2])).join('') : '') +
      `<p class="q">${c.q}</p>` + c.o.map(x => btn('pick:' + x[0], x[1], x[2] || '')).join('');
  },
  told: () => `<p class="say" tabindex="-1">${s.se.told}</p>` + btn('go', s.se.card ? `${s.se.rd}라운드로` : s.se.m < 5 ? Year.MONTH[s.se.m + 1] + '로' : '시즌 끝으로', '', 'main'),
  fall: () => {
    if (s.ps.watch) return Live.html(s);
    const p = s.ps, q = p.now, L = p.last, me = Sim.rank(s.G), LN = Lg.NAME[Lg.lg(team())], rest = p.hist.filter(h => h[1] !== 0 && h[2] !== 0), other = rest.length ? `<details><summary>다른 대진</summary>${rest.map(h => `<p>${h[3] ? Lg.NAME[h[3]] + ' ' : ''}${h[0]}, <b>${club(h[1])}</b> ${Math.max(...h[4])}-${Math.min(...h[4])} ${club(h[2])}</p>`).join('')}</details>` : '';
    const games = L ? `<div class="paper"><b>${Year.jo(s.G.names[L.op], '과', '와')} ${L.name}, ${L.g.filter(g => g[0] > g[1]).length + (L.adv && L.hi ? 1 : 0)}승 ${L.g.filter(g => g[0] < g[1]).length + (L.adv && !L.hi ? 1 : 0)}패</b><br>${L.adv ? (L.hi ? '1승을 안고 시작했어요. ' : '상대가 1승을 안고 시작했어요. ') : ''}${L.g.map((g, i) => `<span class="nb">${i + 1}차전 ${g[0]}-${g[1]} ${g[0] > g[1] ? '승' : g[0] < g[1] ? '패' : '무'}</span>`).join(', ')}</div>` : '';
    if (!q) return `<h2 tabindex="-1">${p.champ === 0 ? '한국시리즈 우승!' : L ? `${L.name}에서 멈췄어요` : '가을야구는 못 갔어요'}</h2>` + (L && L.scene ? `<div class="night"><p>${L.scene.t}</p></div>` : '') + games + `<p>${p.champ === 0 ? `${club(0)}에 우승 트로피가 왔어요.` : `올해 우승은 ${s.G.names[p.champ]}.`}</p>` + other + btn('end2', '올해를 돌아보기', '', 'main');
    return `<h2 tabindex="-1">${q.name}${p.live ? ` ${p.live.g.length}차전` : ''}</h2>` + (p.live ? '' : (L && L.scene ? `<div class="night"><p>${L.scene.t}</p></div>` : '') + games + `<p>${LN} ${me}위로 ${L ? '올라왔고' : '마쳤고'}, 상대는 ${Year.jo(s.G.names[q.op], '이에요', '예요')}. 먼저 ${(q.n + 1) / 2}승을 하면 돼요.${q.adv ? (q.hi === 0 ? ' 세 경기 넘게 앞서서 우리가 1승을 안고 시작해요.' : ' 상대가 세 경기 넘게 앞서서 1승을 먼저 가졌어요.') : ''}${q.name === '한국시리즈' ? (q.hi === 0 ? ' 올스타전을 이긴 리그라 홈에서 네 경기를 해요.' : ' 상대 리그가 올스타전을 이겨서 홈에서는 세 경기예요.') : ''}</p>`) + Daily.fallDay(q) + btn('ps:mgr', '경기를 본다', '', 'main') + other;
  },
  end: () => {
    const G = s.G, o = {rank: Sim.rank(G)}, T0 = G.teams[0], f = s.f, hero = best(), se = s.se, tried = s.mk.filter(p => (s.seen[p.id] || []).length || ours(s.deal[p.id]) || s.deal[p.id] === 'no'), rest = s.mk.filter(p => !tried.includes(p)), n = tried.filter(p => right(s, p.id)).length, kidOK = s.kidOK;
    const O = Career.own(s), met = f.goal === 'win' ? s.ps.champ === 0 : f.goal === 'kid' ? kidOK : f.goal === 'five' ? o.rank <= 3 : o.rank <= 3, boss = `“${s.ps.champ === 0 ? O.win : f.goal === 'none' ? (o.rank <= 3 ? O.good[s.y % 2] : O.bad[s.y % 2]) : met ? O.ok : O.no}”`;
    const more = [f.own === 'y' && person(s, f.ownId) ? (ours(s.deal[f.ownId]) ? `${Year.jo(person(s, f.ownId).n, '을', '를')} 데려온 걸 구단주가 여기저기 자랑하고 다녀요.` : `구단주가 ${person(s, f.ownId).n} 얘기를 또 꺼냈어요.`) : '', ...(f.nodT || [])].filter(Boolean);
    const card = p => { const d = s.deal[p.id]; return `<div class="truth">${head(p.id, p.n, ours(d) ? '우리 팀, ' + (d === 'L' ? p.tL : p.tM) : d === 'no' ? '거절하고 ' + p.club : p.club, 'h3')}<p><b>올해 ${Year.yearOf(s, p.id)}</b></p><p>${p.truth[s.w[p.id]]}</p>${heard(p)}</div>`; };
    return `<h1 class="big" tabindex="-1">${o.rank}위${o.rank <= 3 ? '로 가을야구!' : '로 끝났어요'}</h1><p>${T0.w}승 ${T0.l}패${T0.d ? ` ${T0.d}무` : ''}, 승률 ${Sim.f3(Sim.pct(T0))}. ${s.ps.champ === 0 ? '한국시리즈까지 우승했어요.' : s.ps.last ? s.ps.last.name + '까지 갔어요.' : Gen.log(s).length > 1 ? (s.log.at(-2).rk ? `작년에는 ${s.log.at(-2).rk}위였어요.` : '') : '단장으로 보낸 첫 시즌이 끝났어요.'}</p>${s.h2 && s.h2.a.length ? `<details><summary>라이벌과 붙은 성적</summary>${tableOf(['상대', '승', '패', '무'], s.h2.a.map(x => rows([`${x[0].split(' ')[0]}<small>${x[1]}</small>`, x[2], x[3], x[4]])))}</details>` : ''}<svg id="run" tabindex="0" role="slider" aria-label="경기마다 순위" aria-valuemin="1" aria-valuemax="144"></svg><p class="dim" id="read"></p>` + head(O.f, '구단주 ' + O.n, '시즌 마지막 날', 'h2', met || s.ps.champ === 0 ? 'joy' : '') + `<p>${boss}</p>${more.map(x => `<p>${x}</p>`).join('')}` +
      `<h2 class="sub">올해 우리 팀 최고 선수</h2><p><b>${hero.n}</b> ${Year.line(hero)}</p>` +
      (tried.length ? `<h2 class="sub">사실은 이랬어요</h2><p>${tried.length}명 중 ${n ? n + '명을 잘 봤어요.' : '잘 본 선수가 없어요. 사람 보는 거 어렵죠?'}</p>` + tried.map(card).join('') : '') +
      (rest.length ? `<details><summary>못 물어본 선수 ${rest.length}명</summary>${rest.map(card).join('')}</details>` : '') +
      (s.aws ? Office.awards(s.aws) : '') + `<h2 class="sub">올해 뽑은 신인</h2>${(se.picks || []).map((i, n) => G.ps[i] ? `<p>${G.ps[i].rd || n + 1}라운드 <b>${G.ps[i].n}</b> ${G.ps[i].sch}, ${G.ps[i].pos}</p>` : '').join('')}` +
      (se.after ? `<p>5월에 보낸 ${Year.jo(se.after.split(': ')[0], '은', '는')} ${se.after.split(': ')[1]}</p>` : '') +
      `<details><summary>전체 순위</summary>${standing()}</details><details><summary>우리 팀 기록</summary>${roster()}</details><details><summary>리그 기록</summary>${leaders()}</details><details id="wv"${s.wv ? ' open' : ''}><summary>고교, NPB, AAA, MLB 기록</summary>${world()}</details>` + (Gen.over(s) ? btn('final', '지난 해들을 돌아보기', '', 'main') : btn('next', s.fired ? '구단주가 부른다' : '다음 겨울로', '', 'main'));
  }
};
const Daily = makeDaily({s: () => s, btn, head, face, cells, tableOf, rows, off: (t, r) => `<button class="go" disabled><span>${t}</span><small>${r}</small></button>`}); Object.assign(V, Daily.V);
Office = makeOffice({s: () => s, btn, head, face, cells, tableOf, rows, Year, standing, roster, leaders, world, today: () => Daily.today(), home: () => canHome()});
let at = 143, touched = false;
function chart() {
  const g = $('run'); if (!g) return;
  const W = g.clientWidth, H = 144, L = 40, x = i => L + i / 143 * (W - L - 8), y = r => 12 + (r - 1) / 7 * (H - 44), p = s.G.path;
  g.setAttribute('viewBox', `0 0 ${W} ${H}`);
  g.innerHTML = [1, 3, 8].map(r => `<path d="M${L} ${y(r)}H${W - 8}" stroke="${r === 3 ? 'var(--edge)' : 'var(--line)'}" ${r === 3 ? 'stroke-dasharray="4 4"' : ''}/><text x="0" y="${y(r) + 5}">${r}위</text>`).join('') + `<text x="${W - 8}" y="${y(3) - 6}" text-anchor="end">가을야구 선</text>` + `<polyline fill="none" stroke="var(--color-primary)" stroke-width="2.5" stroke-linejoin="round" points="${p.map((r, i) => x(i) + ',' + y(r)).join(' ')}"/>${touched ? `<path d="M${x(at)} 8V${H - 28}M${L} ${y(p[at])}H${W - 8}" stroke="var(--guide)"/>` : ''}<circle cx="${x(at)}" cy="${y(p[at])}" r="6" fill="var(--color-accent)" stroke="var(--color-primary)" stroke-width="2"/><text x="${L}" y="${H - 4}">1경기</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">144경기</text>`;
  const t = `${at + 1}번째 경기 뒤 ${p[at]}위`; $('read').textContent = touched ? t : '그래프를 누르면 그날 순위가 나와요'; g.setAttribute('aria-valuenow', at + 1); g.setAttribute('aria-valuetext', t);
}
const move = i => { touched = true; at = Math.max(0, Math.min(143, Math.round(i))); chart(); };
const point = e => { const g = e.target.closest('#run'); if (!g) return; const r = g.getBoundingClientRect(); move((e.clientX - r.left - 40) / (r.width - 48) * 143); };
// 화면이 바뀌면 키보드 위치를 새 제목으로 옮긴다. 말을 들었을 때는 그 말만 읽어 준다
let draft = '';
// 지나온 화면. 옆으로 밀면 하나 앞으로 돌아간다. 같은 화면 안에서 달이나 경기를 넘긴 것은 쌓지 않는다
let trail = [];
const kin = p => /^(box|sched|now|rbp|rbl|roster:p|find:\w+)/.exec(p)?.[0] || (/^roster/.test(p) ? 'roster' : p);
function step5() {
  const n = trail.length, last = trail[n - 1]; if (!s || scr) { trail = []; return; } if (last && last.p === pg) return;
  if (pg === 'home' || !pg || !last || s.step !== last.st) { trail = [...(pg && pg !== 'home' ? [{p: canHome() ? 'home' : '', st: s.step}] : []), {p: pg, st: s.step}]; if (last && !last.p && pg && pg !== 'home' && last.st === s.step) trail[0] = last; return; }
  if (n > 1 && trail[n - 2].p === pg) trail.pop(); else if (kin(last.p) === kin(pg)) last.p = pg; else trail.push({p: pg, st: s.step}); if (trail.length > 30) trail.splice(1, 1);
}
// ── 아래 메뉴 ── 어디서든 한 번에 간다. 경기를 보는 동안과 아직 팀이 꾸려지기 전에는 숨는다
const DOCK = [['home', '단장실', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', p => p === 'home'], ['roster:1', '선수단', '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3 3 0 010 6M17 14c2.5.5 4 2.5 4 6"/>', p => /^(roster|dep|slot|rec\b)/.test(p)], ['sched', '일정', '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>', p => /^(sched|box)/.test(p)], ['now:rank', '기록', '<path d="M5 20v-7M12 20V4M19 20v-11"/>', p => /^(now|rb|hs|wd|ana)/.test(p)], ['menu', '구단', '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', p => p && p !== 'home']];
function dock() {
  const on = canHome() && !scr && !(s.step === 'day' && s.se.watch) && !(s.step === 'fall' && s.ps && s.ps.watch), d = $('dock'); d.hidden = !on; document.body.classList.toggle('docked', on); if (!on) return; const cur = DOCK.findIndex(x => x[3](pg));
  d.innerHTML = DOCK.map(([p, n, i], j) => `<button type="button" data-go="${p}"${j === cur ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${i}</svg><span>${n}</span></button>`).join('');
}
const prev5 = () => trail.length > 1 && trail.at(-1).p === pg && !['cut', 'refill'].includes(pg) ? trail.at(-2) : null;
function draw(top, focus) {
  if (trail.length) trail.at(-1).y = [scrollY, $('desk').scrollTop];
  if (pg) draft = '';
  if (s && s.G) { if (s.ho) pg = 'cut'; else if (s.rf && s.step !== 'card') pg = 'refill'; } if (pg === 'home' && !canHome()) pg = ''; if (!pg) Office.leave(); step5(); bar(); dock();
  Panels.render(s, pg, Lg.show(s && (scr || pg === 'sv') ? shelf() : s && /^box/.test(pg) ? Daily.boxes(pg.split(':')[1], pg.split(':')[2]) : s && pg ? Office.page(pg) : V[s ? s.step : 'title']()));
  chart(); Live.sync(s, pg || scr);
  const f = focus && (sure ? $('ask') : document.querySelector('#card [tabindex="-1"]')); if (f) f.focus({preventScroll: true});
  if (top) { $('desk').scrollTop = 0; scrollTo(0, 0); }
  Stage.check(s, save);
}
// 두 번 일하면, 그리고 다섯 번 일하면 누가 찾아온다
function after() { const n = (s.ev || []).length; if (used(s) >= [2, 5, 99][n]) { s.now = Career.event(s); if (s.now) s.ring = 'event'; else (s.ev = s.ev || []).push(''); } }
const $q = () => { const p = person(s, sel), k = s.seen[sel].at(-1); return srcName(p, k) + ', ' + p.s[k][s.w[sel]]; };
const toEx = () => { Career.depthUs(s); Camp.exOpen(s); s.step = 'exh'; };
function act(a) {
  if (a.startsWith('offer:') && (!Nod.need(person(s, sel), a.slice(6)) || Nod.got(s, sel, a.slice(6)))) { draft = a.split(':')[1]; return draw(true, true); }
  if (a === 'cancel') {
    const old = draft;
    draft = '';
    draw();
    document.querySelector(`[data-a="offer:${old}"]`)?.focus();
    return;
  }
  if (a === 'confirm') {
    if (!draft) return;
    a = 'offer:' + draft;
    draft = '';
  }
  if (pg === 'home' && !a.startsWith('pg:')) pg = ''; const [k, v] = a.split(':'); let top = true, tell = ''; sure = k === 'sure'; if (s && !['end', 'sure', 'stay'].includes(k)) s.news = [];
  if (k === 'new') { s = globalThis.fresh(Math.random() * 2 ** 31 | 0); s.of = Career.open(s); s.step = 'offers'; sel = null; at = 143; touched = false; }
  else if (k === 'sure' || k === 'stay') top = false;
  else if (k === 'goal') { s.f.goal = v; s.step = 'office'; sel = s.mk[0] ? s.mk[0].id : null; }
  else if (k === 'desk') { Club.settle(s); if (s.fd) { Found.roll(s); s.step = 'found'; } else s.step = 'market'; }
  else if (k === 'squad') { if (v !== 'ok') { const p = Office.unread(); if (p.length) { s.f.un = 1; return draw(true, true); } } s.f.un = 0; Squad.recommend(s); Squad.finish(s); Abroad.imports(s); }
  else if (k === 'pg') pg = a.slice(3);
  else if (Office.ACTS.includes(k)) { const q = Office.act(k, a); if (q === 'FD') { if (v === 'end') { Abroad.imports(s); } } else if (q !== undefined) pg = q; else top = false; }
  else if (k === 'take') { Career.take(s, +v); sel = s.sel || null; }
  else if (k === 'ev') { Career.answer(s, v); s.step = 'market'; }
  else if (k === 'im') { const ph = s.im.ph; Office.act('im', a); top = s.im.ph !== ph; if (top) Office.reset(); if (s.im.done) { Camp.open(s, 's'); s.step = 'roster'; } }
  else if (k === 'w') { s.wv = s.wv === v ? '' : v; top = false; }
  else if (k === 'farm') { Career.place(s, s.cp.id, Field.post(s, s.cp)); s.cp = null; toEx(); }
  else if (k === 'st5') { s.f.say5 = Style.choose(s, v); Field.camp(s); s.step = 'camp'; }
  else if (Daily.ACTS.includes(k)) { const q = Daily.act(k, a); if (!q) top = false; else if (q === 'style' || q === 'winter' || q === 'month') { s.step = q; s.tab = 'now'; } else if (q === 'after') { s.cp = Career.camp(s); if (s.cp) s.step = 'farm'; else toEx(); } else if (q === 'open') { Year.begin(s); s.step = 'day'; } }
  else if (k === 'wk') { const n = used(s) % 2 ? 1 : 2; for (let i = 0; i < n && s.act; i++) spend(s); after(); }
  else if (k === 'next') { if (s.fired) { s.off1 = Career.offers(s); s.step = 'fired'; } else { const r = s.log.at(-1).rk; Career.rollover(s); if (r > 3) { Camp.open(s, 'f'); s.step = 'fcamp'; } } sel = s.sel || sel; }
  else if (k === 'final') { Gen.close(s); s.step = 'final'; }
  else if (k === 'heir' || k === 'cent') s.step = k;
  else if (k === 'take2') { const rk = Gen.next(s, +v); if (rk > 3) { Camp.open(s, 'f'); s.step = 'fcamp'; } sel = s.sel || null; at = 143; touched = false; }
  else if (k === 'fired') { s.fired = 0; if (v === 'quit') { Gen.close(s); s.step = 'final'; } else if (v === 'team') { Career.move(s, s.off1.t); const rk = Sim.rank(s.G); Career.rollover(s); if (rk > 3) { Camp.open(s, 'f'); s.step = 'fcamp'; } sel = s.sel; } else { Career.rollover(s); Career.away(s); s.off1 = Career.offers(s); s.step = 'off'; } }
  else if (k === 'look') { look(s, sel, v); fresh1 = sel + v; top = false; tell = $q(); after(); if (s.news.length) top = true; }
  else if (k === 'offer') { const p = person(s, sel); if (Nod.need(p, v) && !Nod.got(s, sel, v)) s.nod = {id: sel, how: v}; else { const ok = Nod.sign(s, sel, v); tell = ok ? '계약했어요' : '거절했어요'; after(); } }
  else if (k === 'nod') { const q = s.nod; s.nod = null; if (v !== 'back' && q) { const e = Nod.ask(s, q.id, q.how, v); tell = e ? e.t : ''; after(); } }
  else if (k === 'ring') { s.step = s.ring; s.ring = null; }
  else if (k === 'end') { close(s); s.news = []; Career.settle(s); s.step = 'squad'; }
  else if (k === 'tab') { s.tab = v; top = false; }
  else if (k === 'visit') { s.f.visit = v; top = false; const id = v; if (v !== 's') remember(s, id, 'hang', '비 오는 날 같이 시간을 보냄', .7); s.hb.warm++; }
  else if (k === 'card') { s.step = 'card'; s.se.asked = []; }
  else if (k === 'say') { s.se.asked.push(v); top = false; tell = Year.answer(s, v).join(', '); }
  else if (k === 'pick') { Office.reset(); s.se.told = Year.decide(s, v); s.step = 'told'; }
  else if (k === 'go') { s.tab = 'now'; if (s.se.card) { s.step = 'card'; s.se.asked = []; } else if (s.se.m < 5) { Year.begin(s); s.step = 'day'; } else { Year.autumn(s); s.step = 'fall'; } }
  else if (k === 'ps') { Year.playoff(s, v === 'mgr' ? Field.fall(s) : v); if (s.ps.today && s.ps.today.pb) s.ps.watch = 1; }
  else if (k === 'end2') { const h = best(); s.f.best = `${h.n} ${Year.line(h)}`; s.fired = Career.finish(s); s.step = 'end'; }
  if (s.step === 'day' && (k === 'go' || k === 'ex') && !s.se.watch) pg = 'home';      // 달이 시작될 때는 단장실에서
  s.sel = sel; save(); draw(top, true); $('live').textContent = Lg.show(tell);
  if (sure) $('card').lastElementChild.scrollIntoView({block: 'end'});
  if (k === 'look' || k === 'say' || k === 'im') { const n = document.querySelector('.said .new'); if (n) n.scrollIntoView({block: 'nearest'}); }
}
// 밀어서 옆방으로
Turn.init({at: () => pg, ok: () => (canHome() || !!(s && pg)) && !scr && !(s.step === 'day' && s.se.watch && !pg) && !(s.step === 'fall' && s.ps && s.ps.watch && !pg), home: () => canHome() ? 'home' : null, prev: () => { const q = prev5(); return q ? q.p : null; }, to: (p, done) => { const q = prev5(), y = q && q.p === p && q.y; if (p && p !== 'home' && (pg === 'home' || !pg)) Office.via(); pg = p; draw(true, !!done); if (y) { scrollTo(0, y[0]); $('desk').scrollTop = y[1]; } if (done) say5(); }, say: () => { const h = document.querySelector('#card h2'); if (h) h.focus({preventScroll: true}); say5(); }});
function say5() { const h = document.querySelector('#card h2'); $('live').textContent = h ? h.textContent : ''; }
$('again').addEventListener('click', Broadcast.replay);
// 두 번 눌린 것은 막고, 다른 단추를 빨리 누른 것은 받는다
$('card').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.classList.contains('star')) e.preventDefault(); const now = Date.now(); if (!b || b.disabled || now - last < (Math.hypot(e.clientX - lastA[0], e.clientY - lastA[1]) < 24 || b.dataset.a === lastA[2] ? GAP : Math.min(GAP, 60))) return; last = now; lastA = [e.clientX, e.clientY, b.dataset.a]; if (b.dataset.w) return Turn.play(b.dataset.w, b.dataset.a.slice(3)); if (b.dataset.a === 'pg:home' && Turn.side(pg)) return Turn.play(Turn.BACK[Turn.side(pg)], 'home'); if (!keep(b.dataset.a)) act(b.dataset.a); });
$('card').addEventListener('change', e => { const q = e.target.dataset.pick; if (q) { act(q + ':' + e.target.value); const n = document.querySelector(`[data-pick="${q}"]`); if (n) n.focus({preventScroll: true}); return; } const f = e.target.id === 'mvf' && e.target.files[0]; if (f) f.text().then(take); });
$('card').addEventListener('pointerdown', point);
$('card').addEventListener('pointermove', point);
$('card').addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -12, PageUp: 12, Home: -999, End: 999}[e.key]; if (d && e.target.id === 'run') { e.preventDefault(); move(at + d); } });
// 기기의 뒤로 가기(app.js)가 부른다. 전 단계가 있으면 가고 참을 돌려준다
globalThis.__back = () => {
  if (!s) return false; Turn.stop(); const q = prev5(), to = scr ? pg : q ? q.p : pg && pg !== 'home' ? canHome() ? 'home' : '' : !pg && canHome() && !Live.watching(s) ? 'home' : null; if (to === null) return false;
  const y = q && q.p === to && q.y; scr = ''; pg = to; draw(true, true); if (y) { scrollTo(0, y[0]); $('desk').scrollTop = y[1]; } return true;
};
$('dock').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b || !s || !canHome()) return; Turn.stop(); scr = ''; Office.via(); pg = b.dataset.go; draw(true); say5(); const n = document.querySelector(`#dock [data-go="${b.dataset.go}"]`); if (n) n.focus({preventScroll: true}); });
$('bar').addEventListener('click', e => { if (!e.target.closest('[data-club]') || !s) return; scr = ''; const to = clubTo()[0], w = to === 'home' && Turn.side(pg); if (w && Turn.dest(pg, Turn.BACK[w])) return Turn.play(Turn.BACK[w], 'home'); pg = to; draw(true, true); });
$('spots').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && s && s.step === 'market' && !s.ring) { draft = ''; if (b.dataset.p !== sel) s.f.tour = 1; sel = b.dataset.p; s.sel = sel; s.news = []; fresh1 = null; sure = false; save(); draw(); $('desk').scrollTop = 0; const again = document.querySelector(`[data-p="${sel}"]`); if (again) again.focus({preventScroll: true}); $('live').textContent = `${person(s, sel).pos} ${person(s, sel).n}`; } });
addEventListener('keydown', e => { if (draft && e.key === 'Escape') act('cancel'); });
addEventListener('resize', chart);
const start = d => { try { s = d && d.s || JSON.parse(renamed(localStorage.getItem(KEY))); } catch (e) { s = null; } if (s && (!V[s.step] || !s.mk)) s = null; if (s && !(d && d.s) && !wasOn()) { kept = s; s = null; } if (s) { sel = s.sel || null; onair(1); } draw(); Saves.load().then(() => { Saves.list.forEach(m => { if (m) m.t = renamed(m.t); }); if (!s || scr || pg === 'sv') draw(); }); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({s})); if (hot && hot.ready) hot.ready(start); else start();
}
