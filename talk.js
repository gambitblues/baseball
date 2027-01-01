// 단장실: 선수, 팀장, 감독, 구단주가 찾아오고 단장이 부르기도 한다. 고른 말은 팀에 바로 이어진다(docs/OFFICE.md)
const Talk = (({rng, remember}, Sim, Soul, Lg, World, Club, Year, Career, Fin, Media, Found) => {
const H = World.H, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HK = ['k', 'b', 'p', 'h'], pit = p => 'st' in p.r, jo = (...a) => Year().jo(...a), o = (p, k) => Soul.of(p)[k], won = v => Math.round(v * 10) / 10;
const on = s => Object.values(s.G.ps).filter(p => p.t === 0 && !p.farm && !p.dl), farm = s => Object.values(s.G.ps).filter(p => p.t === 0 && p.farm && !p.dl), top = (a, v) => [...a].sort((x, y) => v(y) - v(x))[0], rk = s => s.se && s.se.m >= 0 && s.G.day ? Sim.rank(s.G) : 4, mid = s => !!s.se && s.se.m >= 0 && s.G.day > 0;
// 고른 말이 하는 일. tr 구단주, fan 팬, all 선수단, me 그 선수, rel 그 선수와 나, ob 운영비, cash 선수단 예산, mem 기억에 남는 말
function run(s, c, e) {
  const p = c.pid && s.G.ps[c.pid]; if (e.tr) s.tr = clamp(s.tr + e.tr, 0, 100); if (e.fan) Media().bump(s, e.fan); if (e.all && mid(s)) on(s).forEach(q => { if (q !== p) HK.forEach(k => q.r[k] += e.all); }); if (e.me && p) HK.forEach(k => p.r[k] += e.me); if (e.ob) s.sp = won((s.sp || 0) - e.ob); if (e.cash) { s.cash = won(s.cash + e.cash); s.cap = won(s.cap + e.cash); } if (e.next) s.ask5 = (s.ask5 || 0) + e.next; if (e.pt && p) p.pt += e.pt; if (e.def) on(s).forEach(q => { if (!pit(q)) q.r.d += e.def; });
  if (p && (e.rel || e.mem)) { Year().track(s, p); if (e.mem) remember(s, p.id, e.k || 'talk', e.mem, e.rel || 0); else s.rel[p.id] = (s.rel[p.id] || 0) + e.rel; } if (e.do) e.do(s, p);
}
const who = (s, k) => s.org && s.org[k] ? Club().nm(s, k) : '', role = k => Club().ROLE[k][0], face = (s, k) => 'role:' + k;
// [조건에 맞는 사람을 찾는 함수, 누구, 하는 말, 질문, 선택지 [말, 결과, 하는 일]]. 결과에 {a|b}가 있으면 성격에 따라 갈린다
const P = (f, sub, t, q, a) => ({f, p: 1, sub, t, q, a}), R = (role, f, t, q, a) => ({f, role, t, q, a}), OW = (f, t, q, a) => ({f, own: 1, t, q, a});
const S = {
  bench: P(s => mid(s) && s.se.m < 5 && top(on(s).filter(p => !pit(p) && p.x.PA < 30 + s.se.m * 30 && p.age > 23), p => Sim.lvl(p)), '벤치', p => '“단장님, 저 배트가 식겠어요. 언제쯤 나갈 수 있을까요?”', '뭐라고 할까요?', p => [
    ['감독님께 내가 말해 볼게', '다음 날 대타로 나갔어요. 첫 공부터 휘둘렀고요.', {me: .12, rel: .8, mem: '나갈 자리를 만들어 줌', all: -.01}], ['기회는 온다. 준비만 해 둬', o(p, 'work') > 50 ? '고개를 끄덕이고 바로 배팅 연습장으로 갔어요.' : '알겠다고는 했는데 문을 조금 세게 닫았어요.', {me: o(p, 'work') > 50 ? .08 : -.05, rel: -.1}], ['다른 팀에서 뛰고 싶으면 말해', '한참 있다가 “생각해 볼게요” 하고 나갔어요.', {rel: -.6, mem: '다른 팀 얘기를 먼저 꺼냄'}]]),
  sorry: P(s => mid(s) && top(on(s).filter(p => p.age > 27 && (pit(p) ? p.x.O > 90 && Sim.era(p.x) > 5.6 : p.x.PA > 120 && Sim.ops(p.x) < .64) && Sim.lvl(p) > -.3), p => Sim.lvl(p)), '단장실 문 앞', () => '“면목이 없습니다. 2군에 내려가라고 하시면 가겠습니다.”', '뭐라고 할까요?', p => [
    ['네가 못하면 우리가 못하는 거야. 계속 나가', o(p, 'bold') >= 48 ? pit(p) ? '이틀 뒤에 세 타자를 내리 잡았어요. 내려오면서 글러브를 두드렸고요.' : '이틀 뒤에 결승타를 쳤어요. 벤치에서 제일 크게 소리를 질렀고요.' : '고맙다고는 했는데 얼굴이 더 굳었어요.', {me: o(p, 'bold') >= 48 ? .22 : -.05, rel: 1, mem: '안 풀릴 때 계속 믿어 줌'}], ['열흘만 머리 비우고 와', '바다를 보고 왔대요. 얼굴이 탔어요.', {me: .14, rel: .5, mem: '안 풀릴 때 열흘을 쉬게 해 줌'}], ['기록을 같이 보자. 어디가 문제인지', o(p, 'smart') > 50 ? '두 시간을 봤어요. 본인이 먼저 답을 찾았고요.' : '숫자를 보다가 졸았어요. 그래도 고맙대요.', {me: o(p, 'smart') > 50 ? .26 : .02, rel: .4}]]),
  old: P(s => mid(s) && s.se.m >= 2 && top(on(s).filter(p => p.age >= 35), p => p.age), '단장실, 늦은 저녁', () => '“올해까지만 할까 봐요. 계단 내려갈 때 무릎이 먼저 알아요.”', '뭐라고 할까요?', () => [
    ['1년만 더 해 줘. 애들이 보고 배워', '웃으면서 “그럼 무릎한테 물어볼게요” 했어요.', {all: .03, rel: 1.2, mem: '한 해만 더 하자고 붙잡음'}], ['그만두면 코치로 오세요', '눈이 커졌어요. 그날부터 수첩을 들고 다녀요.', {rel: 1.6, mem: '은퇴하면 코치로 오라고 함', me: .05}], ['본인이 정하면 따를게요', '오래 고개를 끄덕였어요.', {rel: .3}]]),
  home: P(s => top(farm(s).filter(p => p.age <= 21 && p.dy !== undefined), p => p.pt), '2군에서 버스를 타고 옴', p => `“숙소에서 잠이 안 와요. 집에서는 개가 발밑에서 잤거든요.”`, '뭐라고 할까요?', () => [
    ['주말에 집에 다녀와. 차비는 내가 낼게', '월요일에 김치 한 통을 들고 왔어요. 어머니가 보내셨대요.', {pt: .06, rel: 1.2, mem: '집에 다녀오라고 차비를 줌'}], ['선배 한 명을 붙여 줄게', '방을 바꾸고 나서 코 고는 소리 때문에 못 잔대요. 그래도 웃어요.', {pt: .08, rel: .5}], ['프로는 원래 그래. 곧 익숙해져', '“네” 하고 갔어요. 버스 창문에 이마를 대고 있더래요.', {pt: -.06, rel: -.8, mem: '집이 그립다고 했을 때 참으라고 함'}]]),
  money: P(s => top(on(s).filter(p => !p.fx && !p.aq && o(p, 'greed') >= 62 && !s.ct[p.id]), p => o(p, 'greed')), '에이전트와 함께', () => '“옆 팀 친구가 저보다 더 받더라고요. 기록은 제가 나은데.”', '뭐라고 할까요?', () => [
    ['올해 성적 나오면 그때 제대로 얘기하자', '“녹음해도 되나요?” 농담인 줄 알았는데 휴대폰이 켜져 있었어요.', {me: .08, rel: .3, mem: '성적이 나오면 올려 주겠다고 함', k: 'promise2'}], ['보너스를 지금 줄게', '표정이 바로 풀렸어요. 소문도 바로 났고요.', {cash: -1, me: .1, rel: 1, all: -.03}], ['남의 지갑 보지 말고 공을 봐', '에이전트가 먼저 일어났어요.', {rel: -1.2, mem: '연봉 얘기를 꺼냈다가 혼남'}]]),
  meal: P(s => mid(s) && s.se.ranks.length && s.se.ranks.at(-1) >= 5 && top(on(s).filter(p => p.age >= 29), p => o(p, 'lead')), '단장실', () => '“분위기가 너무 무거워요. 회식 한번 하게 해 주세요. 제가 애들 데리고 갈게요.”', '어떻게 할까요?', () => [
    ['법인카드 줄게. 한우로 먹어', '영수증이 네 장 왔어요. 다음 경기에서 여덟 점을 냈고요.', {ob: -.3, all: .05, rel: .8, mem: '회식비를 넉넉히 줌'}], ['나도 같이 가도 돼?', '처음에는 다들 물만 마셨는데, 두 시간 뒤에는 노래방에 있었어요.', {ob: -.2, all: .04, rel: 1, fan: .5, mem: '선수들 회식에 같이 감'}], ['이기고 나서 먹자', '“그럼 오래 못 먹겠네요” 하고 나갔어요.', {all: -.02, rel: -.3}]]),
  role: P(s => mid(s) && top(on(s).filter(p => o(p, 'bold') >= 63 && Sim.lvl(p) > -.2 && !pit(p)), p => o(p, 'bold')), '운동복 차림', () => '“9회 만루에는 저를 내보내 주세요. 그런 게 재밌거든요.”', '뭐라고 할까요?', () => [
    ['좋아. 감독님께 말해 둘게', '그 주에 정말 만루에서 나갔어요. 초구를 쳤고요.', {me: .1, rel: .7, mem: '중요한 순간을 맡겨 줌'}], ['실력으로 자리를 가져가', '씩 웃고 나갔어요. 그날 배트를 이백 번 휘둘렀대요.', {me: .06}], ['그런 말은 감독님한테 해', '감독실로 바로 가더라고요.', {rel: -.2}]]),
  baby: P(s => mid(s) && top(on(s).filter(p => p.age >= 26 && p.age <= 33 && !p.fx), p => (p.n.charCodeAt(1) * 7 + s.y * 13 + s.se.m) % 97), '원정 가는 날 아침', () => '“아이가 곧 나올 것 같대요. 원정에서 빠져도 될까요?”', '뭐라고 할까요?', () => [
    ['당장 가. 야구는 내일도 있어', '새벽 네 시에 사진이 왔어요. 아기가 주먹을 꼭 쥐고 있었어요.', {me: .14, rel: 1.8, all: .01, mem: '아이가 태어나는 날 집에 보내 줌'}], ['오늘 경기만 하고 바로 가', '3회에 교체됐어요. 병원에는 10분 늦었대요.', {rel: -.4, mem: '아이가 태어나는 날 경기에 나감'}], ['감독님과 상의해 봐', '감독이 차 열쇠를 던져 줬대요.', {me: .08, rel: .3}]]),
  ana: R('ana', s => mid(s), s => '“수비 위치를 타자마다 바꿔 보고 싶어요. 코치님들은 번거롭다고 하시는데요.”', '어떻게 할까요?', () => [
    ['한번 해 봅시다. 제가 책임질게요', '첫 주에 빠질 타구 여섯 개가 글러브로 들어왔어요.', {def: .09, tr: 0}], ['2군에서 먼저 해 보죠', '2군 감독이 재밌어해요. 보고서는 가을에 온대요.', {do: s => farm(s).forEach(p => { if (!pit(p)) p.r.d += .05; })}], ['현장에 맡기죠', '노트북을 조용히 덮었어요.', {def: -.01}]]),
  sct: R('sct', s => true, () => '“지방 대회에 이름 없는 아이가 하나 있어요. 사흘만 더 보고 오면 안 될까요?”', '어떻게 할까요?', () => [
    ['보고 오세요. 출장비는 걱정 말고요', '사진 백 장과 해진 수첩을 들고 왔어요. 얼굴이 새까매졌고요.', {ob: -.3, do: s => { s.up = s.up || {}; const q = s.org.sct; if (q) { const u = s.up[q.id] = s.up[q.id] || {}; u.eye = Math.min(18, (u.eye || 0) + 2); } }}], ['영상으로 보면 안 될까요?', '“영상에는 눈빛이 안 나와서요.” 그래도 밤새 영상을 봤대요.', {}], ['그럴 시간에 명단을 정리합시다', '명단은 깔끔해졌어요. 그 아이는 다른 팀 명단에 있었고요.', {do: s => { const q = s.org.sct; if (q) { const u = (s.up = s.up || {})[q.id] = s.up[q.id] || {}; u.eye = Math.max(-6, (u.eye || 0) - 1); } }}]]),
  dev: {role: 'dev', f: s => { const a = farm(s).filter(p => p.age <= 24 && p.pt - Sim.lvl(p) > .3).sort((x, y) => y.pt - x.pt); return a.length > 1 ? a : null; }, pair: 1, t: (s, a) => `“코치 한 명을 석 달 붙일 수 있어요. ${a[0].n}하고 ${a[1].n} 가운데 누구로 할까요?”`, q: '누구에게 붙일까요?', a: (s, a) => [[`${a[0].n}, ${a[0].pos} ${a[0].age}세`, `${jo(a[0].n, '이', '가')} 아침마다 제일 먼저 나와요. 코치가 더 피곤해 보여요.`, {do: () => { HK.forEach(k => a[0].r[k] += .14); a[0].pt += .05; }}], [`${a[1].n}, ${a[1].pos} ${a[1].age}세`, `${jo(a[1].n, '이', '가')} 폼을 조금 바꿨어요. 공 소리가 달라졌대요.`, {do: () => { HK.forEach(k => a[1].r[k] += .14); a[1].pt += .05; }}], ['둘 다 반씩', '둘이 서로 먼저 하겠다고 가위바위보를 해요.', {do: () => [a[0], a[1]].forEach(p => HK.forEach(k => p.r[k] += .06))}]]},
  pr: R('pr', s => mid(s), () => '“팬들하고 뭘 좀 해 보고 싶어요. 예산은 하나만 할 만큼 있고요.”', '뭘 할까요?', () => [
    ['경기 끝나고 그라운드를 열어 주죠', '아이들이 2루까지 뛰어갔어요. 한 명은 슬라이딩도 했고요.', {ob: -.3, fan: 4}], ['선수들이 동네 학교에 가게 하죠', '운동회에서 릴레이를 뛰고 왔어요. 졌대요.', {ob: -.1, fan: 3, all: -.01}], ['옛 유니폼을 다시 팔죠', '첫날에 다 팔렸어요. 경영지원팀장이 처음으로 웃었어요.', {ob: .8, fan: 1}]]),
  adm: R('adm', s => true, s => '“올해 숫자가 빠듯해요. 어디든 한 군데는 줄여야 합니다.”', '어디를 줄일까요?', () => [
    ['제 출장비부터 줄이죠', '직원들이 도시락을 같이 먹기 시작했어요.', {ob: .3, tr: 1}], ['원정 숙소를 한 단계 낮추죠', '선수들이 베개를 싸 들고 다녀요.', {ob: 1.5, all: -.04}], ['줄이지 말고 표를 더 팔아 봅시다', '홍보팀장이 한숨을 쉬면서도 벌써 포스터를 그리고 있었어요.', {fan: 1, tr: -.5}]]),
  ops: R('ops', s => mid(s), () => '“이번 달 원정이 깁니다. 버스로는 여섯 시간이에요. 기차로 바꿀까요?”', '어떻게 할까요?', () => [
    ['기차로 갑시다. 몸이 먼저죠', '도착해서 바로 훈련했어요. 허리 아프다는 사람이 없었고요.', {ob: -.8, all: .03}], ['버스로 가되 하루 먼저 출발하죠', '휴게소에서 호두과자를 스무 봉지 샀대요.', {ob: -.3, all: .01}], ['늘 하던 대로 하죠', '새벽 세 시에 도착했어요. 다음 날 4회까지 안타가 없었고요.', {all: -.03}]]),
  mgr1: R('mgr', s => mid(s) && s.se.m <= 2, s => '“선발이 하나만 더 있으면 좋겠습니다. 트레이드, 안 됩니까?”', '뭐라고 할까요?', () => [
    ['알아보겠습니다. 약속은 못 해요', '“그 말이면 됐습니다.” 감독이 커피를 두고 갔어요.', {all: .01}], ['2군에 있는 아이를 믿어 보시죠', '그날 저녁 2군 구장에서 감독을 본 사람이 있대요.', {do: s => { const p = top(farm(s).filter(pit), q => q.pt); if (p) { HK.forEach(k => p.r[k] += .1); remember(s, p.id, 'eye2', '감독이 2군까지 보러 옴', .5); } }}], ['있는 선수로 이기는 게 감독이죠', '문이 조금 세게 닫혔어요.', {all: -.04}]]),
  mgr2: R('mgr', s => mid(s) && rk(s) >= 5, () => '“쉬는 날에 훈련을 하려고 합니다. 선수들이 싫어하겠지만요.”', '뭐라고 할까요?', s => [
    ['하시죠. 뒤는 제가 맡을게요', '운동장 세 바퀴째에 누가 웃기 시작했어요. 다 같이 웃었고요.', {all: s.G.teams[0].mood > 0 ? .05 : -.03}], ['쉬게 해 주세요. 지친 겁니다', '열네 시간을 잔 선수도 있대요.', {all: .03}], ['선수들한테 물어보고 정하죠', '투표했더니 딱 반반이었어요. 감독이 동전을 던졌고요.', {all: .01}]]),
  mgr3: R('mgr', s => s.org && s.org.head && mid(s), s => `“수석코치하고 작전이 자꾸 부딪힙니다. 선수들도 눈치를 봐요.”`, '어떻게 할까요?', () => [
    ['둘이 저하고 밥 먹읍시다', '국이 식을 때까지 아무도 말을 안 했어요. 그러다 감독이 먼저 웃었어요.', {all: .03}], ['감독님 뜻대로 하세요', '수석코치가 며칠 말이 없었어요.', {all: -.01}], ['다른 생각도 필요합니다', '감독이 수첩에 뭘 적었어요. 뭘 적었는지는 몰라요.', {all: .01, tr: .5}]]),
  ow1: OW(s => mid(s) && s.se.m < 5, s => '“내가 더그아웃에 앉아서 보면 안 되나? 조용히 있을게.”', '뭐라고 할까요?', () => [
    ['하루만요. 사인은 내지 마시고요', '3회까지는 조용하셨어요. 3회까지는요.', {tr: 4, all: -.02}], ['더 좋은 자리를 만들어 드릴게요', '포수 뒤 첫 줄에 이름표를 붙여 드렸어요. 매일 오세요.', {tr: 2, ob: -.2}], ['거기는 선수들 자리입니다', '한참 보시다가 “맞는 말이네” 하고 가셨어요.', {tr: -2, all: .03}]]),
  ow2: OW(s => true, s => '“내 조카가 야구를 했는데 말이야. 연습생으로 한번 받아 주면 안 될까?”', '뭐라고 할까요?', s => [
    ['테스트는 똑같이 받아야 합니다', '직접 보러 오셨어요. 공 열 개를 보고 “내가 미안하네” 하셨고요.', {tr: -1, all: .02}], ['알겠습니다. 자리를 만들게요', '이틀 만에 선수들이 다 알았어요. 2군 막내가 짐을 쌌고요.', {tr: 5, all: -.06}], ['프런트 인턴은 어떨까요?', '의외로 일을 잘해요. 엑셀을 하더라고요.', {tr: 2, ob: -.2}]]),
  ow3: OW(s => mid(s) && rk(s) <= 2, () => '“요즘 아주 기분이 좋아. 뭐 필요한 거 없어? 지금 말해.”', '뭘 부탁할까요?', () => [
    ['선수들 보너스요', '통장에 찍힌 날 배팅 연습 공이 담장을 계속 넘어갔어요.', {all: .05, tr: 0}], ['내년 선수단 예산을 늘려 주세요', '수첩에 적으셨어요. 그 수첩은 안 잃어버리신대요.', {next: 4, tr: -1}], ['2군 식당을 고쳐 주세요', '제육볶음이 일주일에 두 번 나와요. 2군 선수들이 단장 이름을 외웠어요.', {do: s => { s.fac.farm = Math.min(5, (s.fac.farm || 0) + .4); }, tr: 1}]]),
  ow4: OW(s => mid(s) && rk(s) >= 6, () => '“솔직히 말해 봐. 올해 안 되는 거지?”', '뭐라고 할까요?', () => [
    ['올해는 어렵습니다. 대신 내년을 보여 드릴게요', '오래 창밖을 보셨어요. “내년이라…”', {tr: -1, next: 2}], ['아직 모릅니다. 한 달만 주세요', '달력에 동그라미를 치셨어요.', {tr: 2, all: .01}], ['제가 부족했습니다', '“그 말을 들으러 온 건 아닌데.” 그래도 의자에서 일어나실 때 어깨를 두드리셨어요.', {tr: 1}]])
};
const mgrName = s => s.org && s.org.mgr;
const at = s => s.y * 10 + (mid(s) && s.step !== 'winter' && s.step !== 'office' ? s.se.m : 8);
function cast(s, k) { const d = S[k]; let x; try { x = d.f(s); } catch (e) { return null; } if (!x) return null; if (d.p) { const p = x; return {k, pid: p.id, face: p.id, who: p.n, sub: `${p.pos}, ${d.sub}`, t: d.t(p), q: d.q, o: d.a(p).map(a => [a[0], a[1]])}; } if (d.role) { if (!s.org || !s.org[d.role]) return null; const a = d.pair ? x : null; return {k, face: face(s, d.role), who: `${role(d.role)} ${who(s, d.role)}`, sub: '단장실', t: d.t(s, a), q: d.q, o: d.a(s, a).map(v => [v[0], v[1]]), ids: a ? [a[0].id, a[1].id] : undefined}; } return {k, face: Career().own(s).f, who: '구단주 ' + Career().own(s).n, sub: '단장실', t: d.t(s), q: d.q, o: d.a(s).map(v => [v[0], v[1]])}; }
// 이번 달에 문 앞에서 기다리는 사람들. 한 번 본 얘기는 두 해쯤 뒤에 다시 온다
function wait(s) { const T = at(s); if (!s.G || s.fd || !s.org) return []; if (s.vs_ && s.vs_.at === T) return s.vs_.a; const r = rng(H(s.seed, 661, T)), L = s.vsu = s.vsu || {}, ks = Object.keys(S).filter(k => L[k] === undefined || T - L[k] >= 22).sort(() => r() - .5), n = mid(s) ? r() < .45 ? 2 : 1 : 1, a = []; for (const k of ks) { if (a.length >= n) break; const c = cast(s, k); if (c && !a.some(x => x.face === c.face)) { a.push(c); L[k] = T; } } s.vs_ = {at: T, a}; return a; }
function say(s, i, j) { const c = wait(s)[i]; if (!c || c.r) return; const d = S[c.k], p = c.pid && s.G.ps[c.pid]; let a; if (d.p) { if (!p || p.t !== 0) { c.r = '그사이에 팀을 떠났어요.'; return; } a = d.a(p); } else if (d.pair) { const q = c.ids.map(x => s.G.ps[x]); if (q.some(x => !x || x.t !== 0)) { c.r = '한 명이 그사이에 팀을 떠났어요.'; return; } a = d.a(s, q); } else a = d.a(s); run(s, c, a[j][2] || {}); c.r = c.o[j][1]; c.v = j; s.hb.warm++; }
// ── 단장이 부른다 ── 한 달에 두 사람까지
const CALL = {
  mgr: [['선수들을 믿고 그대로 가시죠', '감독이 수첩을 덮었어요. “그 말이 듣고 싶었습니다.”', {all: .03}], ['젊은 선수를 더 써 주세요', '다음 날 선발 명단에 스물두 살이 있었어요.', {do: s => { on(s).filter(p => p.age <= 24).forEach(p => { HK.forEach(k => p.r[k] += .06); p.pt += .02; }); on(s).filter(p => p.age >= 33).forEach(p => HK.forEach(k => p.r[k] -= .03)); }}], ['불펜을 아껴 주세요', '투수코치가 제일 반가워했어요.', {do: s => s.G.teams[0].rp.forEach(i => { const p = s.G.ps[i]; if (p) HK.forEach(k => p.r[k] += .07); })}]],
  own: [['예산을 조금만 더 주세요', null, {}], ['시간을 조금만 더 주세요', '“시간은 나도 사고 싶네.” 그래도 전화를 끊지는 않으셨어요.', {tr: 3}], ['요즘 잘되는 얘기를 들려 드린다', '두 번째 얘기부터는 메모를 하셨어요.', {tr: 2, fan: .3}]],
  p: [['요즘 잘하고 있어. 고맙다', '귀가 빨개졌어요. 나갈 때 문에 부딪혔고요.', {me: .07, rel: .8, mem: '불러서 고맙다고 말함'}], ['요즘 몸이 무거워 보여. 더 뛰자', null, {}], ['저녁 먹었어? 밥이나 먹자', '야구 얘기는 하나도 안 했어요. 고기를 세 번 더 시켰고요.', {me: .03, rel: 1.1, mem: '단장과 저녁을 먹음'}]]
};
const calls = s => { const T = at(s); if (!s.cl || s.cl.at !== T) s.cl = {at: T, a: []}; return s.cl; };
function call(s, k, j) {
  const c = calls(s); if (c.a.length >= 2 || c.a.some(x => x.k === k.replace('p:', 'p-'))) return null; const p = k[0] === 'p' ? s.G.ps[k.slice(2)] : null, a = CALL[p ? 'p' : k][j]; let t = a[1], e = a[2];
  if (k === 'own' && j === 0) { const ty = Fin().type(s.G.names[0]), ok = {rich: .7, corp: .42, plain: .28, miser: .12}[ty] + (s.tr - 50) * .006 - (s.y === s.oask ? .6 : 0), u = rng(H(s.seed, 662, at(s)))() < ok; s.oask = s.y; e = u ? {next: 4, tr: -2} : {tr: -2}; t = u ? '“…알았네. 내년 예산에 4억을 얹지. 이번이 마지막이야.”' : ty === 'miser' ? '“지난달 전구 값은 왜 이렇게 나왔나?” 전화는 그 얘기로 끝났어요.' : '“있는 돈으로 해 보게.” 전화가 먼저 끊겼어요.'; }
  if (p && j === 1) { const w = o(p, 'work'), m = o(p, 'mess'); e = w > 46 && m < 60 ? {me: .13, rel: .1, mem: '더 뛰라는 말을 들음'} : {me: -.05, rel: -1.1, mem: '불려 가서 싫은 소리를 들음'}; t = w > 46 && m < 60 ? '다음 날 제일 먼저 나와서 뛰었어요. 눈은 안 마주쳤지만요.' : '“네.” 한마디 하고 나갔어요. 라커 문 닫는 소리가 여기까지 들렸어요.'; }
  run(s, {pid: p && p.id}, e); c.a.push({k: k.replace('p:', 'p-'), n: p ? p.n : k === 'mgr' ? '감독' : '구단주', t}); s.hb.warm++; return t;
}
const guests = s => [...on(s)].filter(p => p.x && ((p.x.PA || 0) + (p.x.O || 0) > 0 || !mid(s))).sort((a, b) => (s.cast.some(c => c.id === b.id) ? 1 : 0) - (s.cast.some(c => c.id === a.id) ? 1 : 0) || Sim.lvl(b) - Sim.lvl(a)).slice(0, 8);
return {S, CALL, run, on, farm, top, mid, wait, say, call, calls, guests, open: s => wait(s).filter(c => !c.r).length};
})(...(typeof module !== 'undefined' ? [require('./rules.js'), require('./sim.js'), require('./soul.js'), require('./league.js'), require('./world.js'), () => require('./club.js'), () => require('./season.js'), () => require('./career.js'), () => require('./fin.js'), () => require('./media.js'), () => require('./found.js')] : [{rng, remember}, Sim, Soul, Lg, World, () => globalThis.__club, () => Year, () => Career, () => globalThis.__fin, () => globalThis.__media, () => globalThis.__found]));
globalThis.__talk = Talk;
if (typeof module !== 'undefined') module.exports = Talk;
