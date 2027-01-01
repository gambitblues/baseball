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
// In wardrobe order. Club name, cap, accent, lettering, cut, home / road / alternate.
// Fabric and ink are followed by optional pin spacing and sleeve colour.
ART.clubs = {
  T:['Tigers',   '10203c','142441','crest','plain',  'fdfdfb 10203c 12','c1c4c8 10203c','10203c ffffff'],
  S:['Swallows', '1d1c20','ed7625','block','pipe',   'fffdf6 201f23','b8b9ba 201f23','1d1c20 f48632'],
  F:['Falcons',  '1064a6','1382c8','block','raglan', 'fcfdff 095394 0 1276b7','1276b7 ffffff 0 111e30','172334 95cff8 0 126ea9'],
  N:['Panthers', '17243a','9daebd','script','single','f9fbfd 17243a','17243a ffffff','a1c4e4 17243a'],
  L:['Lions',    '18191c','edb820','block','double', 'fffefa 17181b','18191c ffffff','f2c331 17181b'],
  P:['Elephants','17171a','e3b52b','block','single', 'fffefa 17171a 15','17171a f0c338','d9dad8 17171a 15'],
  B:['Bears',    '10203b','b91f35','arch','pipe',    'fffefd b41e34','c6c8cb 13223b','b31d32 fffafa'],
  W:['Twins',    '124995','bf2235','script','plain', 'ffffff 124995','c7ccd2 11468b','124995 ffffff'],
  G:['Giants',   '191a1d','ac1647','italic','twin',  'fffefe 1a191c 17','26272c ffffff','a4103e ffffff'],
  H:['Heroes',   '801933','ba963f','block','pipe',   'fffdf7 801933','801933 ffffff','e8d8ae 791934'],
  E:['Eagles',   '121a30','c63040','italic','single','fdfdfd 121a30','121a30 fffefe','b02637 ffffff'],
  D:['Dolphins', '064432','edb632','script','double','fffef8 064432','c8c9c6 064432','064432 ffd365'],
  O:['Orcas',    '162748','83be46','script','single','ffffff 162748 14','162748 b5ed66','82bc48 13203b'],
  R:['Rhinos',   'c41f32','ad192e','script','pipe',  'ffffff b5192b','be1c30 ffffff','dedfe1 b0192a'],
  A:['Stallions','1a191a','e86a25','arch','double',  'fff1da 19181a','c3c2c0 19181a','1a191a f58440'],
  K:['Seahawks', '43281c','ebb732','block','double', 'fffdf6 43281c 16','43281c ffcc48','dac7a9 43281c 16']
};
ART.kit = (letter,style) => {
  const [name,base,accent,lettering,cut,home,road,alt]=ART.clubs[letter];
  const [body,ink,spacing,sleeve=body]=(style==='alt'?alt:style==='road'?road:home).split(' ');
  const trim=cut==='plain'?body:accent;
  return {name,cut,base:'#'+base,body:'#'+body,ink:'#'+ink,sleeve:'#'+sleeve,
    trim:'#'+trim,spacing:Number(spacing)||0,classic:!'FWRO'.includes(letter),
    brim:'#'+('PD'.includes(letter)?accent:base),
    lettering:lettering==='crest' && style!=='home'?'block':lettering,
    frontNumber:'#'+(letter==='W' && style!=='alt'?accent:ink)};
};
// Original cap lettering on a 100-unit square. Each club uses the same
// silhouette on the batting helmet, portrait cap and illustrated cuts.
// Thread colour, contrasting welt, outer contour and counters (even-odd).
ART.monograms = {
  T:['ffffff','142441','M4 8Q50 1 96 8L91 36L80 24L62 22L59 72L72 80L50 97L28 80L41 72L38 22L20 24L9 36ZM7 29L32 34L31 44L15 41ZM93 29L68 34L69 44L85 41Z'],
  S:['ff8a37','211e1c','M98 5L81 33Q74 17 45 23Q22 29 43 36L70 43Q97 50 79 74Q64 94 30 92L4 97L19 66Q31 82 57 72Q73 65 53 60L26 54Q4 46 17 27Q34 5 72 10ZM12 28L2 17L21 20Z'],
  F:['ffffff','103455','M5 7H98L84 24H46L41 41H76L61 57H37L31 80L41 87L6 96L14 82L30 24H19ZM5 29H25L21 40H15Z'],
  N:['ffffff','192641','M6 5L38 12L65 63L69 19L60 12L96 4L88 20L80 96L63 90L35 41L31 81L38 90L4 96L12 80L21 20Z'],
  L:['f8ca36','26221c','M12 23Q29 3 58 6L46 23L35 72Q62 79 92 49L82 90L70 82Q44 98 7 88L17 76L28 22Z'],
  P:['ffda54','17171a','M7 9H60Q98 9 94 36Q90 64 46 61V46Q74 49 74 33Q74 22 56 24L39 25V71Q39 85 57 73Q54 100 30 94L18 85V24H7ZM6 39L15 43V63L4 51Z'],
  B:['ed3849','fffafa','M5 9L57 5Q90 3 88 28Q87 40 74 46Q98 51 92 72Q86 94 56 94H4L16 81V22ZM37 22V41H53Q68 39 67 29Q67 21 52 21ZM37 56V78H55Q72 78 71 66Q71 56 55 56Z'],
  W:['ffffff','124995','M1 9H36L29 20L37 59L50 27L63 59L71 20L64 9H99L88 23L72 90L58 96L50 70L42 96L28 90L12 23ZM50 1L60 11L50 21L40 11Z'],
  G:['ffffff','ae144a','M88 7V39L70 25Q48 13 33 32Q18 53 36 70Q48 82 68 74V59H46L54 44H98L88 56V83Q51 109 20 82Q-9 55 15 24Q35 0 72 12Z'],
  H:['ffffff','821e38','M3 17L27 3L44 14L36 22V40L50 35L64 40V22L56 14L73 3L97 17L84 21V78L95 90H56L64 78V58L50 53L36 58V78L44 90H5L16 78V21Z'],
  E:['ffffff','ae2338','M3 9H98L84 25H44L40 39H81L67 55H36L31 75H66L84 64L71 91H5L14 78L26 25H17ZM4 31H20L17 42Z'],
  D:['ffffff','094839','M4 11Q40 2 68 11Q100 21 91 56Q83 90 38 91L6 94L22 80L33 31L52 26L41 74Q68 71 73 48Q78 19 38 23L14 28Z'],
  O:['ffffff','c72a37','M92 51Q86 87 46 96Q0 92 8 50Q15 11 57 4Q99 8 92 51ZM72 48Q74 21 55 22Q32 25 28 53Q25 77 45 77Q58 77 65 65L47 55L70 56Z'],
  R:['ffffff','b51d2a','M5 11L57 6Q84 4 87 26L98 12Q98 44 66 56L84 80L99 89L67 95L39 55V42Q67 44 67 29Q66 19 35 24V78L44 91H5L15 79V22Z'],
  A:['ff792f','19181a','M3 91L16 74L42 18L35 8L65 2L87 75L98 91H62L68 79L64 67H36L31 79L37 91ZM42 52H60L53 28Z'],
  K:['ffca36','43281c','M5 9H42L35 22V45L68 16L58 9H99L60 45L93 91H62L66 82L45 57L35 66V80L43 91H5L15 78V21ZM68 44L96 34L82 51Z']
};
if (typeof module !== 'undefined') module.exports = ART;
