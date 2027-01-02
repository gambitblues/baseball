// 타석의 모양: 몇 볼 몇 스트라이크에서 끝났는지, 공을 몇 개 던졌는지. 리그 세 해의 합계에서 비율만 계산해 다듬은 값이다(docs/DATA.md)
// 경기 결과를 바꾸지 않는다. 경기의 난수와 따로, 날짜와 차례로 정한다
const Shape = (() => {
  // 결과마다 마지막 공을 던지기 전의 볼카운트. 차례는 0-0, 0-1, 0-2, 1-0 … 3-2, 백분율
  const CNT = {
    '1b': [14, 13, 7, 9, 12, 13, 3, 7, 13, 0, 2, 8],
    '2b': [16, 11, 5, 10, 11, 11, 4, 7, 12, 0, 3, 9],
    'hr': [16, 10, 3, 12, 13, 7, 5, 10, 10, 0, 4, 8],
    'go': [13, 13, 8, 8, 12, 15, 2, 6, 13, 0, 2, 8],
    'fo': [16, 12, 6, 10, 12, 11, 3, 7, 12, 0, 3, 8],
    'k': [0, 0, 21, 0, 0, 34, 0, 0, 29, 0, 0, 16],
    'bb': [0, 0, 0, 0, 0, 0, 0, 0, 0, 20, 30, 47],
    'hb': [26, 11, 6, 9, 10, 12, 2, 5, 11, 1, 1, 5]
  };
  const SAME = {'3b': '2b', dp: 'go', e: 'go'}, LOOK = .25, FOUL = .27;
  // 홈런이 넘어가는 쪽
  const HR = [['왼쪽 담장을', 41], ['좌중간 담장을', 10], ['가운데 담장을', 11], ['우중간 담장을', 8], ['오른쪽 담장을', 30]];
  const mixed = (a, b) => { let h = Math.imul(a ^ 0x9e37, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const draw = (a, u) => { let x = u * a.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((x -= a[i]) < 0) return i; return a.length - 1; };
  // [볼, 스트라이크, 던진 공]
  const pa = (k, seed, i) => { const a = CNT[SAME[k] || k]; if (!a) return [0, 0, 0]; const q = draw(a, mixed(seed, i)), b = q / 3 | 0, s = q % 3; let n = b + s + 1; if (s === 2) for (let j = 0; j < 7 && mixed(seed + 17 + j, i) < FOUL; j++) n++; return [b, s, n]; };
  const look = (seed, i) => mixed(seed + 91, i) < LOOK, over = (seed, i) => HR[draw(HR.map(x => x[1]), mixed(seed + 53, i))][0];
  return {pa, look, over, mixed, CNT};
})();
globalThis.__shape = Shape;
if (typeof module !== 'undefined') module.exports = Shape;
