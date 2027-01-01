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
  S:['Swallows','104984','8bb9cf','abc3ce','f6fcff',0,'wing'],
  F:['Falcons','781b39','edc57c','e5be82','fff4df',18,'sash'],
  N:['Panthers','222129','a99aaa','635173','f6f5f1',0,'classic'],
  L:['Lions','131f36','899db8','305892','f9faf8',16,'classic'],
  P:['Elephants','005858','ceae79','b0c8c1','f6fffb',15,'raglan'],
  B:['Bears','5c3326','c47f45','d8a372','fff2d9',0,'yoke'],
  W:['Twins','14224c','ed3452','bb1837','fffffe',11,'twin'],
  G:['Giants','28282b','cc782e','933036','fffaf1',0,'classic'],
  H:['Heroes','141516','c6a751','493952','fffdf6',0,'classic'],
  E:['Eagles','202434','9c3d31','b8b7b3','faf8f4',0,'raglan'],
  D:['Dolphins','006a77','d88767','e0b6a1','f5fffd',12,'wave'],
  O:['Orcas','112a44','72bcae','86b3ad','f1fafb',0,'wave'],
  R:['Rhinos','303741','91a0b1','c8cdd0','f9f9f6',18,'twin'],
  A:['Stallions','0a593b','d1b867','d9c687','fff8e7',0,'sash'],
  K:['Seahawks','124e91','99bdd5','a9c5d9','fafbff',19,'wing']
};
// Classic clubs keep a single-colour shell and restrained piping in all three kits.
ART.classic = 'NLGHER';
ART.kit = (letter,style) => {
  const [name,base,accent,third,white,spacing,cut] = ART.clubs[letter];
  const home=style==='home', alt=style==='alt', light=home || (alt && !'TNLGHW'.includes(letter));
  const classic=ART.classic.includes(letter);
  const ink=light ? base : letter==='H' && !alt ? 'f2d379' : white;
  const trim=classic ? (alt ? (light ? base : 'c2c3bf') : accent) : alt ? (light ? base : white) : accent;
  return {name,cut,base:'#'+base, classic, trim:'#'+trim,
    body:'#'+(home ? white : alt ? third : base), ink:'#'+ink,
    sleeve:'#'+(alt ? (classic ? third : base) : home && ['raglan','wing','wave'].includes(cut) ? base : home ? white : base),
    spacing:classic && !home ? 0 : alt ? (spacing ? 0 : 17) : spacing};
};
// Original cap lettering on a 100-unit square. Each club uses the same
// silhouette on the batting helmet, portrait cap and illustrated cuts.
// Thread colour, contrasting welt, outer contour and counters (even-odd).
ART.monograms = {
  T:['fff6dc','cf2939','M4 8Q50 1 96 8L91 36L80 24L62 22L59 72L72 80L50 97L28 80L41 72L38 22L20 24L9 36ZM7 29L32 34L31 44L15 41ZM93 29L68 34L69 44L85 41Z'],
  S:['f7fcff','35c8ee','M98 5L81 33Q74 17 45 23Q22 29 43 36L70 43Q97 50 79 74Q64 94 30 92L4 97L19 66Q31 82 57 72Q73 65 53 60L26 54Q4 46 17 27Q34 5 72 10ZM12 28L2 17L21 20Z'],
  F:['ffdb94','60182b','M5 7H98L84 24H46L41 41H76L61 57H37L31 80L41 87L6 96L14 82L30 24H19ZM5 29H25L21 40H15Z'],
  N:['e5e0e8','302e3b','M6 5L38 12L65 63L69 19L60 12L96 4L88 20L80 96L63 90L35 41L31 81L38 90L4 96L12 80L21 20Z'],
  L:['f8f7ef','14213a','M12 23Q29 3 58 6L46 23L35 72Q62 79 92 49L82 90L70 82Q44 98 7 88L17 76L28 22Z'],
  P:['fffbe7','eca23c','M7 9H60Q98 9 94 36Q90 64 46 61V46Q74 49 74 33Q74 22 56 24L39 25V71Q39 85 57 73Q54 100 30 94L18 85V24H7ZM6 39L15 43V63L4 51Z'],
  B:['ffbe76','4c2518','M5 9L57 5Q90 3 88 28Q87 40 74 46Q98 51 92 72Q86 94 56 94H4L16 81V22ZM37 22V41H53Q68 39 67 29Q67 21 52 21ZM37 56V78H55Q72 78 71 66Q71 56 55 56Z'],
  W:['fffafa','e13348','M1 9H36L29 20L37 59L50 27L63 59L71 20L64 9H99L88 23L72 90L58 96L50 70L42 96L28 90L12 23ZM50 1L60 11L50 21L40 11Z'],
  G:['ff9c3e','292523','M88 7V39L70 25Q48 13 33 32Q18 53 36 70Q48 82 68 74V59H46L54 44H98L88 56V83Q51 109 20 82Q-9 55 15 24Q35 0 72 12Z'],
  H:['f5d265','f6edd4','M3 17L27 3L44 14L36 22V40L50 35L64 40V22L56 14L73 3L97 17L84 21V78L95 90H56L64 78V58L50 53L36 58V78L44 90H5L16 78V21Z'],
  E:['e9e6dc','762d29','M3 9H98L84 25H44L40 39H81L67 55H36L31 75H66L84 64L71 91H5L14 78L26 25H17ZM4 31H20L17 42Z'],
  D:['ebffff','ff8e64','M4 11Q40 2 68 11Q100 21 91 56Q83 90 38 91L6 94L22 80L33 31L52 26L41 74Q68 71 73 48Q78 19 38 23L14 28Z'],
  O:['57efd5','0a233c','M92 51Q86 87 46 96Q0 92 8 50Q15 11 57 4Q99 8 92 51ZM72 48Q74 21 55 22Q32 25 28 53Q25 77 45 77Q58 77 65 65L47 55L70 56Z'],
  R:['e7edf0','303741','M5 11L57 6Q84 4 87 26L98 12Q98 44 66 56L84 80L99 89L67 95L39 55V42Q67 44 67 29Q66 19 35 24V78L44 91H5L15 79V22Z'],
  A:['ffda53','124733','M3 91L16 74L42 18L35 8L65 2L87 75L98 91H62L68 79L64 67H36L31 79L37 91ZM42 52H60L53 28Z'],
  K:['f6fbff','77cdff','M5 9H42L35 22V45L68 16L58 9H99L60 45L93 91H62L66 82L45 57L35 66V80L43 91H5L15 78V21ZM68 44L96 34L82 51Z']
};
if (typeof module !== 'undefined') module.exports = ART;
