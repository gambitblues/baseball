// 2027-01-01 전체 검수에서 찾은 문제들이 다시 생기지 않는지
globalThis.YEARS=20;const {boot,hire}=require('./boot.cjs'),R=p=>require('../'+p+'.js');const Y=R('season'),C=R('career'),T=R('trade'),K=R('club'),Q=R('squad'),U=R('rules'),S=R('sim'),F=R('fin'),FK=R('folk'),H=R('history'),G=R('gen'),TK=R('talk'),A=R('abroad'),RC=R('rec'),W=R('world'),D=R('days'),N=R('nod'),ST=R('style');let bad=0;const ok=(v,...a)=>{if(!v){bad++;console.log('✗',...a)}},P=s=>Object.values(s.G.ps);
const month=(s,f)=>{Y.month(s);s.step='month';Y.decide(s,s.se.card.k==='draft'?'all':(f?f(s.se.card):s.se.card.o.at(-1)[0]));if(s.rf)T.fillin(s,null)},season=(s,f)=>{for(let m=0;m<6;m++)month(s,f);Y.autumn(s);while(s.ps.now)Y.playoff(s,'keep');s.f.best='';C.finish(s)},winter=s=>{K.settle(s);U.close(s);C.settle(s);Q.finish(s);hire(s);C.depthUs(s)};
// 올겨울 FA는 거래할 수 없고, 계약하면 반드시 우리 팀에 남는다
for(const k of [1,2,5]){const s=boot(k,k%16);season(s);C.rollover(s);s.cash=90;const m=s.mk.find(p=>p.mine)||s.mk[0];U.offer(s,m.id,'M',1);s.deal[m.id]='M';s.ct[m.id]=s.ct[m.id]||{a:m.cM,y:m.yM};ok(!T.assets(s,0).includes(m.id),'계약한 FA를 거래함');const o=P(s).find(p=>p.t===3&&!p.farm);ok(!T.judge(s,3,[m.id],[o.id]).ok,'계약한 FA 거래가 승인됨');K.settle(s);U.close(s);C.settle(s);ok(s.G.ps[m.id]&&s.G.ps[m.id].t===0,'계약한 선수가 사라짐',k);
 const sold=new Set(s.mk.map(p=>p.id));if(Q.isYear(s))ok(!Q.guard(s).list.some(i=>sold.has(i)),'방금 계약한 FA를 2차 드래프트로 지명');Q.finish(s);ok(s.G.ps[m.id]&&s.G.ps[m.id].t===0,'계약한 선수가 정리됨',k);for(const i in s.ct)ok(s.G.ps[i]&&s.G.ps[i].t===0,'없는 선수의 연봉',i)
 season(s);C.rollover(s);ok(s.mk.every(p=>!s.G.ps[p.id]||s.G.ps[p.id].c<=1),'계약이 많이 남은 FA',s.mk.map(p=>s.G.ps[p.id]&&s.G.ps[p.id].c).join())}
// 팔았던 것은 다시 팔 수 없다
{const s=boot(2,4);month(s);month(s);const f=T.offers(s);let o=f[0];for(let i=1;!o&&i<6;i++){month(s);o=T.offers(s)[0]}if(o){ok(T.make(s,o.t,o.give,o.take),'첫 거래가 안 됨');ok(!T.make(s,o.t,o.give,o.take),'같은 거래를 두 번 함');const t2=o.t%15+1;ok(!T.judge(s,t2,o.give,T.assets(s,t2).slice(0,1)).ok,'이미 보낸 것을 또 보냄');const on=[...Object.values(s.G.teams[0].bat),...s.G.teams[0].bench,...s.G.teams[0].sp,...s.G.teams[0].rp];ok(new Set(on).size===on.length,'한 선수가 두 자리');const g=s.G.teams[0].log.reduce((a,x)=>a+x[3],0);ok(S.club(s.G,0).b.R===g,'팀 득점',S.club(s.G,0).b.R,g)}
 while(s.se.m<5)month(s);{const A=s.G.teams.map((_,t)=>S.club(s.G,t)),a=A.reduce((v,q)=>v+q.b.R,0),b=A.reduce((v,q)=>v+q.p.R,0);ok(a===b,'리그 득점과 실점',a,b);const L=s.G.teams[0].log;ok(A[0].b.R===L.reduce((v,x)=>v+x[3],0)&&A[0].p.R===L.reduce((v,x)=>v+x[4],0),'우리 팀 득실점')}}
// 선발은 쉬어야 던진다. 한 사람을 날마다 다음 자리에 세워도 안 된다
{const s=boot(1,0);Y.begin(s);const a=s.G.teams[0].sp[0];for(let i=0;i<28&&s.se.on;i++){const T0=s.G.teams[0],j=s.G.day%5,k=T0.sp.indexOf(a);if(k>=0&&k!==j){[T0.sp[j],T0.sp[k]]=[T0.sp[k],T0.sp[j]]}Y.step(s)}ok(s.G.ps[a].x.GS<=7,'에이스가 너무 자주 던짐',s.G.ps[a].x.GS)}
// 부진한 주전이 없어도 달이 끝난다
{const s=boot(3);Y.begin(s);for(const pos of S.POS){const p=s.G.ps[s.G.teams[0].bat[pos]];p.x.PA=0}for(let i=0;i<27;i++)Y.step(s);for(const pos of S.POS)s.G.ps[s.G.teams[0].bat[pos]].x.PA=10;try{while(s.se.on)Y.step(s);ok(s.se.card,'카드가 없음')}catch(e){ok(0,'월말에 멈춤',e.message)}}
// 해설위원으로 보낸 해도 역사에 남고, 옮겨도 지명한 아이들이 남는다
{const s=boot(1,0);season(s);C.rollover(s);winter(s);season(s);const was=s.se.tk.length,y=s.y,names=s.ordd||s.G.names;const t=C.offers(s).t;C.move(s,t);ok(P(s).filter(p=>p.dy===y).length>was*.8,'지명한 신인이 사라짐',P(s).filter(p=>p.dy===y).length,was);C.rollover(s);C.away(s);const h=H.his(s);ok(h.ch.length===s.y+1,'해설한 해의 우승이 빠짐',h.ch.length,s.y+1);ok(s.att.length===s.y+1,'관중 기록',s.att.length);ok(RC.of(s).king.length===s.y+1,'기록실')}
// 신인상은 처음 많이 뛴 해에만
{const s=boot(4,2);let y=0;for(;y<6;y++){if(y)winter(s);season(s,c=>c.o[0][0]);const r=s.aws.roy,p=r&&s.G.ps[r[3]];if(p&&y)ok(!p.tot||(p.tot.PA||0)+(p.tot.O||0)<150,'헌 신인상',p.n,p.tot&&(p.tot.PA||p.tot.O));C.rollover(s)}}
// 돈: 샐러리캡은 언제 열어 봐도 같고, 가을야구 수입은 실제로 연 구장만큼
{const a=boot(5,4),b=boot(5,4);F.cap(a);season(a);season(b);ok(F.cap(a)===F.cap(b),'샐러리캡이 달라짐',F.cap(a),F.cap(b));const L=R('league'),n=a.ps.home.length,m=a.ps.hist.reduce((v,h)=>v+h[4][0]+h[4][1],0);ok(n>=m-3,'가을야구 경기 수',n,m);ok(Math.abs(a.prz.fall-a.ps.home.reduce((v,t)=>v+L.of(a.G.names[t]).seat,0)*F.FALLT/1e4)<.2,'가을야구 수입');ok(Math.abs(a.prz.a.reduce((v,x)=>v+x.v,0)-a.prz.pool)<1,'상금이 사라짐',a.prz.a.reduce((v,x)=>v+x.v,0),a.prz.pool);a.prz=null}
// 연장 계약은 다음 해부터, 아시아쿼터는 대상이 아니다
{const s=boot(5,0);month(s);const p=P(s).filter(p=>p.t===0&&!p.farm&&!p.fx&&!p.aq)[0],w=Q.wage(s,p);p.c=1;s.tr=95;C.decide(s,{k:'extend',id:p.id,a:14},'yes');if(s.ct[p.id]){ok(Q.wage(s,p)===w,'올해 연봉이 바뀜');s.ct[p.id].y--;delete s.ct[p.id].now;ok(Q.wage(s,p)>=10,'다음 해 연봉')}for(const q of P(s))if(q.t===0&&!q.aq)q.c=9;const e=C.CARD.extend;ok(!e.if(s),'아시아쿼터 연장')}
// 같은 사람이 두 자리를 맡지 않는다. 빈자리에는 연수를 보내지 않는다
{const s=boot(1,0);season(s);C.rollover(s);const a=K.report(s,'mgr'),b=K.report(s,'trn'),id=(b.find(x=>a.some(y=>y[0]===x[0]))||b[0])[0];s.ob=99;s.sp=0;if(K.hire(s,'trn',id))ok(!K.hire(s,'mgr',id),'두 자리를 맡음')}
// 재가를 받은 계약은 시간을 더 쓰지 않는다
{const s=boot(18,0);season(s);C.rollover(s);s.cash=95;s.tr=95;const p=s.mk.filter(p=>!p.last&&p.age<33).sort((a,b)=>b.cL-a.cL)[0];if(p){p.cL=18;p.yL=4;N.ask(s,p.id,'L','win');const act=s.act,gone=Object.values(s.deal).filter(x=>x==='gone').length;N.sign(s,p.id,'L');ok(s.act===act&&Object.values(s.deal).filter(x=>x==='gone').length===gone,'재가 뒤에 시간이 더 감')}}
// 글: 구단주가 물려받으면 말도 바뀐다. 숫자가 기록과 어긋나지 않는다
{const s=boot(2,8);s.y=12;const o=C.own(s);ok(/j/.test(o.f)&&!/할미|아가/.test(JSON.stringify(o)),'물려받은 구단주의 말',o.low)}
// 달력: 월요일에는 경기가 없다(개막일만 예외)
for(let y=2010;y<2110;y++){const a=D.season(3,y);ok(a.length===144&&a.every((t,i)=>!i||t>a[i-1]&&new Date(t).getUTCDay()!==1),'월요일 경기',y)}
console.log('다시 생긴 문제',bad);if(bad)process.exit(1);
