// 디자인 쪽에서 넣는 그림 꾸러미. 여기 숫자와 이름을 적으면 게임이 바로 쓴다. 비어 있으면 코드로 그린 얼굴이 나온다
// 만드는 법과 크기는 docs/DESIGN_HANDOFF.md
const ART = {
  dir: 'photos/',
  faces: {km: 32, kf: 4, fm: 4, am: 4, coach: 4},   // 얼굴 수. km 한국 남자, kf 한국 여자, fm 외국인 선수, am 일본·대만 선수
  ages: ['a','b','c'],                           // 있는 나이대. a 20대, b 30~40대, c 50~60대
  wear: ['office','plain','suit', ...Array.from('TSFNLPBWGHEDORAK').flatMap(l => ['uni','cap','train'].map(k => l+'-'+k))],                              // 있는 옷. 예: 'T-uni', 'T-train', 'T-cap', 'office', 'suit', 'plain'
  number: [56, 78]                       // 유니폼 등번호 자리(80×80 안에서)
};
// Display aliases for legacy franchise keys. Saves and fixture IDs keep their original spelling.
ART.location = text => text.replaceAll('목포','제주');
// Club wardrobe
// Wardrobe order. Name, cap, accent, wordmark, cut, home / road / alternate.
// Each fabric lists its ink and optionally pin spacing, sleeve, stripe and trim.
ART.clubs = {
  T:['Tigers',   '10203c','142441','crest','plain',  'fdfdfb 10203c 11','c2c5ca 10203c','10203c cdd1d6'],
  S:['Swallows', '1d1c20','ed7625','block','pipe',   'fffdf8 201f23','b9babd 201f23','ee792c 201e20 0 ee792c 201e20 201e20'],
  F:['Falcons',  '1064a6','1786ca','block','raglan', 'fcfdff 085395 0 1683c7','117bbd ffffff 0 117bbd','14171d f7fcff 0 14171d'],
  N:['Panthers', '17243a','95a6b7','script','single','fafbfc 17243a','17243a ffffff','161719 bdc2ca 12 161719 4a4d50'],
  L:['Lions',    '18191c','efb91f','block','double', 'fffefa 17181b','18191c ffffff','f1f2f3 272732 13 f1f2f3 c5c8cf dadde2'],
  P:['Elephants','17171a','e3b52b','block','single', 'fffefa 17171a 15','17171a f0c338','f7cb37 17171a 17 f7cb37 b58c1a 17171a'],
  B:['Bears',    '801933','ac914e','arch','pipe',   'fffdf7 801933','ba1e34 ffffff 9 ba1e34 6c0b22 e5b167','da357b ffffff 18 da357b ae1857 f3b0cc'],
  W:['Twins',    '124995','bf2235','script','plain', 'ffffff 124995','104ca3 ffffff','c7ccd2 11468b'],
  G:['Giants',   '191a1d','ac1647','italic','twin',  'fffefe 1a191c 15','202126 ffffff','121215 fcf8ee 0 121215 ffffff 85858a'],
  H:['Heroes',   '10203b','b91f35','block','pipe',    'fffefd b41e34','c6c8cb 13223b','155641 f5efe0 0 155641 ffffff e8dfc7'],
  E:['Eagles',   '173d64','bc9658','italic','pipe',  'fffefa 173d64','193f66 fff7e2','8fdad0 163b5c 0 8fdad0 163b5c 163b5c'],
  D:['Dolphins', '064432','edb632','script','double','fffef8 064432','c8c9c6 064432','efb924 064432 0 efb924 064432 064432'],
  O:['Orcas',    '162748','83be46','script','single','ffffff 162748 14 ffffff c43748 c43748','162748 b5ed66','8ac644 13203b 0 8ac644 13203b 162748'],
  R:['Rhinos',   'c41f32','ad192e','script','pipe',  'ffffff b5192b','be1c30 ffffff 0 be1c30 ffffff 8b1024','f5efe4 ae192f 13 f5efe4 c63b47'],
  A:['Stallions','08253d','007c7c','arch','double',  'ffffff 08253d','08253d dbe4eb','007876 ffffff 0 007876 ffffff 08253d'],
  K:['Seahawks', '43281c','ebb732','block','double', 'fffdf6 43281c 16','43281c ffcc48','222133 63d9d3 0 222133 ffffff f4a62d']
};
ART.kit = (letter,style) => {
  const [name,base,accent,wordmark,cut,home,road,alt]=ART.clubs[letter];
  const alternate=style==='alt', away=style==='road';
  const [body,ink,spacing,sleeve=body,pin=ink,edge=accent]=(alternate?alt:away?road:home).split(' ');
  const trim=cut==='plain'?body:edge;
  const lettering=wordmark==='crest' && (away||alternate)?'arch':wordmark;
  return {name,cut,base:'#'+base,body:'#'+body,ink:'#'+ink,sleeve:'#'+sleeve,
    trim:'#'+trim,pin:'#'+pin,spacing:Number(spacing)||0,classic:!'FWRO'.includes(letter),
    brim:'#'+('DA'.includes(letter)?accent:base),lettering,
    cuff:'#'+(letter==='A'?'aebfc6':letter==='K'&&alternate?'db4972':edge),
    capEdge:letter==='P' && !away && !alternate?'#d6b250':null,
    frontNumber:'#'+(letter==='W'&&!away?accent:ink)};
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
  B:['ffffff','821e38','M5 9L57 5Q90 3 88 28Q87 40 74 46Q98 51 92 72Q86 94 56 94H4L16 81V22ZM37 22V41H53Q68 39 67 29Q67 21 52 21ZM37 56V78H55Q72 78 71 66Q71 56 55 56Z'],
  W:['ffffff','124995','M1 9H36L29 20L37 59L50 27L63 59L71 20L64 9H99L88 23L72 90L58 96L50 70L42 96L28 90L12 23ZM50 1L60 11L50 21L40 11Z'],
  G:['ffffff','ae144a','M88 7V39L70 25Q48 13 33 32Q18 53 36 70Q48 82 68 74V59H46L54 44H98L88 56V83Q51 109 20 82Q-9 55 15 24Q35 0 72 12Z'],
  H:['ed3849','fffafa','M3 17L27 3L44 14L36 22V40L50 35L64 40V22L56 14L73 3L97 17L84 21V78L95 90H56L64 78V58L50 53L36 58V78L44 90H5L16 78V21Z'],
  E:['fdf8e9','b09962','M3 9H98L84 25H44L40 39H81L67 55H36L31 75H66L84 64L71 91H5L14 78L26 25H17ZM4 31H20L17 42Z'],
  D:['ffffff','094839','M4 11Q40 2 68 11Q100 21 91 56Q83 90 38 91L6 94L22 80L33 31L52 26L41 74Q68 71 73 48Q78 19 38 23L14 28Z'],
  O:['ffffff','c72a37','M92 51Q86 87 46 96Q0 92 8 50Q15 11 57 4Q99 8 92 51ZM72 48Q74 21 55 22Q32 25 28 53Q25 77 45 77Q58 77 65 65L47 55L70 56Z'],
  R:['ffffff','b51d2a','M5 11L57 6Q84 4 87 26L98 12Q98 44 66 56L84 80L99 89L67 95L39 55V42Q67 44 67 29Q66 19 35 24V78L44 91H5L15 79V22Z'],
  A:['f1f6f8','008d8a','M3 91L16 74L42 18L35 8L65 2L87 75L98 91H62L68 79L64 67H36L31 79L37 91ZM42 52H60L53 28Z'],
  K:['ffca36','43281c','M5 9H42L35 22V45L68 16L58 9H99L60 45L93 91H62L66 82L45 57L35 66V80L43 91H5L15 78V21ZM68 44L96 34L82 51Z']
};
if (typeof module !== 'undefined') module.exports = ART;
