// 이길 확률 표: --write면 엔진을 돌려 새로 재고, 아니면 표가 말이 되는지와 WPA가 맞는지 본다
const fs=require('fs'),S=require('../sim.js'),R=require('../rules.js'),{boot}=require('./boot.cjs'),W=require('../we.js'),write=process.argv.includes('--write'),N=+process.argv.find(x=>/^\d+$/.test(x))||(write?700:60);let bad=0;const no=(...a)=>{bad++;if(bad<15)console.log('✗',...a)};
const C=Array.from({length:24},()=>Array(9).fill(0)),cal=Array.from({length:10},()=>[0,0,0]);let games=0,sum=0,rowsN=0;
for(const k of write?[1,4,7,10,13]:[2,9]){const G=boot(k,k).G,r=R.rng(k*99);for(let i=0;i<N;i++){const a=1+i%15,q=i%2?S.game(G,0,a,r):S.game(G,a,0,r);G.day++;games++;const P=q.pb.filter(x=>x.length>11),win=q.sc[1]>q.sc[0]?1:q.sc[1]<q.sc[0]?0:.5;rowsN+=q.pb.length;
  let sa=0,sh=0,tot=0;const end={};for(const x of P)end[x[1]+':'+x[2]]=x[2]?x[11]:x[10];
  P.forEach((x,j)=>{const b=x[2]?sh:sa,left=end[x[1]+':'+x[2]]-b;if(x[0]!=='cs')C[x[3]*8+W.mask(x[4])][Math.min(8,left)]++;if(left<0)no('점수가 줄어듦');const p=W.at(x[1],x[2],x[3],x[4],sh-sa),c=cal[Math.min(9,p*10|0)];c[0]++;c[1]+=win;c[2]+=p;if(!(p>=-1e-9&&p<=1+1e-9))no('확률 범위',p);if(x[8]<x[3]||x[8]>3)no('아웃',x);
    // 점수: 주자와 타자가 사라진 만큼만
    const on=b=>b.filter(Boolean).length,was=on(x[4])+(/^(sb|cs)$/.test(x[0])?0:1),run=(x[10]+x[11])-(sa+sh),outs=x[8]-x[3],bye=j===P.length-1&&x[2]&&x[11]>x[10];if(!bye&&was!==on(x[9])+run+outs&&!(x[8]===3&&was>=on(x[9])+run+outs))no('주자 셈',JSON.stringify(x));sa=x[10];sh=x[11]});
  if(sa!==q.sc[0]||sh!==q.sc[1])no('마지막 점수',sa,sh,q.sc);if(P.at(-1)[12]!==win)no('마지막 확률',P.at(-1)[12],win)}
 sum+=Object.values(G.ps).reduce((t,p)=>t+(p.x.WPA||0),0)}
if(write){const row=c=>{const n=c.reduce((a,b)=>a+b,0);return n?c.map(v=>Math.round(v/n*1e4)/1e4):[1,0,0,0,0,0,0,0,0]},s=fs.readFileSync(__dirname+'/../we.js','utf8');console.log('타석',C.flat().reduce((a,b)=>a+b,0),'가장 드문 상황',Math.min(...C.map(c=>c.reduce((a,b)=>a+b,0))));fs.writeFileSync(__dirname+'/../we.js',s.replace(/\/\*표\*\/[^]*?\/\*끝\*\//,'/*표*/'+JSON.stringify(C.map(row))+'/*끝*/'))}
else{if(Math.abs(sum)>.5)no('WPA를 다 더하면 0이어야 함',sum);const e=(o,b)=>W.runs(o,b);if(!(e(0,[1,1,1])>e(0,[1,0,0])&&e(0,[1,0,0])>e(0,0)&&e(0,0)>e(1,0)&&e(1,0)>e(2,0)))no('기대 득점 순서');if(!(W.score(0,[1,0,0])>W.score(0,0)&&W.score(1,[0,1,0])>W.score(1,[1,0,0])&&W.score(0,0)>.2&&W.score(0,0)<.36))no('득점 확률',W.score(0,0));if(Math.abs(W.at(1,0,0,0,0)-.5)>.06)no('시작할 때',W.at(1,0,0,0,0));if(W.at(9,1,2,0,-3)>.03||W.at(9,1,0,[1,1,1],-1)<.5)no('9회말');
 cal.forEach((c,i)=>{if(c[0]>400&&Math.abs(c[1]/c[0]-c[2]/c[0])>.13)no('확률이 실제와 다름',i,(c[1]/c[0]).toFixed(2),(c[2]/c[0]).toFixed(2))});
 console.log('경기',games,'한 경기 줄',Math.round(rowsN/games),'무사 기대 득점',e(0,0).toFixed(2),'만루',e(0,[1,1,1]).toFixed(2),'확률 표',cal.map(c=>c[0]?(c[1]/c[0]).toFixed(2):'-').join(' '),'이길 확률 문제',bad)}
if(bad)process.exit(1);
