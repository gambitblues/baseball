// 디자인 쪽에서 넣는 그림 꾸러미. 여기 숫자와 이름을 적으면 게임이 바로 쓴다. 비어 있으면 코드로 그린 얼굴이 나온다
// 만드는 법과 크기는 docs/DESIGN_HANDOFF.md
const ART = {
  dir: 'photos/',
  faces: {km: 32, kf: 4, fm: 4, am: 4, coach: 4},   // 얼굴 수. km 한국 남자, kf 한국 여자, fm 외국인 선수, am 일본·대만 선수
  ages: ['a','b','c'],                           // 있는 나이대. a 20대, b 30~40대, c 50~60대
  wear: ['office','plain','suit', ...Array.from('TSFNLPBWGHEDORAK').flatMap(l => ['uni','cap','train'].map(k => l+'-'+k))],                              // 있는 옷. 예: 'T-uni', 'T-train', 'T-cap', 'office', 'suit', 'plain'
  number: [56, 78]                       // 유니폼 등번호 자리(80×80 안에서)
};
// Club wardrobe
// [wordmark, primary, accent, alternate, home fabric, pin spacing, sleeve cut]
ART.clubs = {
  T:['Tigers','182e63','e33442','c61d35','fffdf7',13,'classic'],
  S:['Swallows','104984','56deff','75deef','f6fcff',0,'wing'],
  F:['Falcons','781b39','edc57c','e5be82','fff4df',18,'sash'],
  N:['Panthers','382057','fa76bc','944797','fff8ff',10,'raglan'],
  L:['Lions','133f9e','ffc842','ffbc28','fffdf3',0,'classic'],
  P:['Elephants','005858','ffb653','a1dfcf','f6fffb',15,'raglan'],
  B:['Bears','5c3326','ff893e','eb7731','fff2d9',0,'yoke'],
  W:['Twins','14224c','ed3452','bb1837','fffffe',11,'twin'],
  G:['Giants','b11931','142a52','1d3256','fffbf6',0,'raglan'],
  H:['Heroes','57247d','f6c34d','e9b745','fff9f1',16,'yoke'],
  E:['Eagles','24223c','ff6825','ff6021','fffdf9',0,'wing'],
  D:['Dolphins','006a77','ff9066','ff936f','f5fffd',12,'wave'],
  O:['Orcas','112a44','3fddc1','25c5ad','f1fafb',0,'wave'],
  R:['Rhinos','264476','bfcee4','a0b6d2','f8faff',14,'twin'],
  A:['Stallions','0a593b','ffd33f','fadd50','fff8e7',0,'sash'],
  K:['Seahawks','124e91','9ae2ff','83cdf2','fafbff',19,'wing']
};
ART.kit = (letter,style) => {
  const [name,base,accent,third,white,spacing,cut] = ART.clubs[letter];
  const home=style==='home', alt=style==='alt', light=home || (alt && !'TNGW'.includes(letter));
  const ink=light ? base : white;
  return {name,cut,base:'#'+base, trim:'#'+(alt ? (light ? base : white) : accent),
    body:'#'+(home ? white : alt ? third : base), ink:'#'+ink,
    sleeve:'#'+(alt ? base : home && ['raglan','wing','wave'].includes(cut) ? base : home ? white : base),
    spacing:alt ? (spacing ? 0 : 17) : spacing};
};
if (typeof module !== 'undefined') module.exports = ART;
