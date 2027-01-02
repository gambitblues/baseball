// 조용히 틀리던 것들: 드래프트가 끝까지 가는지, 지명권 주인이 맞는지, 팀 기록 합이 리그 기록과 같은지, 지난 것이 쌓이지 않는지
const {boot,hire}=require('./boot.cjs'),Y=require('../season.js'),C=require('../career.js'),T=require('../trade.js'),S=require('../sim.js'),F=require('../fin.js'),K=require('../club.js'),Q=require('../squad.js'),R=require('../rules.js');
let bad=0;const no=(...a)=>{if(++bad<14)console.log('✗',...a)},now=s=>2010+s.y;
const same=(s,w)=>{const G=s.G,all={b:{},p:{}},team={b:{},p:{}},add=(d,x)=>{for(const k in x)d[k]=(d[k]||0)+x[k]};G.teams.forEach((_,t)=>{const c=S.club(G,t);add(team.b,c.b);add(team.p,c.p)});
  // 치른 경기 수로 본다: 타자가 얻은 득점 = 투수가 준 실점. 선수가 사라지거나 두 번 세면 어긋난다
  for(const [x,y] of [['R','R'],['HR','HR'],['BB','BB']])if(Math.abs((team.b[x]||0)-(team.p[y]||0))>.5)no(w,now(s),'타자 합',x,team.b[x],'투수 합',team.p[y])};
let years=0,traded=0;
for(const k of [4,11,23]){const s=boot(k,k%16);for(let y=0;y<3;y++){years++;
  for(let m=0;m<6;m++){Y.begin(s);while(s.se.on)Y.step(s);same(s,m+'월');s.step='month';
    if(m===1&&y===0){const p=Object.values(s.G.ps).find(p=>p.t===0&&p.fx&&p.x.O>20);if(p){T.cut(s,p.id,0);same(s,'방출 뒤')}}
    if(s.se.card){const c=s.se.card;if(c.k==='draft'){for(const id of c.o.slice(0,1).map(o=>o[0]))require('../abroad.js').scout(s,s.se.bd.find(i=>!s.se.tk.includes(i)&&i!==id));let g=0;while(s.se.card&&s.se.card.k==='draft'&&g++<20){const last=s.se.oi===s.se.ol.length-1;Y.decide(s,s.se.card.o[0][0]);if(last)break}
      if(s.se.tk.length!==176)no('지명이 끝까지 안 감',s.se.tk.length);if(new Set(s.se.tk).size!==s.se.tk.length)no('같은 아이를 두 번 지명')}else Y.decide(s,c.o.at(-1)[0])}if(s.rf)T.fillin(s,s.rf.list[0]&&s.rf.list[0].id);if(s.rf)s.rf=null}
  for(const x of s.px||[])if(x.y===now(s))traded++;const own=s.se.tk.map((id,i)=>[id,i]),y0=now(s),px=(s.px||[]).filter(x=>x.y===y0),ord=[...(s.ordd||s.G.names)].reverse(),picks=s.se.pk.slice(),names0=[...s.G.names];
  Y.autumn(s);const f0=s.G.teams.map(t=>t.f);while(s.ps.now)Y.playoff(s,'keep');if(s.G.teams.some((t,i)=>t.f!==f0[i]))no('가을야구가 최근 열 경기에 섞임');
  C.rollover(s);const kids=Object.values(s.G.ps).filter(p=>p.dy===s.y-1&&p.rd);
  for(const x of px){const i=(x.r-1)*16+ord.indexOf(x.o),id=s.__tk?0:own[i]&&own[i][0];const w=names0.indexOf(x.w);if(w>0&&!picks.includes(id)){const B=require('../world.js').season(s.seed,'HS',y0).ps[id],got=kids.find(p=>p.n===B.n&&p.rd===x.r);if(got&&got.t!==w&&got.t>=0&&!got.tr)no('지명권 주인과 입단한 팀이 다름',x.r,x.o,'→',x.w,got.t)}}
  if((s.px||[]).some(x=>x.y<now(s)))no('지난 지명권이 남음');if((s.bz||[]).some(b=>b.until<now(s)))no('지난 보호권이 남음');if(Object.values(s.G.ps).some(p=>p.sub&&p.t===0&&s.y&&!s.mk.some(m=>m.id===p.id)))no('백업 지정이 남음');
  K.settle(s);R.close(s);C.settle(s);Q.finish(s);hire(s);C.depthUs(s)}}
// 예산 이동은 방향이 달라도 네 번까지
{const s=boot(3,3);s.ag=s.ag||{y:s.y,mv:0,rows:[]};s.ag.y=s.y;s.ag.mv=0;delete s.ag.mn;s.cash=60;let n=0;for(let i=0;i<8;i++)if(F.shift(s,i%2?1:-1))n++;if(n>4)no('예산을 네 번 넘게 옮김',n)}
{const L=require('../style.js').lob({H:0,BB:0,R:0,HR:0});if(!Number.isFinite(L))no('잔루율',L)}
console.log('해',years,'거래된 지명권',traded,'조용한 문제',bad);process.exit(bad?1:0);
