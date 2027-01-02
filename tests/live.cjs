// 문자중계: 글이 기록과 맞는지, 깨진 글이 없는지, 해설이 너무 되풀이되지 않는지
const Y=globalThis.Year=require('../season.js');globalThis.Lg=require('../league.js');globalThis.Found=require('../found.js');globalThis.Shape=require('../shape.js');const {boot}=require('./boot.cjs'),L=require('../live.js'),S=require('../sim.js'),T=require('../trade.js');let bad=0;const no=(...a)=>{bad++;if(bad<15)console.log('✗',...a)};
let games=0,lines=0,talk=0,pit=[],dup=0,size=0;const all={};
for(const k of [3,8,14]){const s=boot(k,k);for(let m=0;m<3;m++){Y.begin(s);while(s.se.on){Y.step(s);s.step='day';const q=s.se.today,a=L.script(s,q);games++;lines+=a.length;size=Math.max(size,JSON.stringify(q.pb).length);const last=a.filter(x=>x.sc).at(-1);if(last.sc.join()!==q.sc.join())no('마지막 점수',last.sc,q.sc);
  const text=a.map(x=>(x.head||x.t)+' '+x.c).join('\n');if(/undefined|NaN|null|\{|\[object/.test(text))no('깨진 글',text.match(/.{0,40}(undefined|NaN|null|\{).{0,30}/)[0]);
  const cs=a.filter(x=>x.c).map(x=>x.c);talk+=cs.length;if(new Set(cs).size<cs.length-2)dup++;cs.forEach(c=>all[c.replace(/^.*(km에|,)/,'$1')]=1);
  // 박스스코어와 맞는지: 안타, 삼진, 볼넷, 투수의 아웃
  const P=q.pb.filter(x=>x.length>12),B=q.box,cnt=f=>P.filter(f).length,box=(i,j)=>B.b[i].reduce((v,x)=>v+x[j],0);for(const t of [0,1]){if(cnt(x=>x[2]===t&&/^([123]b|hr)$/.test(x[0]))!==box(t,4))no('안타 수');if(cnt(x=>x[2]===t&&x[0]==='k')!==box(t,7))no('삼진 수');if(cnt(x=>x[2]===t&&x[0]==='bb')!==box(t,6))no('볼넷 수')}
  for(const i of [0,1]){const st=q.pb.filter(x=>x[6]===B.p[i][0].at(-1)&&x[16]).reduce((v,x)=>v+x[16],0);pit.push(st)}
  a.filter(x=>x.head).forEach((x,i,z)=>{if(i&&x.head===z[i-1].head)no('같은 이닝이 두 번',x.head)});
  // 이긴 팀 선수의 WPA 합은 +.5
  const w=L.heroes(q).filter(([id])=>s.G.ps[id].t===0).reduce((v,x)=>v+x[1],0),want=q.sc[0]===q.sc[1]?0:(q.sc[q.us]>q.sc[1-q.us]?.5:-.5);if(Math.abs(w-want)>.02)no('WPA 합',w,want);
  q.plays.forEach(e=>{if(!q.pb[e.i])no('장면이 가리키는 타석이 없음',e.t)})}
  s.step='month';if(s.se.card)Y.decide(s,s.se.card.k==='draft'?'all':s.se.card.o.at(-1)[0]);if(s.rf)T.fillin(s,null)}}
pit.sort((a,b)=>a-b);if(pit[pit.length/2|0]<75||pit[pit.length/2|0]>105)no('선발 투구 수',pit[pit.length/2|0]);if(pit.at(-1)>155)no('너무 많이 던짐',pit.at(-1));if(dup/games>.1)no('해설이 되풀이됨',dup,games);if(talk/games<8||talk/games>32)no('해설의 양',talk/games);
console.log('경기',games,'한 경기 줄',Math.round(lines/games),'해설',(talk/games).toFixed(1),'해설 종류',Object.keys(all).length,'선발 투구 수 가운데',pit[pit.length/2|0],'가장 많이',pit.at(-1),'기록 크기',size,'문자중계 문제',bad);if(bad)process.exit(1);
