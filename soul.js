// 사람의 속: 기록에도 능력치에도 나오지 않는 열 가지. 20~80이고 50이 보통. 화면에는 숫자로 내보내지 않는다(docs/SOUL.md)
// 이름과 타고난 결에서 나온다. 그래서 세이브에 넣지 않아도 언제나 같은 사람이다
const Soul = (({rng}) => {
const KEYS = ['work', 'smart', 'mess', 'ump', 'press', 'bold', 'gift', 'lead', 'greed', 'frail'];
const NAME = {work: '워크에식', smart: '스마트함', mess: '분위기 흐림', ump: '심판과 언쟁', press: '언론 대처', bold: '대담함', gift: '천재성', lead: '리더십', greed: '돈 밝힘', frail: '부상 빈도'};
const memo = new WeakMap(), g = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()), lim = v => Math.max(20, Math.min(80, Math.round(v)));
function of(p) {
  if (memo.has(p)) return memo.get(p); let h = 0x811c9dc5; const n = String(p.n), z = p.z || [0, 0, 0]; for (let i = 0; i < n.length; i++) h = Math.imul(h ^ n.charCodeAt(i), 0x01000193); h = Math.imul(h ^ Math.round((z[0] + 9) * 20) * 131 ^ Math.round((z[1] + 9) * 20), 0x85ebca6b); const r = rng(h ^ h >>> 13), o = {};
  for (const k of KEYS) o[k] = 50 + g(r) * 11; o.lead += (o.work - 50) * .35; o.mess += (o.ump - 50) * .25 - (o.lead - 50) * .3 - (o.work - 50) * .15; o.press += (o.smart - 50) * .3; o.gift -= (o.work - 50) * .15; for (const k of KEYS) o[k] = lim(o[k]); o.late = r() < .03 ? 37 + Math.pow(r(), 1.4) * 5 : 0; memo.set(p, o); return o;
}
const z = (p, k) => (of(p)[k] - 50) / 10;
// ── 하는 일 ──
// 자라는 속도. 성실한 선수는 꾸준히 크고 천천히 늙는다
const grow = (p, step) => step > 0 ? 1 + z(p, 'work') * .11 + Math.max(0, z(p, 'gift')) * .06 : 1 - z(p, 'work') * .09;
// 얼마나 오래 뛰나. 몇 살 젊은 몸인지
const young = p => Math.max(-1, Math.min(7, (z(p, 'work') * .8 - z(p, 'frail') * .7 + z(p, 'smart') * .5) * 1.9));
// 꺾이기 시작하는 나이. 대개 서른둘에서 서른여섯, 아무리 늦어도 서른일곱이다. 백에 셋은 늦게 꽃피운 선수라 서른일곱에서 마흔둘 사이에 꺾인다
const late = p => of(p).late, turn = p => late(p) || Math.min(36.5, 32 + young(p));
// 어느 해에 갑자기 터진다
const burst = (p, r) => { const v = of(p).gift, u = r(); return p.age <= 26 && u < Math.max(0, v - 52) * .0042 ? .18 + r() * .3 : 0; };
// 승부처(7회부터 두 점 차 안, 가을야구)
const clutch = p => z(p, 'bold') * .06;
// 라커룸: 리더 한두 명이 끌고, 분위기를 흐리는 선수가 깎는다
function room(a) { const lead = a.map(p => z(p, 'lead') * (p.age >= 29 ? 1 : p.age >= 26 ? .6 : .3)).sort((x, y) => y - x).slice(0, 2), mess = a.map(p => z(p, 'mess')).sort((x, y) => y - x).slice(0, 2); return Math.max(-.035, Math.min(.035, ((lead[0] || 0) + (lead[1] || 0)) * .009 - ((mess[0] || 0) + (mess[1] || 0)) * .0095 + .016)); }
// 얼마나 잘 다치나. 1이 보통
const risk = p => Math.max(.3, 1 + z(p, 'frail') * .38 - z(p, 'work') * .08);
// 돈을 얼마나 더 부르나
const ask = p => 1 + z(p, 'greed') * .06;
// ── 곁에서 본 사람의 말 ── 함께 한 해를 보낸 뒤에, 눈에 띄는 것만
const SAY = {
  work: [['훈련이 끝나면 제일 먼저 씻으러 가요.', '겨울에 몸을 안 만들고 와요.', '몸이 무겁다면서 훈련을 자주 빠져요.'], ['훈련장 불을 제일 늦게 꺼요.', '쉬는 날에도 혼자 나와서 던지고 쳐요.', '먹는 것부터 자는 시간까지 수첩에 적어요.']],
  smart: [['사인을 자주 헷갈려요.', '같은 공에 또 속아요.', '상대가 바꾼 걸 늦게 알아차려요.'], ['상대 투수 버릇을 먼저 찾아내요.', '한 번 말하면 다음 날 고쳐 와요.', '수비 위치를 스스로 옮겨요.']],
  mess: [['누가 져도 먼저 말을 걸어요.', '후배들이 편하게 다가가요.', '더그아웃에서 제일 많이 웃어요.'], ['지는 날이면 헬멧부터 던져요.', '자기 타순 얘기를 사람들 앞에서 해요.', '그 선수 옆 라커는 늘 비어 있어요.']],
  ump: [['판정이 이상해도 그냥 돌아서요.', '심판들하고 인사를 잘해요.', '볼이 스트라이크가 돼도 표정이 없어요.'], ['삼진을 당하면 심판부터 쳐다봐요.', '심판실에서 이름이 자주 나온대요.', '감독이 말리러 뛰어나간 적이 여러 번이에요.']],
  press: [['마이크 앞에서 자꾸 안 해도 될 말을 해요.', '진 날은 기자들을 피해서 뒷문으로 가요.', '인터뷰 기사가 나오면 홍보팀이 바빠져요.'], ['진 날에도 기자들 앞에 서요.', '말실수를 한 적이 없어요.', '기자들이 그 선수 말은 그대로 적어요.']],
  bold: [['만루가 되면 손에 땀이 나요.', '큰 경기 전날에는 잠을 못 자요.', '9회가 되면 어깨가 굳어요.'], ['관중이 많을수록 잘해요.', '만루에서 초구를 쳐요.', '꼭 이겨야 하는 날이면 눈이 반짝여요.']],
  gift: [['배운 만큼만 해요.', '새 폼을 익히는 데 오래 걸려요.', '늘던 게 어느 날 멈췄어요.'], ['처음 던져 본 변화구가 바로 휘어요.', '코치가 가르칠 게 없대요.', '장난으로 반대쪽 타석에서 쳤는데 담장을 넘겼어요.']],
  lead: [['자기 할 일만 하고 가요.', '앞에 나서는 걸 싫어해요.', '주장 얘기가 나오면 고개를 저어요.'], ['연패하면 선수들을 모아 밥을 사요.', '후배들이 그 선수 눈치를 봐요. 좋은 뜻으로요.', '그 선수가 뛰면 다 같이 뛰어요.']],
  greed: [['계약서를 읽지도 않고 도장을 찍으려고 해요.', '돈보다 집에서 가까운 팀이 좋대요.', '옵션이 뭔지 작년에 처음 알았대요.'], ['연봉 얘기를 먼저 꺼내요.', '다른 선수 계약 금액을 다 외워요.', '에이전트를 세 번 바꿨어요.']],
  frail: [['치료실 위치를 모른대요.', '넘어져도 툭툭 털고 일어나요.', '3년 동안 하루도 안 쉬었대요.'], ['테이프를 안 감은 날이 드물어요.', '날씨가 흐리면 무릎이 먼저 안대요.', '트레이너하고 제일 친해요.']]
};
// 투수에게는 타석 얘기를 하지 않는다
const ARM = {'같은 공에 또 속아요.': '맞은 공을 또 던져요.', '상대 투수 버릇을 먼저 찾아내요.': '상대 타자 버릇을 먼저 찾아내요.', '수비 위치를 스스로 옮겨요.': '타자마다 던지는 순서를 바꿔요.', '지는 날이면 헬멧부터 던져요.': '지는 날이면 글러브부터 던져요.', '자기 타순 얘기를 사람들 앞에서 해요.': '자기 등판 얘기를 사람들 앞에서 해요.', '삼진을 당하면 심판부터 쳐다봐요.': '볼넷을 주면 심판부터 쳐다봐요.', '볼이 스트라이크가 돼도 표정이 없어요.': '스트라이크가 볼이 돼도 표정이 없어요.', '만루에서 초구를 쳐요.': '만루에서 한가운데로 던져요.', '장난으로 반대쪽 타석에서 쳤는데 담장을 넘겼어요.': '장난으로 반대쪽 팔로 던졌는데 스트라이크였어요.'};
const known = (s, p) => p.t === 0 && !(p.tr === s.y || p.ny === s.y) && (s.y > 0 && !(p.dy === s.y) || !!(s.se && s.se.m >= 2));
function hint(s, p, n = 2) { if (!known(s, p)) return []; const o = of(p); return KEYS.map(k => [k, o[k] - 50]).filter(x => Math.abs(x[1]) >= 13).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, n).map(([k, v]) => SAY[k][v > 0 ? 1 : 0][String(p.n).charCodeAt(1) % 3]).map(t => 'st' in p.r ? ARM[t] || t : t); }
return {young, late, turn, risk, KEYS, NAME, SAY, of, z, grow, burst, clutch, room, ask, hint, known};
})(typeof module !== 'undefined' ? require('./rules.js') : {rng});
globalThis.__soul = Soul;
if (typeof module !== 'undefined') module.exports = Soul;
