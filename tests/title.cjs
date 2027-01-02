// 우승이 정해진 경기의 마지막 장면에만 헹가래가 붙는지, 우승한 팀과 그 구장이 맞는지
const fs=require('node:fs'),vm=require('node:vm'),Face=require('../face'),Lg=require('../league'),Year=require('../season'),ART=require('../art-pack'),T=require('../trade'),{boot}=require('./boot.cjs');
const Days={short:String,game:(s,d)=>d},{match}=vm.runInNewContext(fs.readFileSync(require.resolve('../broadcast'),'utf8')+'\nBroadcast',{Face,Lg,Year,Days,ART,Sim:require('../sim')});
let bad=0,mine=0,theirs=0,early=0;const no=(...a)=>{if(++bad<9)console.log('✗',...a)},t0=Date.now();
const year=k=>{const s=boot(k*7,k%16);for(let m=0;m<6;m++){Year.begin(s);while(s.se.on)Year.step(s);s.step='month';if(s.se.card)Year.decide(s,s.se.card.k==='draft'?'all':s.se.card.o.at(-1)[0]);if(s.rf)T.fillin(s,null)}return s};
const play=(s,final)=>{s.step='fall';while(s.ps.now){const name=s.ps.now.name;Year.playoff(s,'keep');const over=!s.ps.live,a=(over?s.ps.last:s.ps.today).plays||[],end=over&&name===Year.STEP[2];
  a.forEach((e,i)=>{const v=match(s,'',i);if(!v)return;const last=end&&i===a.length-1;if(!!v.title!==last)no('우승 장면 자리',name,i,a.length,v.title,end);if(!v.title){early++;return}
    const c=Face.letter(s.G.names[s.ps.champ]);if((v.titleBat?v.bat:v.field)!==c)no('헹가래 팀',c,v.bat,v.field,v.titleBat);if(!v.titleName||!s.G.names[s.ps.champ].endsWith(v.titleName))no('이름',v.titleName);if((v.mates||[]).length<8)no('동료',v.mates.length);if(v.look!==Lg.T[Object.keys(Lg.T).find(k=>k===s.G.names[s.ps.home.at(-1)].split(' ')[0])||Object.keys(Lg.T).find(k=>Lg.T[k].look===v.look)].look)no('구장',v.look);s.ps.champ===0?mine++:theirs++})}};
for(const k of [2,5]){const s0=JSON.stringify(year(k));
  // 가을을 있는 그대로: 일찍 떨어진 해에는 헹가래가 없어야 한다
  for(let z=1;z<9;z++){const s=JSON.parse(s0);s.seed=(s.seed+z*7919)>>>0;Year.autumn(s);play(s)}
  // 한국시리즈에 올려 놓고
  for(let z=1;z<9;z++){const s=JSON.parse(s0);s.seed=(s.seed+z*104729)>>>0;Year.autumn(s);const my=s.ps.L.C.concat(s.ps.L.S),op=my.find(i=>i!==0);Object.assign(s.ps,{st:4,champ:null,live:null,hist:[],now:{k:'',hi:z%2?0:op,lo:z%2?op:0,n:7,name:Year.STEP[2],adv:0,op}});play(s)}}
console.log('우리 우승',mine,'상대 우승',theirs,'우승 아닌 장면',early,'문제',bad);if(bad||!mine||!theirs)process.exit(1);
