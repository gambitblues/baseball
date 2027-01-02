// 사람의 이력. 나이, 선수 경력, 그 시대에 있던 일자리에 맞춰 한 줄씩 쌓는다(docs/PEOPLE.md)
// 프로야구는 1982년에 생겼고 그 전에는 실업야구였다. 열여섯 구단은 2010년에 출범했으므로 그 전 일자리에 구단 이름을 쓰지 않는다
const Resume = (() => {
  const PRO = 1982, pick = (r, a) => a[r() * a.length | 0];
  const LANE = {투수: ['투수', '불펜'], 포수: ['배터리'], 내야수: ['수비', '타격', '작전'], 외야수: ['타격', '주루', '외야 수비']};
  const TOWN = ['서울', '인천', '수원', '원주', '대전', '광주', '전주', '대구', '부산', '울산', '창원', '제주', '청주', '군산', '포항', '마산'];
  // 선수 생활: 들어간 해, 그만둔 해, 프로에서 뛴 시즌 수. young이면 일찍 그만두고 지도자가 된 사람
  const playing = (b, hs, yrs, young) => { const from = b + (hs ? 19 : 23), end = Math.min(from + yrs + (hs ? 3 : 2), b + (young ? 32 : 39)), n = Math.max(1, Math.min(yrs, end - from)); return {from, end, n, pro: end <= PRO ? 0 : Math.max(1, Math.min(n, end - Math.max(PRO, from)))}; };
  // 몇 단계까지 올라갔나: 은퇴하고 지난 해와 나이 둘 다 차야 한다
  const step = (age, since) => since < 4 || age < 33 ? 0 : since < 9 || age < 38 ? 1 : since < 16 || age < 45 ? 2 : 3;
  function coach(r, ex, n, st, y, since, fit) {
    const k = fit ? '트레이닝' : pick(r, LANE[ex]);
    if (y < PRO) return pick(r, [['실업야구 코치', '고교 야구부 코치'], ['실업야구 코치', '고교 야구부 코치'], ['실업야구 감독', '고교 야구부 감독'], ['실업야구 감독', '대학 야구부 감독']][st]);
    if (st === 0) return pick(r, ['프로야구 2군 보조코치', '프로야구 스카우트', y >= 1992 ? '프로야구 전력분석원' : '프로야구 원정기록원', since < 3 && y >= 1985 ? '일본 지도자 연수' : '프로야구 2군 보조코치']);
    if (st === 1) return pick(r, [`프로야구 2군 ${k}코치`, `프로야구 2군 ${k}코치`, '프로야구 스카우트']);
    if (st === 2) return pick(r, [`프로야구 1군 ${k}코치`, `프로야구 1군 ${k}코치`, `프로야구 2군 ${k}코치`, n >= 9 ? '야구 해설위원' : `프로야구 2군 ${k}코치`]);
    return pick(r, [`프로야구 1군 ${k}코치`, '프로야구 수석코치', '프로야구 2군 감독', n >= 9 ? '야구 해설위원' : `프로야구 1군 ${k}코치`]);
  }
  const school = (r, st, y) => { const t = pick(r, TOWN); return pick(r, [[`${t} 중학교 야구부 코치`, `${t} 고교 야구부 코치`, `${t} 리틀야구단 코치`], [`${t} 고교 야구부 코치`, `${t} 중학교 야구부 감독`, `${t} 대학 야구부 코치`], [`${t} 고교 야구부 감독`, `${t} 대학 야구부 코치`], [`${t} 고교 야구부 감독`, `${t} 대학 야구부 감독`, y >= 2005 ? '야구 아카데미 대표' : `${t} 고교 야구부 감독`]][st]); };
  // 선수를 그만둔 뒤 현장에서
  function field(r, ex, n, b, end, y, fit) { const out = []; let pro = r() < .68, last = ''; for (let a = end + (r() < .4 ? 1 : 0); a < y; a += 3 + (r() * 4 | 0)) { const st = step(a - b, a - end); let t = ''; for (let i = 0; i < 6 && (!t || t === last); i++) t = pro ? coach(r, ex, n, st, a, a - end, fit) : school(r, st, a); if (t !== last) out.push([a, last = t]); if (r() < .18) pro = !pro; } return out; }
  // 선수를 해 보지 않은 트레이너
  function trainer(r, b, y) { const out = []; for (let a = b + 27, i = 0; a < y; a += 4 + (r() * 4 | 0), i++) { const t = a < PRO || !i ? pick(r, ['재활병원 물리치료사', '체육고 체력 담당 교사', '대학병원 물리치료사']) : i === 1 ? '프로야구 2군 트레이너' : i === 2 ? '프로야구 1군 트레이너' : '프로야구 트레이닝코치'; if (!out.length || out.at(-1)[1] !== t) out.push([a, t]); } return out; }
  // ── 사무실 ──
  const RANK = a => a < 32 ? '사원' : a < 37 ? '대리' : a < 43 ? '과장' : a < 49 ? '차장' : '부장';
  const DESK = {eye: () => '스카우트팀', num: y => y < 1995 ? '기록팀' : '전력분석팀', nego: () => '운영팀', pr: () => '홍보팀', adm: y => y < 2000 ? '총무팀' : '경영지원팀', dev: y => y < 1998 ? '운영팀' : '육성팀'};
  // 밖에서 하던 일. true면 직급을 붙인다. [이름, 직급, 이때부터]
  const OUT = {eye: [['야구 기록원', 0], ['스포츠 잡지 기자', 0]], num: [['통계청 공무원', 0], ['전자회사 전산실', 1], ['보험 회사 상품개발팀', 1], ['데이터 분석 회사', 1, 2003]], nego: [['무역 회사 영업부', 1], ['여행사 단체팀', 1], ['선수 에이전시', 1, 2001], ['축구단 운영팀', 1, 1984]], pr: [['신문사 야구 기자', 0], ['광고 회사', 1], ['방송사 스포츠국 피디', 0]], adm: [['은행 본점', 1], ['건설 회사 총무부', 1], ['대기업 인사팀', 1], ['회계 사무소', 1]], dev: [['체육고 교사', 0], ['재활병원 물리치료사', 0], ['대학 스포츠과학 연구원', 0, 1988]]};
  const MAJOR = {eye: ['체육교육과', '경영학과', '국어국문학과'], num: ['통계학과', '수학과', '산업공학과', '전산학과'], nego: ['경영학과', '영어영문학과', '일어일문학과', '법학과'], pr: ['신문방송학과', '국어국문학과', '영어영문학과'], adm: ['경영학과', '회계학과', '경제학과', '법학과'], dev: ['체육교육과', '체육학과', '물리치료학과', '심리학과']};
  const best = ab => ['eye', 'num', 'nego', 'pr', 'adm', 'dev'].sort((a, b) => ab[b] - ab[a])[0];
  const major = (r, ab, b) => { const k = best(ab), a = MAJOR[k].filter(x => x !== '전산학과' || b >= 1955); return pick(r, b >= 1972 && k === 'num' ? [...a.filter(x => x !== '전산학과'), '컴퓨터공학과'] : a); };
  function office(r, ab, b, fem, y, end, uni) {
    const k = best(ab), out = [], can = OUT[k].filter(x => !/치료/.test(x[0]) || /치료/.test(uni)), name = (x, a) => x[1] ? `${x[0]} ${RANK(a - b)}` : x[0]; let inn = !!end || r() < .4, job = null;
    for (let a = end ? end + (r() < .4 ? 1 : 0) : b + (fem ? 24 : 27), i = 0; a < y; a += 3 + (r() * 4 | 0), i++) {
      if (!inn && i && r() < .55) inn = true; let t;
      if (inn && a >= PRO) t = end && a - end < 4 ? (k === 'eye' || r() < .6 ? '프로야구 스카우트' : '프로야구단 운영팀 매니저') : `프로야구단 ${DESK[k](a)} ${RANK(a - b)}`;
      else if (end) t = school(r, step(a - b, a - end), a);
      else { const on = can.filter(x => (x[2] || 0) <= a); if (!job || r() < .3) job = pick(r, on.length ? on : OUT.adm); t = name(job, a); }
      if (!out.length || out.at(-1)[1] !== t) out.push([a, t]);
    } return out;
  }
  const player = q => [[q.from, q.from < PRO ? '실업야구 입단' : '프로야구 입단'], ...(q.from < PRO && q.end > PRO ? [[PRO, '프로야구로 옮김']] : []), [q.end, '선수 은퇴']];
  return {PRO, playing, field, trainer, office, major, player, step, RANK};
})();
globalThis.__resume = Resume;
if (typeof module !== 'undefined') module.exports = Resume;
