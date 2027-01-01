// 디자인 쪽에서 넣는 그림 꾸러미. 여기 숫자와 이름을 적으면 게임이 바로 쓴다. 비어 있으면 코드로 그린 얼굴이 나온다
// 만드는 법과 크기는 docs/DESIGN_HANDOFF.md
const ART = {
  dir: 'photos/',
  faces: {km: 0, kf: 0, fm: 0, am: 0},   // 얼굴 수. km 한국 남자, kf 한국 여자, fm 외국인 선수, am 일본·대만 선수
  ages: ['a'],                           // 있는 나이대. a 20대, b 30~40대, c 50~60대
  wear: [],                              // 있는 옷. 예: 'T-uni', 'T-train', 'T-cap', 'office', 'suit', 'plain'
  number: [50, 75]                       // 유니폼 등번호 자리(80×80 안에서)
};
if (typeof module !== 'undefined') module.exports = ART;
