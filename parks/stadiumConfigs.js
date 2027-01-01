// Keys match league.js look IDs. Dimensions are in metres, from the left pole to the right pole.
export const STADIUM_CONFIGS = {
  tower: {
    name: "강남 스카이돔",
    type: "dome",
    timeOfDay: "indoor",
    dimensions: {"left":99,"leftCenter":116,"center":122,"rightCenter":116,"right":99,"wallHeight":3.6},
    palette: {"skyTop":"#1E293B","skyHorizon":"#657FA4","fogColor":"#748AA2","fogDensity":0.0012,"sunColor":"#F4F8FF","sunIntensity":1.9,"wallColor":"#1B4675","batterEyeColor":"#183254"},
    ground: {"turfType":"artificial","turfLight":"#508C54","turfDark":"#46784D","dirtBase":"#A67252","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","tower","dome_truss_roof","ribbon_led_board"],
    ambientVfx: "indoor_dust_motes",
    sponsorPalette: ["#10203C","#142441","#FFFFFF"]
  },
  river: {
    name: "잠실 리버파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":101,"leftCenter":120,"center":126,"rightCenter":120,"right":101,"wallHeight":4},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#165487","batterEyeColor":"#183254"},
    ground: {"turfType":"stripes","turfLight":"#70954E","turfDark":"#527C40","dirtBase":"#9F573B","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","river_tower","ocean_horizon","suspension_bridge"],
    ambientVfx: "sea_breeze_seagulls",
    sponsorPalette: ["#1D1C20","#ED7625","#FFFFFF"]
  },
  rail: {
    name: "용산 레일돔",
    type: "dome",
    timeOfDay: "indoor",
    dimensions: {"left":98,"leftCenter":114,"center":121,"rightCenter":115,"right":100,"wallHeight":3.2},
    palette: {"skyTop":"#1E293B","skyHorizon":"#657FA4","fogColor":"#748AA2","fogDensity":0.0012,"sunColor":"#F4F8FF","sunIntensity":1.9,"wallColor":"#215889","batterEyeColor":"#183254"},
    ground: {"turfType":"artificial","turfLight":"#488653","turfDark":"#39754B","dirtBase":"#956043","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","elevated_rail","dome_truss_roof","ribbon_led_board"],
    ambientVfx: "indoor_dust_motes",
    sponsorPalette: ["#1064A6","#1786CA","#FFFFFF"]
  },
  gate: {
    name: "동대문 게이트파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":96,"leftCenter":113,"center":119,"rightCenter":114,"right":97,"wallHeight":4.8},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#243450","batterEyeColor":"#183254"},
    ground: {"turfType":"checker","turfLight":"#779D51","turfDark":"#598640","dirtBase":"#AE6747","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","city_gate","pine_forest"],
    ambientVfx: "spring_petals",
    sponsorPalette: ["#17243A","#95A6B7","#FFFFFF"]
  },
  harbor: {
    name: "인천 하버돔",
    type: "dome",
    timeOfDay: "indoor",
    dimensions: {"left":97,"leftCenter":113,"center":120,"rightCenter":113,"right":97,"wallHeight":3},
    palette: {"skyTop":"#1E293B","skyHorizon":"#657FA4","fogColor":"#748AA2","fogDensity":0.0012,"sunColor":"#F4F8FF","sunIntensity":1.9,"wallColor":"#184969","batterEyeColor":"#183254"},
    ground: {"turfType":"artificial","turfLight":"#438668","turfDark":"#39785B","dirtBase":"#94523C","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["ocean_horizon","harbor_cranes","dome_truss_roof","ribbon_led_board"],
    ambientVfx: "indoor_dust_motes",
    sponsorPalette: ["#18191C","#EFB91F","#FFFFFF"]
  },
  castle: {
    name: "수원 성곽파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":98,"leftCenter":115,"center":120,"rightCenter":115,"right":98,"wallHeight":4},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#2D4A3E","batterEyeColor":"#1B4332"},
    ground: {"turfType":"radial","turfLight":"#6B9149","turfDark":"#507436","dirtBase":"#B27A54","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","fortress_wall","pine_forest"],
    ambientVfx: "mountain_mist",
    sponsorPalette: ["#17171A","#E3B52B","#FFFFFF"]
  },
  peak: {
    name: "원주 마운틴돔",
    type: "dome",
    timeOfDay: "indoor",
    dimensions: {"left":98,"leftCenter":115,"center":122,"rightCenter":115,"right":98,"wallHeight":3.8},
    palette: {"skyTop":"#1E293B","skyHorizon":"#657FA4","fogColor":"#748AA2","fogDensity":0.0012,"sunColor":"#F4F8FF","sunIntensity":1.9,"wallColor":"#413349","batterEyeColor":"#183254"},
    ground: {"turfType":"artificial","turfLight":"#538C5C","turfDark":"#467858","dirtBase":"#805140","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","snowy_ridge","pine_forest","dome_truss_roof"],
    ambientVfx: "snow",
    sponsorPalette: ["#801933","#AC914E","#FFFFFF"]
  },
  science: {
    name: "대전 사이언스파크",
    type: "outdoor",
    timeOfDay: "night",
    dimensions: {"left":98,"leftCenter":115,"center":122,"rightCenter":112,"right":96,"wallHeight":3.4},
    palette: {"skyTop":"#101A42","skyHorizon":"#474879","fogColor":"#596690","fogDensity":0.0016,"sunColor":"#E1EDFF","sunIntensity":2,"wallColor":"#214D78","batterEyeColor":"#183254"},
    ground: {"turfType":"stripes","turfLight":"#60965B","turfDark":"#427A52","dirtBase":"#AD6A4B","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","science_spire","bridge_arch"],
    ambientVfx: "fireflies",
    sponsorPalette: ["#124995","#BF2235","#FFFFFF"]
  },
  ridge: {
    name: "광주 무등파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":99,"leftCenter":116,"center":121,"rightCenter":116,"right":99,"wallHeight":2.6},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#3C4344","batterEyeColor":"#1B4332"},
    ground: {"turfType":"stripes","turfLight":"#819B4F","turfDark":"#65813B","dirtBase":"#A24934","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","basalt_cliffs","pine_forest"],
    ambientVfx: "mountain_mist",
    sponsorPalette: ["#191A1D","#AC1647","#FFFFFF"]
  },
  hanok: {
    name: "전주 한옥파크",
    type: "outdoor",
    timeOfDay: "sunset",
    dimensions: {"left":97,"leftCenter":112,"center":117,"rightCenter":112,"right":97,"wallHeight":2.4},
    palette: {"skyTop":"#4B6CB7","skyHorizon":"#F7B277","fogColor":"#E8B58A","fogDensity":0.0026,"sunColor":"#FFD1A3","sunIntensity":2.1,"wallColor":"#43363A","batterEyeColor":"#1B4332"},
    ground: {"turfType":"checker","turfLight":"#74994B","turfDark":"#567B38","dirtBase":"#865339","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","hanok_village"],
    ambientVfx: "warm_evening_petals",
    sponsorPalette: ["#10203B","#B91F35","#FFFFFF"]
  },
  sun: {
    name: "대구 팔공파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":98,"leftCenter":111,"center":121,"rightCenter":111,"right":98,"wallHeight":3.2},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#14475A","batterEyeColor":"#1B4332"},
    ground: {"turfType":"radial","turfLight":"#81A44A","turfDark":"#628439","dirtBase":"#B14D36","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","cable_car","pine_forest"],
    ambientVfx: "mountain_mist",
    sponsorPalette: ["#173D64","#BC9658","#FFFFFF"]
  },
  bridge: {
    name: "부산 오션돔",
    type: "dome",
    timeOfDay: "indoor",
    dimensions: {"left":96,"leftCenter":114,"center":121,"rightCenter":114,"right":96,"wallHeight":4.6},
    palette: {"skyTop":"#1E293B","skyHorizon":"#657FA4","fogColor":"#748AA2","fogDensity":0.0012,"sunColor":"#F4F8FF","sunIntensity":1.9,"wallColor":"#185459","batterEyeColor":"#1B4332"},
    ground: {"turfType":"artificial","turfLight":"#50895D","turfDark":"#39785A","dirtBase":"#AF5D44","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","ocean_horizon","suspension_bridge","dome_truss_roof","ribbon_led_board"],
    ambientVfx: "indoor_dust_motes",
    sponsorPalette: ["#064432","#EDB632","#FFFFFF"]
  },
  whale: {
    name: "울산 웨일파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":100,"leftCenter":117,"center":122,"rightCenter":117,"right":100,"wallHeight":3.4},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#113E57","batterEyeColor":"#183254"},
    ground: {"turfType":"stripes","turfLight":"#58945E","turfDark":"#43794E","dirtBase":"#8C513E","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","ocean_horizon","whale"],
    ambientVfx: "sea_breeze_seagulls",
    sponsorPalette: ["#162748","#83BE46","#FFFFFF"]
  },
  crane: {
    name: "창원 윈드파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":101,"leftCenter":118,"center":122,"rightCenter":118,"right":101,"wallHeight":3.3},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#21405C","batterEyeColor":"#183254"},
    ground: {"turfType":"checker","turfLight":"#769C53","turfDark":"#5A8345","dirtBase":"#AC5A3F","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["urban_skyline","ocean_horizon","harbor_cranes","wind_farm"],
    ambientVfx: "sea_breeze_seagulls",
    sponsorPalette: ["#C41F32","#AD192E","#FFFFFF"]
  },
  pear: {
    name: "나주 배꽃파크",
    type: "outdoor",
    timeOfDay: "day",
    dimensions: {"left":100,"leftCenter":118,"center":124,"rightCenter":118,"right":100,"wallHeight":3},
    palette: {"skyTop":"#4A9ADB","skyHorizon":"#D8ECFA","fogColor":"#CFE4F5","fogDensity":0.0022,"sunColor":"#FFF6E5","sunIntensity":2.3,"wallColor":"#244D55","batterEyeColor":"#1B4332"},
    ground: {"turfType":"radial","turfLight":"#7F9946","turfDark":"#627E3A","dirtBase":"#966445","dirtDust":"#D5A880","warningTrack":"#974B38"},
    backdrops: ["layered_mountains","pear_orchard"],
    ambientVfx: "spring_petals",
    sponsorPalette: ["#08253D","#007C7C","#FFFFFF"]
  },
  islands: {
    name: "제주 선셋파크",
    type: "outdoor",
    timeOfDay: "sunset",
    dimensions: {"left":98,"leftCenter":114,"center":119,"rightCenter":115,"right":99,"wallHeight":3},
    palette: {"skyTop":"#4B6CB7","skyHorizon":"#F7B277","fogColor":"#E8B58A","fogDensity":0.0026,"sunColor":"#FFD1A3","sunIntensity":2.1,"wallColor":"#235347","batterEyeColor":"#1B4332"},
    ground: {"turfType":"checker","turfLight":"#6E9448","turfDark":"#537636","dirtBase":"#5A504B","dirtDust":"#847872","warningTrack":"#7A483E"},
    backdrops: ["volcanic_peak","ocean_horizon","lighthouse","palm_silhouette","stone_wall_terrace"],
    ambientVfx: "warm_evening_petals",
    sponsorPalette: ["#43281C","#EBB732","#FFFFFF"]
  },
};
