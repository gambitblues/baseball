const R=require('../rules.js');const N=1500;const ks=['num','eye','say'];
const bots={
 '찍기':(s,r)=>{while(s.act>0){const o=[];R.D.PEOPLE.forEach(p=>{if(R.open(s,p)){if(p.cL<=s.cash)o.push([p.id,'L']);if(p.cM<=s.cash)o.push([p.id,'M'])}});if(!o.length)break;const x=o[r()*o.length|0];R.offer(s,x[0],x[1])}},
 '모두 길게':s=>{for(const id of ['jh','dh','so','mg','dg','mj'])if(s.act>0&&!s.deal[id])R.offer(s,id,'L')},
 '모두 다른 자리':s=>{for(const id of ['jh','dh','so','mg','dg','mj'])if(s.act>0&&!s.deal[id])R.offer(s,id,'M')},
 '아무것도 안 함':()=>{},
 '읽기':s=>{for(const id of ['jh','dh','so','mg','mj','dg']){const p=R.person(id);let c=[0,1,2];
   for(const k of [...ks].sort((a,b)=>new Set(p.s[b]).size-new Set(p.s[a]).size)){if(c.length===1||s.act<2||s.deal[id]||new Set(c.map(w=>p.s[k][w])).size<2)continue;const t=R.look(s,id,k);c=c.filter(w=>p.s[k][w]===t)}
   if(s.deal[id]||s.act<1)continue;const E=h=>c.reduce((a,w)=>a+(h==='L'?p.v[w]:p.m[w]),0)/c.length;const o=[['L',E('L')],['M',E('M')]].filter(x=>x[1]>.5&&(x[0]==='L'?p.cL:p.cM)<=s.cash).sort((a,b)=>b[1]-a[1]);if(o[0])R.offer(s,id,o[0][0])}}};
for(const p of R.D.PEOPLE){const sig=new Set([0,1,2].map(w=>ks.map(k=>p.s[k][w]).join('|')));if(sig.size!==3)throw p.n+' 세 모습이 구별되지 않음'}
const res={};
for(const [n,b] of Object.entries(bots)){let g=0,rk=0,five=0;for(let i=0;i<N;i++){const s=R.fresh(i*7919+1);b(s,R.rng(i));R.close(s);g+=R.gain(s);const q=R.season(s).rank;rk+=q;five+=q<=5}res[n]=rk/N;console.log(n.padEnd(10),'늘어난 승수',(g/N).toFixed(1),' 평균 순위',(rk/N).toFixed(2),' 5위 안',(100*five/N).toFixed(0)+'%')}
const guess=Math.min(res['찍기'],res['모두 길게'],res['모두 다른 자리']);console.log('읽기가 가장 나은 찍기보다',(guess-res['읽기']).toFixed(2),'계단 위');if(guess-res['읽기']<1)process.exit(1)
