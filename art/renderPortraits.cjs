// Run from the repository root with node art/renderPortraits.cjs (requires sharp).
// Keep the face number stable across ages, trades and conversation reactions.
const sharp = require('sharp')
const pack = require('../art-pack.js')
const path = (d,fill,stroke='none',width=0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const stroke = (d,color,width) => path(d,'none',color,width)
const oval = (x,y,rx,ry,c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const mirror = s => s+'<g transform="translate(400 0) scale(-1 1)">'+s+'</g>'
const stops = colors => colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')
const vertical = (id,...colors) => `<linearGradient id="${id}" x2="0" y2="1">${stops(colors)}</linearGradient>`
const skin = ['#ffd2a6','#ffc196','#ffe0bb','#f1ad79','#ffcb9c','#ffd3ab','#fbc69a','#ffdeb8']
const hair = ['#262234','#422a28','#34283c','#1d2034','#653929','#3b2825','#1d1e28','#533237','#252b42','#241c22','#904b2d']
const fringes=[
'M54 151L66 229L92 174L116 189L111 150L153 198L150 151L196 201L206 145L247 176L242 152L310 182L333 224L344 129',
'M55 136L64 217L98 156L93 181Q145 172 191 137L169 190Q211 178 232 138L261 178L261 151L314 178L335 226L345 125',
'M55 135L70 205L92 154Q164 123 305 148L334 208L344 136',
'M52 134L63 216L92 156L102 180Q173 157 190 120Q206 164 223 189L225 147Q248 182 297 187L286 157L336 222L345 129',
'M52 148L36 207L68 182L76 229L94 161L134 173L118 134L188 190L166 149L223 180L218 151L312 170L301 198L335 182L365 209L346 137',
'M51 139Q49 192 80 223L80 171Q137 185 192 153L171 180Q208 175 236 151L228 177Q282 166 313 175L327 216L346 131',
'M54 142L72 225L94 170L155 150L133 178L217 155L204 191L264 152L310 160L334 216L345 129'
]

function portrait(group,n,age,mood){
  const id=n+{km:0,fm:34,am:45}[group], foreign=group==='fm'
  const old=age==='c', veteran=age==='b'
  const happy=mood==='joy', angry=mood==='anger', hurt=mood==='hurt'
  const tone=foreign?['#aa6241','#c37b53','#e49b65','#ffdab5'][n-1]:skin[id*3%8]
  const locks=old?'#75727a':foreign?['#201a25','#231925','#322126','#c28c45'][n-1]:hair[id*7%11]
  const ink='#241c26', iris=['#713927','#334865','#563633','#82431b','#46314a'][id%5]
  const defs=`<defs>
    <radialGradient id="cheek" cx="44%" cy="55%" r="57%">
      ${stops(['#fff7dd77','#ffffff00','#7a322218','#481b2199'])}
    </radialGradient>
    ${vertical('fringe','#ffffff55','#ffffff00','#07061788')}
    ${vertical('shadow','#27152888','#49202133','#61241500')}
    ${vertical('eye','#171623','#211c2a',iris)}
    ${vertical('white','#a6959c','#fffaf4','#fff')}
  </defs>`
  // Preserve the collar and temple anchors across the different jaw contours.
  const side=[40,47,53,38,44][id%5], chin=[128,172,114,148][id%4]
  const shape=`M50 151Q50 55 200 55T350 151L${400-side} 246Q${403-side} 327 ${400-chin} 327H${chin}Q${side-3} 327 ${side} 246Z`
  let body=path('M139 272V305L200 348L261 305V272Z',tone,ink,4)
    +path('M139 272V305L200 348L261 305V272Z','#521e233b')
    +path(shape,tone)+path(shape,'url(#cheek)')
  const bangs=fringes[(id+2)%7]+'C350 5 52 5 54 140Z'
  body+=path(bangs,locks)+path(bangs,'url(#fringe)')
  if(id%4===0||veteran||old)body+=mirror(path('M55 159L62 244Q81 220 85 157Z',old?'#aba8ab':veteran?'#645555':locks))
  body+=path('M51 168Q200 129 349 168L346 238Q200 203 54 238Z','url(#shadow)')
  const gap=[59,66,61,68,56,63,59][id%7]
  const tilt=angry?13:hurt?-12:happy?-4:[6,2,10,-3,5,0,9,4][id%8]
  const w=[32,29,35,33,28,32][id%6], h=(veteran? -2:old?-4:0)+[22,27,18,25,23,17,26][id%7]
  const brow=path(`M-41 ${-36-tilt} Q-22 ${-49-tilt} 31 ${-39+tilt} Q40 ${-35+tilt} 31 ${-30+tilt} Q-21 ${-38-tilt} -41 ${-36-tilt}Z`,ink)
  const lid=`M-${w} ${-h-tilt*.65+6} Q0 ${-h-10} ${w} ${-h+tilt*.65+6}`
  const eye=lid+` Q${w} ${h+6} 0 ${h} Q-${w} ${h} -${w} ${-h-tilt*.65+6}Z`
  let gaze=stroke('M-28 4Q-3 -26 25 3',ink,8)
  if(!happy){
    gaze=path(eye,"url(#white)")
      +'<g clip-path="url(#lid)">'+oval(4,0,w*.59,h+3,'url(#eye)')+oval(4,-3,10,h*.72,'#1a1721')
      +oval(-2,-7,5.5,6,'white')+oval(12,8,2.6,2.6,'#fff9db')+'</g>'+stroke(lid,ink,5)
  }
  const eyePair=mirror(`<g transform="translate(${200-gap} 244)">${brow+gaze}</g>`)
  if(!happy)body+=`<defs><clipPath id="lid"><path d="${eye}"/></clipPath></defs>`
  body+=eyePair
  if(happy)body+=mirror(oval(111,270,22,8,'#ef735448'))
  if(hurt)body+=mirror(oval(119,256,15,4,'#bce6ffce'))
  if(old||veteran)body+=mirror(stroke('M92 252l-10 4M96 260l-7 6','#632f2855',3))
  if(id%6===2)body+=mirror(path('M92 269Q122 278 155 273L152 283Q125 292 95 281Z','#241e2bda'))
  if(id%9===4)body+=mirror(oval(102,272,3,3,'#66362288')+oval(117,280,3,3,'#66362288')+oval(126,272,2,2,'#66362288'))
  if(id%7===0||id===36)body+=path('M61 265Q95 310 149 301L172 310H228L251 301Q305 310 339 265Q328 328 236 330H164Q72 328 61 265Z',locks)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" stroke-linecap="round">${defs+body}</svg>`)
}

async function build(){
  for(const group of ['km','am','fm'])for(let n=1;n<=pack.faces[group];n++){
    for(const age of pack.ages)for(const mood of ['','joy','anger','hurt']){
      const dir=mood?'emotion/'+mood:'face'
      const file='photos/'+dir+'/'+group+'-'+String(n).padStart(3,'0')+'-'+age+'.webp'
      await sharp(portrait(group,n,age,mood),{density:144}).resize(400).webp({quality:91}).toFile(file)
    }
  }
}
build()
