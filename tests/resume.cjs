// 사람의 이력이 말이 되는지: 나이, 시대, 선수 때 자리, 추천 후보의 지금 자리, 한 사람이 두 곳에 있지 않은지
const {boot}=require('./boot.cjs'),K=require('../club.js'),FK=require('../folk.js'),C=require('../career.js'),D=require('../club_data.js');let bad=0;const no=(...a)=>{bad++;if(bad<25)console.log('✗',...a)},kinds={};
const yr=(s)=>Y0+s.y;
const look=(s,i)=>{const p=K.who(s,'h'+i),h=p.hist,end=(h.find(x=>x[1]==='선수 은퇴')||[])[0],tag=`${p.n} ${p.b}년생 ${p.ex||'비선수'}`;let last=0;
 for(const [y,t] of h){const a=y-p.b,w=`${tag}: ${y}년(${a}세) ${t}`;kinds[t.replace(/^(서울|인천|수원|원주|대전|광주|전주|대구|부산|울산|창원|제주|청주|군산|포항|마산) /,'')]=1;if(y<last)no('차례',w);last=y;if(y>yr(s))no('앞날의 일',w);if(a<19)no('너무 어림',w);
  if(y<1982&&/프로/.test(t))no('프로가 없던 때',w);if(y<2003&&/데이터/.test(t)||y<2001&&/에이전시/.test(t)||y<2005&&/아카데미/.test(t))no('없던 일자리',w);if(y<2010&&/엘리펀트|타이거즈/.test(t))no('없던 구단',w);
  if(end&&y<end&&/코치|감독|스카우트/.test(t))no('선수 때 지도자',w);if(/1군 .*코치/.test(t)&&(a<38||end&&y-end<9))no('이른 1군 코치',w);if(/수석코치|2군 감독|대학 야구부 감독|실업야구 감독/.test(t)&&a<38)no('이른 감독',w);if(/고교 야구부 감독/.test(t)&&a<38)no('이른 고교 감독',w);if(/부장/.test(t)&&a<49||/차장/.test(t)&&a<43||/과장/.test(t)&&a<37)no('이른 직급',w);
  if(/투수코치|불펜코치/.test(t)&&p.ex!=='투수'||/배터리/.test(t)&&p.ex!=='포수'||/(타격|수비|작전|주루)코치/.test(t)&&(p.ex==='투수'||!p.ex))no('선수 때와 다른 자리',w);}
 if(end){if(end-p.b>39||end-p.b<22)no('은퇴 나이',tag,end-p.b);const n=+(p.exl.match(/(\d+)시즌/)||[])[1],from=h[0][0];if(!(n>0)||n>end-Math.max(/프로/.test(p.exl)?1982:0,from))no('시즌 수',tag,p.exl,from,end)}if(/undefined|NaN/.test(JSON.stringify(h)+p.uni+p.exl))no('깨진 글',tag,h)};
for(const seed of [3,11]){const s=boot(seed,seed);for(let i=0;i<K.N;i+=1)look(s,i);
 for(const y of [0,1,7,19]){s.y=y;s.rp={};for(let i=y;i<K.N;i+=9)look(s,i);
  const at={};for(let t=1;t<16;t++)for(const [n,p] of FK.staff(s,t)){if(!p){no('빈자리',t,n);continue}if(at[p.id])no('두 곳에 있음',p.n,at[p.id],s.G.names[t]+' '+n);at[p.id]=s.G.names[t]+' '+n;if(Object.values(s.org).some(o=>o&&o.id===p.id))no('우리 직원이 다른 팀에도',p.n,n)}
  for(const k in K.ROLE){const a=K.report(s,k);if(a.length!==5)no('후보 수',k,a.length);for(const [id] of a){const p=K.who(s,id),j=FK.where(s,id);if(j&&K.rank(j.n)>=({mgr:5,head:4,fmgr:4,fco:2}[k]||3))no('같거나 높은 자리에 있는 사람을 추천',K.ROLE[k][0],'←',K.jobOf(s,p));if(!K.suits(k,p)&&id[0]!=='r')no('안 맞는 후보',k,p.ex,p.age)}
   for(const p of K.browse(s,k).a){const j=FK.where(s,p.id);if(j&&K.rank(j.n)>=({mgr:5,head:4,fmgr:4,fco:2}[k]||3))no('찾아보기에 현직 윗사람',k,K.jobOf(s,p))}}
  for(const k of K.LEADS)for(let n=0;n<6;n++){s.pp={};s.pn={[k]:n};const c=K.paper(s,k),x=D.was[k].find(x=>x[0]===c.was);if(c.age<x[1]||!x[2].includes(c.uni))no('새 직원',c)}}}
// 해가 지나도 지난 이력은 바뀌지 않는다
{const s=boot(5,5);for(let i=0;i<K.N;i+=5){s.y=0;const a=K.who(s,'h'+i);s.y=6;const b=K.who(s,'h'+i);if(a.b===b.b&&(JSON.stringify(b.hist.slice(0,a.hist.length))!==JSON.stringify(a.hist)||JSON.stringify(a.ab)!==JSON.stringify(b.ab)))no('이력이나 능력이 바뀜',a.n)}}
console.log('이력 종류',Object.keys(kinds).length,'이력 문제',bad);if(bad)process.exit(1);
