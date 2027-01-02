// 1라운드 지명과 은퇴 장면: 언제 쌓이는지, 이름과 글이 맞는지, 세이브에 남지 않는지
const fs=require('node:fs'),vm=require('node:vm'),Face=require('../face'),Lg=require('../league'),Year=require('../season'),ART=require('../art-pack'),T=require('../trade'),Career=require('../career'),{boot,hire}=require('./boot.cjs');
const Stage=vm.runInNewContext(fs.readFileSync(require.resolve('../stage'),'utf8')+'\nStage',{Face,Lg,ART,matchMedia:()=>({matches:true}),navigator:{},document:{hidden:true},module:undefined});
let bad=0,pick=0,bye=0;const no=(...a)=>{if(++bad<9)console.log('✗',...a)};
(async()=>{for(const k of [3,8]){const s=boot(k,k);for(let y=0;y<4;y++){
  for(let m=0;m<6;m++){Year.begin(s);while(s.se.on)Year.step(s);s.step='month';if(s.se.card)Year.decide(s,s.se.card.k==='draft'?s.se.card.o[0][0]:s.se.card.o.at(-1)[0]);if(s.rf)T.fillin(s,null)}
  Year.autumn(s);s.step='fall';while(s.ps.now)Year.playoff(s,'keep');Career.rollover(s);
  // 은퇴만으로는 쌓이지 않는다. 단장이 영구결번을 줄 때만 은퇴식이 열린다
  if((s.sh||[]).some(e=>e.k==='bye'))no('영구결번이 아닌데 은퇴식');
  {const F=require('../folk'),p=Object.values(s.G.ps).find(x=>x.t===0&&!x.farm&&!x.fx),mk=()=>({id:p.id,n:p.n,no:p.no,pos:p.pos,c:Lg.city(s.G.names[0]),yrs:12,y:2010+y,age:38,l:Year.line(p,p.lx||p.x),aw:{},rg:0,v:60});for(const k2 of ['bye','no']){s.rq=[mk()];F.decide(s,0,k2);if((s.sh||[]).some(e=>e.k==='bye'))no('영구결번이 아닌데 은퇴식',k2)}s.rq=[mk()];F.decide(s,0,'num');if((s.sh||[]).filter(e=>e.k==='bye').length!==1)no('영구결번인데 은퇴식이 없음')}
  for(const e of s.sh||[]){const m=Stage.about(s,e);if(!m)continue;e.k==='pick'?pick++:bye++;if(!m.hero.name||!m.look||!Lg.of(s.G.names[0]).look===m.look)no('빈 칸',JSON.stringify(m).slice(0,200));if(/undefined|NaN|null/.test(m.small+m.line))no('깨진 글',m.small,m.line);if(m.mates.length<8)no('동료',m.mates.length);if(m.mates.some(x=>x.name===m.hero.name))no('주인공이 동료에도 있음');if(e.k==="bye"||pick<3)console.log(m.small,m.hero.name,m.line)}
  await Stage.check(s);if(s.sh)no('본 뒤에도 남음');const K=require('../club'),R=require('../rules');K.settle(s);R.close(s);Career.settle(s);require('../squad').finish(s);hire(s);Career.depthUs(s)}}
console.log('지명',pick,'은퇴',bye,'문제',bad);if(bad||!pick||!bye)process.exit(1)})();
